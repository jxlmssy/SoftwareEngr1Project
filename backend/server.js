const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
// Loads SUPABASE_* keys from backend/.env, no matter which folder the server is
// started from. If the file is missing (e.g. on a host), real env vars are used.
require("dotenv").config({ path: require("path").join(__dirname, ".env") });
 
const { createClient } = require("@supabase/supabase-js");
 
const app = express();
app.use(cors());          // allow cross-origin requests
app.use(express.json());  // parse JSON request bodies
 
// Serve the front-end files (HTML/CSS/JS) from the sibling "ui-ux" folder
const path = require('path');
app.use(express.static(path.join(__dirname, '..', 'ui-ux')));
 
 
// Supabase client options: this is a server, so don't store or auto-refresh sessions
const opts = { auth: { autoRefreshToken: false, persistSession: false } };
 
// Remembers who made the current request (set in requireAuth) so every database
// call made while handling it can say who is acting.
const { AsyncLocalStorage } = require("async_hooks");
const requestActor = new AsyncLocalStorage();

// Adds an "x-audit-user" header with the signed-in user's email to database calls.
// The audit trigger reads it for audit_log.action_by; without it, every change made
// through the service role key would be logged as "system".
function fetchWithAuditUser(url, init = {}) {
    const actor = requestActor.getStore();
    if (!actor) return fetch(url, init);
    const headers = new Headers(init.headers);
    headers.set("x-audit-user", actor);
    return fetch(url, { ...init, headers });
}

// "admin" client uses the SERVICE ROLE key: full access, bypasses row-level
// security. Used for database queries and auth admin operations. Never expose it to the browser.
const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
    { ...opts, global: { fetch: fetchWithAuditUser } });
 
// "authClient" uses the public/publishable key: used for user-facing auth
// actions such as signing in, refreshing sessions and sending reset emails.
const authClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, opts);
 
// Ban duration used to "block" a user in Supabase Auth (876000 hours is roughly 100 years)
const BAN_FOREVER = "876000h"; 
 

// ACCOUNT STATE CHECK

// Loads a user's profile from app_users and decides whether they may use the
// system. Returns { profile } if allowed, or { status, error } with a
// user-friendly message for: deleted, blocked, rejected, inactive, or pending.
async function loadAllowedProfile(userId) {
    const { data: profile, error } = await admin
        .from("app_users")
        .select("id, email, role, status, is_active, is_blocked, is_deleted, must_change_password")
        .eq("id", userId)
        .single();
 
    if (error || !profile || profile.is_deleted) {
        return { status: 403, error: "Account unavailable." };
    }
    if (profile.is_blocked) {
        return { status: 403, error: "Your account has been blocked. Contact an administrator." };
    }
    if (profile.status === "rejected") {
        return { status: 403, error: "Your account registration was not approved." };
    }
    if (profile.status === "approved" && !profile.is_active) {
        return { status: 403, error: "Your account is inactive. Contact an administrator." };
    }
    // Anything else that isn't approved + active is treated as still pending
    if (!profile.is_active || profile.status !== "approved") {
        return { status: 403, error: "Your account is pending approval." };
    }
    return { profile };
}

// MIDDLEWARE (reusable checks that run before route handlers)

 
// Requires a valid Bearer token. Verifies it with Supabase, loads the user's
// profile, rejects unapproved/blocked accounts, then attaches
// req.token, req.user (auth user) and req.profile (app_users row).
async function requireAuth(req, res, next) {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "Not authenticated." });
 
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) return res.status(401).json({ error: "Session expired. Please log in again." });
 
    const result = await loadAllowedProfile(data.user.id);
    if (result.error) return res.status(result.status).json({ error: result.error });
 
    req.token = token;
    req.user = data.user;
    req.profile = result.profile;
    // Everything after this (other checks and the route itself) runs as this user
    requestActor.run(result.profile.email || data.user.email || data.user.id, next);
}

// Blocks access until the user has replaced their temporary password
function requirePasswordSet(req, res, next) {
    if (req.profile.must_change_password) {
        return res.status(403).json({
            error: "You must set a new password first.",
            must_change_password: true
        });
    }
    next();
}
 
// Only admins and superadmins may continue
function requireAdmin(req, res, next) {
    if (!["admin", "superadmin"].includes(req.profile.role)) return res.status(403).json({ error: "Admins only." });
    next();
}

// Only superadmins may continue
function requireSuperadmin(req, res, next) {
    if (req.profile.role !== "superadmin") return res.status(403).json({ error: "Superadmins only." });
    next();
}
 
// For routes with /:id. Loads the target user and makes sure the caller is
// allowed to manage them: the target must exist and not be deleted, and only
// a superadmin may manage admin/superadmin accounts. Sets req.targetProfile.
async function requireManageableUser(req, res, next) {
    const { data, error } = await admin
        .from("app_users")
        .select("id, role, status, is_active, is_blocked, is_deleted, email")
        .eq("id", req.params.id)
        .maybeSingle();
    if (error) return res.status(500).json({ error: "Unable to verify the target account." });
    if (!data || data.is_deleted) return res.status(404).json({ error: "User not found." });
    if (req.profile.role !== "superadmin" && ["admin", "superadmin"].includes(String(data.role).toLowerCase())) {
        return res.status(403).json({ error: "Admins cannot manage other admin accounts." });
    }
    req.targetProfile = data;
    next();
}
 
// Approve/disapprove only apply to accounts that are still pending and not blocked
function requirePendingUser(req, res, next) {
    const target = req.targetProfile;
    if (target.is_blocked || target.status !== "pending") {
        return res.status(409).json({ error: "Only pending accounts can be approved or disapproved." });
    }
    next();
}
 

// MODULE ACCESS HELPERS
// Modules are numbered 1-5: 1 Customer, 2 Product, 3 HR, 4 Sales, 5 Reports

const ALL_MODULES = [1, 2, 3, 4, 5];
 
// Returns visible modules from explicit module grants and saved individual rights.
function allowedModules(authUser) {
    const metadata = authUser && authUser.app_metadata || {};
    const modules = Array.isArray(metadata.modules) ? metadata.modules : [];
    const permissions = Array.isArray(metadata.permissions)
        ? metadata.permissions.filter(permission => permission && typeof permission === "object")
        : [];
    return [...new Set([
        ...modules.map(Number),
        ...permissions.map(permission => Number(permission.module_id))
    ].filter(moduleId => ALL_MODULES.includes(moduleId)))];
}

async function allowedRights(authUser) {
    const savedPermissions = Array.isArray(authUser.app_metadata?.permissions)
        ? authUser.app_metadata.permissions.filter(permission => permission && typeof permission === "object")
        : [];
    const rightIds = [...new Set(savedPermissions.map(permission => Number(permission.right_id))
        .filter(rightId => Number.isSafeInteger(rightId) && rightId > 0))];
    if (!rightIds.length) return [];

    const { data, error } = await admin.from("rights_catalogue")
        .select("right_id, right_name")
        .in("right_id", rightIds)
        .eq("is_deleted", false);
    if (error) throw error;

    const savedRightIds = new Set(savedPermissions.map(permission => Number(permission.right_id)));
    return (data || [])
        .filter(right => savedRightIds.has(Number(right.right_id)))
        .map(right => right.right_name);
}
 
 
 
// Blocks the route unless the given module is enabled for this user
function requireModule(moduleId) {
    return async (req, res, next) => {
        if (!allowedModules(req.user).includes(moduleId)) {
            return res.status(403).json({ error: "You do not have access to this module." });
        }
        next();
    };
}
 
// Stricter than requireModule: the module must be visible AND the specific
// right (e.g. "customer_add") must be granted.
// The right name is looked up in rights_catalogue and compared with the
// user's saved permissions in app_metadata.permissions.
function requireRight(moduleId, rightName) {
    return async (req, res, next) => {
        if (!allowedModules(req.user).includes(moduleId)) {
            return res.status(403).json({ error: "You do not have access to this module." });
        }
        if (!await userHasRight(req.user, moduleId, rightName)) {
            return res.status(403).json({ error: "You do not have permission to do this." });
        }
        next();
    };
}

// True when the user has the named right (from rights_catalogue) saved for the module.
async function userHasRight(authUser, moduleId, rightName) {
    if (!allowedModules(authUser).includes(moduleId)) return false;
    const { data, error } = await admin.from("rights_catalogue").select("right_id")
        .eq("right_name", rightName).eq("is_deleted", false).maybeSingle();
    if (error || !data) return false;
    const perms = (authUser.app_metadata && authUser.app_metadata.permissions) || [];
    return perms.some(p => Number(p.module_id) === moduleId && Number(p.right_id) === Number(data.right_id));
}

// Restoring a sale: admins and superadmins, or anyone granted "sales_restore".
async function canRestoreSales(req) {
    return ["admin", "superadmin"].includes(req.profile.role) || userHasRight(req.user, 4, "sales_restore");
}
 
// PUBLIC / AUTH ROUTES

// Health check: confirms the server can reach Supabase
app.get("/api/test", async (req, res) => {
    const { data, error } = await admin.from("app_users").select("id").limit(1);
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, message: "Node.js connected to Supabase!", data });
});
 
// Self-registration uses Supabase's normal sign-up flow to send a confirmation email.
// The account then waits for admin approval before it can log in.
app.post("/api/register", async (req, res) => {
    const { email, password } = req.body;
 
    if (!email || typeof password !== "string" || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }
    if (password.length < 6 || !/[0-9]/.test(password) || !/[A-Z]/.test(password)) {
        return res.status(400).json({
            error: "Password must be at least 6 characters and include at least one number and one uppercase letter."
        });
    }
 
    try {
        const { data, error } = await authClient.auth.signUp({
            email,
            password
        });
 
        if (error) {
            console.error("Registration error:", error);
            const emailSendFailed = /email|smtp|mail|send|confirmation/i.test(error.message || "");
            return res.status(error.status === 429 ? 429 : 400).json({
                error: emailSendFailed
                    ? "Unable to send the confirmation email. Verify Supabase Auth email settings and try again."
                    : error.message,
                confirmationPending: emailSendFailed
            });
        }
        if (!data.user) return res.status(502).json({ error: "Registration did not return a user. Please try again." });

        res.status(201).json({
            message: `A confirmation email was sent to ${email}. Confirm your email before signing in. Your account will then wait for admin approval.`,
            user: { id: data.user.id, email }
        });
    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ error: "Server error during registration." });
    }
});

app.post("/api/resend-signup-confirmation", async (req, res) => {
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: "Enter a valid email address." });
    }

    try {
        const { error } = await authClient.auth.resend({ type: "signup", email });
        if (error) {
            console.error("Signup confirmation resend error:", error);
            if (/already confirmed/i.test(error.message || "")) {
                return res.status(409).json({ error: "This email is already confirmed. You can sign in." });
            }
            return res.status(error.status === 429 ? 429 : 502).json({
                error: error.status === 429
                    ? "Too many resend attempts. Please wait before trying again."
                    : "Supabase could not send the confirmation email. Verify Auth email/SMTP settings and try again."
            });
        }
        res.json({ message: "If this account needs confirmation, a new email has been sent." });
    } catch (err) {
        console.error("Signup confirmation resend error:", err);
        res.status(500).json({ error: "Unable to resend the confirmation email. Please try again later." });
    }
});
 
// Login. Steps:
//  1. If the email matches a known profile, check its status first so blocked/
//     pending users get a specific message instead of a generic failure.
//  2. Sign in with Supabase using email + password.
//  3. Re-check the profile; if not allowed, revoke the new session.
//  4. Return tokens, the must_change_password flag, and basic user info + modules.
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
 
    try {
        const { data: existing } = await admin
            .from("app_users")
            .select("id")
            .ilike("email", email)   // case-insensitive match
            .maybeSingle();
 
        if (existing) {
            const pre = await loadAllowedProfile(existing.id);
            if (pre.error) return res.status(pre.status).json({ error: pre.error });
        }
 
        const { data, error } = await authClient.auth.signInWithPassword({ email, password });
        if (error || !data.session) {
            return res.status(401).json({ error: "Invalid email or password." });
        }
 
        const result = await loadAllowedProfile(data.user.id);
        if (result.error) {
            // Not allowed: sign the session out everywhere
            await admin.auth.admin.signOut(data.session.access_token, "global").catch(() => {});
            return res.status(result.status).json({ error: result.error });
        }
 
        const { data: currentAuthData, error: currentAuthError } =
            await admin.auth.admin.getUserById(data.user.id);
        if (currentAuthError || !currentAuthData.user) {
            throw currentAuthError || new Error("Unable to load the signed-in user.");
        }
        const permissions = await allowedRights(currentAuthData.user);
        res.json({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_at: data.session.expires_at,
            must_change_password: result.profile.must_change_password,
            user: {
                id: result.profile.id,
                email: result.profile.email,
                role: result.profile.role,
                modules: allowedModules(currentAuthData.user),
                permissions
            }
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Server error during login." });
    }
});
 
// Exchange a refresh token for a new access token (called by the front-end
// when /me returns 401). Also re-checks the account so a user who was blocked
// meanwhile can't keep renewing their session.
app.post("/api/refresh", async (req, res) => {
    const { refresh_token } = req.body;
    if (!refresh_token) return res.status(400).json({ error: "Refresh token required." });
 
    const { data, error } = await authClient.auth.refreshSession({ refresh_token });
    if (error || !data.session) return res.status(401).json({ error: "Session expired. Please log in again." });
 
    const result = await loadAllowedProfile(data.user.id);
    if (result.error) {
        await admin.auth.admin.signOut(data.session.access_token, "global").catch(() => {});
        return res.status(result.status).json({ error: result.error });
    }
 
    res.json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_at: data.session.expires_at,
        must_change_password: result.profile.must_change_password
    });
});
 
// Logout: revokes the user's sessions on all devices ("global"). Always succeeds.
app.post("/api/logout", async (req, res) => {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (token) await admin.auth.admin.signOut(token, "global").catch(() => {});
    res.json({ message: "Logged out." });
});

// GOOGLE SIGN-IN (Supabase OAuth)
// Step 1: send the browser to Supabase's Google sign-in page. Supabase sends it
// back to redirect_to with the session tokens in the URL hash.
// redirect_to must be listed under Supabase Auth > URL Configuration > Redirect URLs.
app.get("/api/auth/google", async (req, res) => {
    let redirectTo;
    try {
        const url = new URL(String(req.query.redirect_to || ""));
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
        redirectTo = url.origin + "/";
    } catch (_) {
        return res.status(400).json({ error: "A valid redirect_to URL is required." });
    }

    const { data, error } = await authClient.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } }
    });
    if (error || !data.url) {
        console.error("Google sign-in error:", error);
        return res.status(502).json({ error: "Google sign-in is not available right now." });
    }
    res.redirect(data.url);
});

// Step 2: the front-end posts the tokens it got back from Google sign-in. They are
// verified, and the account goes through the same checks as a password login
// (new Google accounts start as pending until an admin approves them).
app.post("/api/auth/google/session", async (req, res) => {
    const { access_token, refresh_token } = req.body;
    if (!access_token || !refresh_token) return res.status(400).json({ error: "Google sign-in did not return a session." });

    try {
        const { data: authData, error: authError } = await admin.auth.getUser(access_token);
        if (authError || !authData.user) return res.status(401).json({ error: "Google sign-in failed. Please try again." });

        const result = await loadAllowedProfile(authData.user.id);
        if (result.error) {
            await admin.auth.admin.signOut(access_token, "global").catch(() => {});
            return res.status(result.status).json({ error: result.error });
        }

        const permissions = await allowedRights(authData.user);
        res.json({
            access_token,
            refresh_token,
            must_change_password: result.profile.must_change_password,
            user: {
                id: result.profile.id,
                email: result.profile.email,
                role: result.profile.role,
                modules: allowedModules(authData.user),
                permissions
            }
        });
    } catch (err) {
        console.error("Google session error:", err);
        res.status(500).json({ error: "Server error during Google sign-in." });
    }
});
 
// ---------------------------------------------------------------------
// PASSWORD RESET FLOW (3 steps)
//   1. request-password-reset : email a verification code
//   2. verify-password-reset  : exchange email + code for a short-lived token
//   3. reset-password         : use that token to set the new password
// ---------------------------------------------------------------------

const PASSWORD_RESET_CODE_TTL_MS = 15 * 60 * 1000;

function createPasswordResetChallenge(email) {
    const issuedAt = Date.now();
    const expiresAt = issuedAt + PASSWORD_RESET_CODE_TTL_MS;
    const payload = Buffer.from(JSON.stringify({
        email: email.toLowerCase(),
        issuedAt,
        expiresAt
    })).toString("base64");
    const signature = crypto
        .createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY)
        .update(payload)
        .digest("base64");

    return {
        token: `${payload}.${signature}`,
        issuedAt,
        expiresAt
    };
}

function isValidPasswordResetChallenge(email, token) {
    if (typeof token !== "string") return false;
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra !== undefined) return false;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY)
        .update(payload)
        .digest();
    const providedSignature = Buffer.from(signature, "base64");
    if (providedSignature.length !== expectedSignature.length ||
        !crypto.timingSafeEqual(providedSignature, expectedSignature)) {
        return false;
    }

    let challenge;
    try {
        challenge = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));
    } catch (error) {
        return false;
    }

    if (!challenge || typeof challenge !== "object" || Array.isArray(challenge)) return false;
    return challenge.email === email.toLowerCase() &&
        Number.isSafeInteger(challenge.issuedAt) &&
        Number.isSafeInteger(challenge.expiresAt) &&
        challenge.issuedAt <= Date.now() &&
        challenge.expiresAt - challenge.issuedAt === PASSWORD_RESET_CODE_TTL_MS &&
        challenge.expiresAt > Date.now();
}
 
// Step 1: send the reset code. The success message is deliberately vague
// ("If an account exists...") so it doesn't reveal which emails are registered.
app.post("/api/request-password-reset", async (req, res) => {
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: "Enter a valid email address." });
    }
 
    try {
        const { error } = await authClient.auth.resetPasswordForEmail(email);
        if (error) {
            console.error("Password reset email error:", error);
            return res.status(error.status === 429 ? 429 : 502).json({
                error: "Unable to send a reset code. Please try again later."
            });
        }
        const challenge = createPasswordResetChallenge(email);
        res.json({
            message: "If an account exists for this email, a verification code has been sent.",
            reset_challenge: challenge.token,
            issued_at: challenge.issuedAt,
            expires_at: challenge.expiresAt
        });
    } catch (err) {
        console.error("Password reset email error:", err);
        res.status(500).json({ error: "Unable to send a reset code. Please try again later." });
    }
});
 
// Step 2: verify the 6-digit code. A fresh client is used so the recovery
// session doesn't touch any shared client. Returns a recovery access token.
app.post("/api/verify-password-reset", async (req, res) => {
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    const challenge = typeof req.body.reset_challenge === "string" ? req.body.reset_challenge : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ error: "Enter a valid email address and six-digit code." });
    }
    if (!isValidPasswordResetChallenge(email, challenge)) {
        return res.status(410).json({ error: "The verification code expired. Request a new code." });
    }
 
    try {
        const recoveryClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, opts);
        const { data, error } = await recoveryClient.auth.verifyOtp({
            email,
            token: code,
            type: "recovery"
        });
        if (error || !data.session) {
            return res.status(400).json({ error: "The verification code is invalid or expired." });
        }
        res.json({ access_token: data.session.access_token });
    } catch (err) {
        console.error("Password reset verification error:", err);
        res.status(500).json({ error: "Unable to verify the reset code. Please try again." });
    }
});
 
// Step 3: set the new password using the recovery token from step 2
app.post("/api/reset-password", async (req, res) => {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const { newPassword } = req.body;
    if (!token) return res.status(401).json({ error: "Password reset verification is required." });
    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
 
    try {
        const { data, error: tokenError } = await admin.auth.getUser(token);
        if (tokenError || !data.user) {
            return res.status(401).json({ error: "The reset session is invalid or expired. Request a new code." });
        }
 
        const { error } = await admin.auth.admin.updateUserById(data.user.id, { password: newPassword });
        if (error) return res.status(400).json({ error: error.message });
        res.json({ message: "Password reset successfully." });
    } catch (err) {
        console.error("Password reset error:", err);
        res.status(500).json({ error: "Unable to reset the password. Please try again." });
    }
});
 

// LOGGED-IN USER ROUTES
 
// Returns the current user's profile, accessible modules, and assigned rights.
app.get("/api/me", requireAuth, async (req, res) => {
    const authUser = req.user;
    try {
        const permissions = await allowedRights(authUser);
        res.set("Cache-Control", "no-store");
        res.json({
            user: {
                ...req.profile,
                modules: allowedModules(authUser),
                permissions
            }
        });
    } catch (error) {
        console.error("Current user rights error:", error);
        res.status(500).json({ error: "Unable to load user permissions." });
    }
});
 
// Set a new password (used for the forced first-login change) and clear the
// must_change_password flag.
app.post("/api/set-password", requireAuth, async (req, res) => {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
 
    const { error } = await admin.auth.admin.updateUserById(req.user.id, { password: newPassword });
    if (error) return res.status(400).json({ error: error.message });
 
    await admin.from("app_users").update({ must_change_password: false }).eq("id", req.user.id);
 
    res.json({ message: "Password updated." });
});
 
// Simple welcome message; requires a real (non-temporary) password
app.get("/api/dashboard", requireAuth, requirePasswordSet, (req, res) => {
    res.json({ message: `Welcome, ${req.profile.email}` });
});
 
 

// ADMIN: USER MANAGEMENT
 
// List all users. Joins app_users (role/status) with Supabase Auth data
// Admins don't see superadmin accounts.
// =====================================================================
// AUDIT LOG (superadmin only)
// audit_log rows are written by a database trigger on every insert/update.
// Its record_key column is not filled in, so the key is rebuilt from the
// row's stored values using each table's primary key columns.
// =====================================================================

const AUDIT_TABLE_KEYS = {
    app_users: ["email"],
    customer: ["custno"],
    product: ["prodcode"],
    pricehist: ["prodcode", "effdate"],
    sales: ["transno"],
    salesdetail: ["transno", "prodcode"],
    payment: ["orno"],
    employee: ["empno"],
    jobhistory: ["empno", "effdate"],
    job: ["jobcode"],
    department: ["deptcode"]
};
const AUDIT_ACTIONS = ["ADD", "EDIT", "DELETE", "RESTORE"];
// Bookkeeping fields that change on every write and add noise to the change list
const AUDIT_HIDDEN_FIELDS = new Set(["stamp", "updated_at"]);

function auditRecordKey(row) {
    const values = row.new_values || row.old_values || {};
    const keys = AUDIT_TABLE_KEYS[row.table_name];
    if (keys && keys.every(key => values[key] != null)) return keys.map(key => values[key]).join(" / ");
    return row.record_key && row.record_key !== "N/A" ? row.record_key : "";
}

// ADD lists the new values. Other actions list only the fields that changed.
function auditChanges(row) {
    const oldValues = row.old_values || {};
    const newValues = row.new_values || {};
    const fields = [...new Set([...Object.keys(oldValues), ...Object.keys(newValues)])]
        .filter(field => !AUDIT_HIDDEN_FIELDS.has(field));
    const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
    return fields
        .filter(field => row.action === "ADD" ? newValues[field] != null : !same(oldValues[field], newValues[field]))
        .map(field => ({ field, old: oldValues[field] ?? null, new: newValues[field] ?? null }));
}

// The date filters are calendar days in Manila time.
const manilaDayStart = date => `${date}T00:00:00+08:00`;

app.get("/api/admin/audit-log", requireAuth, requirePasswordSet, requireSuperadmin, async (req, res) => {
    const table = String(req.query.table || "");
    const action = String(req.query.action || "").toUpperCase();
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 25;
    if (table && !AUDIT_TABLE_KEYS[table]) return res.status(400).json({ error: "Unknown table." });
    if (action && !AUDIT_ACTIONS.includes(action)) return res.status(400).json({ error: "Unknown action." });
    if ((from && !isValidEffectiveDate(from)) || (to && !isValidEffectiveDate(to))) {
        return res.status(400).json({ error: "Enter valid dates." });
    }
    if (from && to && from > to) return res.status(400).json({ error: "The From date must be on or before the To date." });

    let query = admin.from("audit_log")
        .select("audit_id, table_name, action, record_key, old_values, new_values, action_by, action_at", { count: "exact" });
    if (table) query = query.eq("table_name", table);
    if (action) query = query.eq("action", action);
    if (from) query = query.gte("action_at", manilaDayStart(from));
    if (to) query = query.lt("action_at", manilaDayStart(addDays(to, 1)));

    const start = (page - 1) * pageSize;
    const { data, count, error } = await query
        .order("action_at", { ascending: false })
        .order("audit_id", { ascending: false })
        .range(start, start + pageSize - 1);
    if (error) {
        console.error("Audit log error:", error);
        return res.status(500).json({ error: "Unable to load the audit log." });
    }
    res.json({
        rows: (data || []).map(row => ({
            audit_id: row.audit_id,
            table_name: row.table_name,
            action: row.action,
            record_key: auditRecordKey(row),
            changes: auditChanges(row),
            action_by: row.action_by,
            action_at: row.action_at
        })),
        tables: Object.keys(AUDIT_TABLE_KEYS),
        total: count || 0,
        page,
        pageSize
    });
});

app.get("/api/admin/users", requireAuth, requirePasswordSet, requireAdmin, async (req, res) => {
    const { data, error } = await admin
        .from("app_users")
        .select("id, email, role, status, is_active, is_blocked, is_deleted, created_at")
        .order("created_at", { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
 
    // Page through every auth user
    const authUsers = [];
    for (let page = 1; ; page += 1) {
        const { data: authData, error: authError } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (authError) return res.status(500).json({ error: "Unable to load account details." });
        authUsers.push(...authData.users);
        if (authData.users.length < 1000) break; // last page reached
    }
 
    // Merge the names into the profile rows
    const authUsersById = new Map(authUsers.map(user => [user.id, user]));
    const users = (data || [])
        .filter(user => req.profile.role === "superadmin" || String(user.role).toLowerCase() !== "superadmin")
        .map(user => {
            const authUser = authUsersById.get(user.id);
            const metadata = authUser ? authUser.user_metadata || {} : {};
            return {
                ...user,
                first_name: metadata.first_name || "",
                last_name: metadata.last_name || ""
            };
        });
    res.json({ users });
});
 
// List every available right (id + name) so the front-end can map checkbox
// labels to right ids in the Rights modal
app.get("/api/rights-catalogue", requireAuth, requirePasswordSet, requireAdmin, async (req, res) => {
    try {
        const { data, error } = await admin
            .from("rights_catalogue")
            .select("right_id, right_name")
            .eq("is_deleted", false)
            .order("right_name", { ascending: true });
        if (error) throw error;
        res.json({
            rights: data || []
        });
    } catch (error) {
        console.error("Rights catalogue error:", error);
        res.status(500).json({
            error: "Unable to load rights catalogue."
        });
    }
});
 
// Edit a user: name, email, role and status. Validates input, enforces that
// only a superadmin can assign admin roles, updates Supabase Auth (metadata,
// email, ban state), then updates the app_users profile row.
app.put("/api/admin/users/:id", requireAuth, requirePasswordSet, requireAdmin, requireManageableUser, async (req, res) => {
    // Read and normalise inputs
    const firstName = typeof req.body.firstName === "string" ? req.body.firstName.trim() : "";
    const lastName = typeof req.body.lastName === "string" ? req.body.lastName.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    const role = typeof req.body.role === "string" ? req.body.role.trim().toLowerCase() : "";
    const status = typeof req.body.status === "string" ? req.body.status.trim().toLowerCase() : "";
    // Validation
    if (firstName.length > 100 || lastName.length > 100) return res.status(400).json({ error: "Names must be 100 characters or fewer." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
    if (!["user", "admin", "superadmin"].includes(role)) return res.status(400).json({ error: "Select a valid role." });
    if (req.profile.role !== "superadmin" && role !== "user") {
        return res.status(403).json({ error: "Only a superadmin can assign admin roles." });
    }
    if (!["active", "inactive", "pending", "blocked", "disapproved"].includes(status)) {
        return res.status(400).json({ error: "Select a valid account status." });
    }
 
    // Update the Supabase Auth side first
    const { data: authUserData, error: authUserError } = await admin.auth.admin.getUserById(req.params.id);
    if (authUserError || !authUserData.user) return res.status(404).json({ error: "Authentication account not found." });
    const authUser = authUserData.user;
    const authUpdates = {
        user_metadata: { ...authUser.user_metadata, first_name: firstName, last_name: lastName }
    };
    // Only change the email if it actually changed
    if (email.toLowerCase() !== (req.targetProfile.email || "").toLowerCase()) {
        authUpdates.email = email;
        authUpdates.email_confirm = true;
    }
    // Only change the ban if the blocked state is changing
    if ((status === "blocked") !== req.targetProfile.is_blocked) {
        authUpdates.ban_duration = status === "blocked" ? BAN_FOREVER : "none";
    }
    const { error: authError } = await admin.auth.admin.updateUserById(req.params.id, authUpdates);
    if (authError) return res.status(400).json({ error: authError.message });
 
    // Then the app_users profile: map the UI status to status/is_active/is_blocked
    const profileUpdates = {
        email,
        role,
        status: ["active", "inactive", "blocked"].includes(status) ? "approved" : status === "disapproved" ? "rejected" : "pending",
        is_active: status === "active" || status === "blocked",
        is_blocked: status === "blocked"
    };
    const { error: profileError } = await admin.from("app_users").update(profileUpdates).eq("id", req.params.id);
    if (profileError) {
        console.error("Update user profile error:", profileError);
        return res.status(500).json({ error: "Authentication was updated, but the user profile could not be saved." });
    }
    res.json({ message: "User account updated." });
});
 
// Read a user's saved rights and modules 
app.get("/api/admin/users/:id/rights", requireAuth, requirePasswordSet, requireAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
 
        const { data: authData, error: authError } =
            await admin.auth.admin.getUserById(userId);
        if (authError || !authData.user) {
            return res.status(404).json({
                error: "User not found."
            });
        }
        const savedPermissions =
            authData.user.app_metadata?.permissions || [];
        res.json({
            permissions: savedPermissions,
            modules: allowedModules(authData.user)
        });
    } catch (error) {
        console.error("Load rights error:", error);
        res.status(500).json({
            error: "Unable to load rights."
        });
    }
});
 
 
// Save a user's rights. Validates every { module_id, right_id } pair:
//  - the module must be 1-5
//  - the right must exist in rights_catalogue
// Duplicates are dropped. Modules are visible when explicitly selected or
// when at least one right in that module is granted.
app.put("/api/admin/users/:id/rights", requireAuth, requirePasswordSet, requireAdmin, async (req, res) => {
        try {
            const userId = req.params.id;
            const permissions = req.body.permissions;
 
            if (!Array.isArray(permissions)) {
                return res.status(400).json({
                    error: "Permissions must be an array."
                });
            }
            // Make sure the target user exists
            const { data: user, error: userError } = await admin
                .from("app_users")
                .select("id, role")
                .eq("id", userId)
                .maybeSingle();
 
            if (userError) throw userError;
            if (!user) {
                return res.status(404).json({
                    error: "User not found."
                });
            }
            // Load the valid rights (id -> name)
            const { data: catalogue, error: catalogueError } = await admin
                .from("rights_catalogue")
                .select("right_id, right_name")
                .eq("is_deleted", false);
 
            if (catalogueError) throw catalogueError;
 
            const validRights = new Map(
                (catalogue || []).map(right => [
                    Number(right.right_id),
                    right.right_name
                ])
            );
 
            const modulePrefixes = {
                1: "customer_",
                2: "product_",
                3: "hr_",
                4: "sales_",
                5: "reports_"
            };
            const savedPermissions = [];
            const seen = new Set(); // for removing duplicates
 
            for (const permission of permissions) {
                const moduleId = Number(permission.module_id);
                const rightId = Number(permission.right_id);
 
                const rightName = validRights.get(rightId);
 
                if (!modulePrefixes[moduleId]) {
                    return res.status(400).json({
                        error: "Invalid module selected."
                    });
                }
                if (!rightName ||
                    !rightName.startsWith(modulePrefixes[moduleId])) {
                    return res.status(400).json({
                        error: "Invalid right selected for this module."
                    });
                }
                const key = `${moduleId}-${rightId}`;
                if (seen.has(key)) continue;
                seen.add(key);
                savedPermissions.push({
                    module_id: moduleId,
                    right_id: rightId
                });
            }
            const { data: authData, error: authError } =
                await admin.auth.admin.getUserById(userId);
            if (authError) throw authError;
            const existingMetadata =
                authData.user.app_metadata || {};
 
            // A granted right also grants visibility to its module.
            const explicitlyVisibleModules = Array.isArray(req.body.modules)
                ? req.body.modules.map(Number).filter(n => modulePrefixes[n])
                : [];
            const savedModules = [
                ...new Set([
                    ...savedPermissions.map(permission => permission.module_id),
                    ...explicitlyVisibleModules
                ])
            ];
            const { error: updateError } =
                await admin.auth.admin.updateUserById(userId, {
                    app_metadata: {
                        ...existingMetadata,
                        permissions: savedPermissions,
                        modules: savedModules
                    }
                });
            if (updateError) throw updateError;
            res.json({
                message: "Rights saved successfully.",
                count: savedPermissions.length
            });
        } catch (error) {
            console.error("Save rights error:", error);
            res.status(500).json({
                error: "Unable to save rights."
            });
        }
    }
);
 
// ADMIN: ACCOUNT STATUS ACTIONS

// Approve a pending account: marks it approved and active
app.post("/api/admin/users/:id/approve", requireAuth, requirePasswordSet, requireAdmin, requireManageableUser, requirePendingUser, async (req, res) => {
    const { error } = await admin
        .from("app_users")
        .update({ status: "approved", is_active: true })
        .eq("id", req.params.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "User approved." });
});
 
// Disapprove (reject) a pending account
app.post("/api/admin/users/:id/disapprove", requireAuth, requirePasswordSet, requireAdmin, requireManageableUser, requirePendingUser, async (req, res) => {
    const { error } = await admin.from("app_users").update({ status: "rejected", is_active: false }).eq("id", req.params.id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: "User disapproved." });
});
 
// Block a user: flags the profile and bans them in Supabase Auth so they
// can't sign in. Admins cannot block themselves.
app.post("/api/admin/users/:id/block", requireAuth, requirePasswordSet, requireAdmin, requireManageableUser, async (req, res) => {
    const id = req.params.id;
    if (id === req.user.id) return res.status(400).json({ error: "You cannot block yourself." });
 
    const { error } = await admin.from("app_users").update({ is_blocked: true, is_active: true, status: "approved" }).eq("id", id);
    if (error) return res.status(400).json({ error: error.message });
 
    const { error: banError } = await admin.auth.admin.updateUserById(id, { ban_duration: BAN_FOREVER });
    if (banError) return res.status(400).json({ error: banError.message });
 
    res.json({ message: "User blocked." });
});
 
// Unblock a user: clears the profile flag and lifts the auth ban
app.post("/api/admin/users/:id/unblock", requireAuth, requirePasswordSet, requireAdmin, requireManageableUser, async (req, res) => {
    const id = req.params.id;
 
    const { error } = await admin.from("app_users").update({ is_blocked: false }).eq("id", id);
    if (error) return res.status(400).json({ error: error.message });
 
    const { error: banError } = await admin.auth.admin.updateUserById(id, { ban_duration: "none" });
    if (banError) return res.status(400).json({ error: banError.message });
 
    res.json({ message: "User unblocked." });
});
 
// Create a user directly (admin action). The account is created with a
// temporary password and must_change_password = true, so the user is forced to
// pick their own password at first login. Role and status are validated, and
// only a superadmin can create admin accounts.
app.post("/api/admin/users", requireAuth, requirePasswordSet, requireAdmin, async (req, res) => {
    const firstName = typeof req.body.firstName === "string" ? req.body.firstName.trim() : "";
    const lastName = typeof req.body.lastName === "string" ? req.body.lastName.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
    const tempPassword = typeof req.body.tempPassword === "string" ? req.body.tempPassword : "";
    const role = typeof req.body.role === "string" ? req.body.role.trim().toLowerCase() : "user";
    const status = typeof req.body.status === "string" ? req.body.status.trim().toLowerCase() : "active";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !tempPassword || tempPassword.length < 8) {
        return res.status(400).json({ error: "Email and a temporary password (min 8 chars) are required." });
    }
    if (firstName.length > 100 || lastName.length > 100) return res.status(400).json({ error: "Names must be 100 characters or fewer." });
    if (!["user", "admin", "superadmin"].includes(role)) return res.status(400).json({ error: "Select a valid role." });
    if (req.profile.role !== "superadmin" && role !== "user") {
        return res.status(403).json({ error: "Only a superadmin can create admin accounts." });
    }
    if (!["active", "inactive", "pending", "blocked", "disapproved"].includes(status)) {
        return res.status(400).json({ error: "Select a valid account status." });
    }
 
    // Create the auth account (names are saved in user_metadata)
    const { data, error } = await admin.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { first_name: firstName, last_name: lastName }
    });
    if (error) return res.status(400).json({ error: error.message });
 
    // If created as blocked, apply the auth ban too
    if (status === "blocked") {
        const { error: banError } = await admin.auth.admin.updateUserById(data.user.id, { ban_duration: BAN_FOREVER });
        if (banError) return res.status(500).json({ error: "User was created, but the blocked status could not be applied." });
    }
 
    // Update the profile row with the chosen role/status and force a password change
    const { error: updateError } = await admin
        .from("app_users")
        .update({
            role,
            status: ["active", "inactive", "blocked"].includes(status) ? "approved" : status === "disapproved" ? "rejected" : "pending",
            is_active: status === "active" || status === "blocked",
            is_blocked: status === "blocked",
            must_change_password: true
        })
        .eq("id", data.user.id);
    if (updateError) return res.status(500).json({ error: "User was created, but the profile status could not be saved." });
 
    res.status(201).json({ message: "User created with " + status + " status." });
});
//Implement customer list API with search, payterm filter, status filter, and page. 
// Only users with module 1 access can view customers. 
// Admins can see all customers, while regular users only see active ones.
app.get("/api/customer", requireAuth, requirePasswordSet, requireModule(1), async (req, res) => {
    // Quotes, backslashes and wildcards are removed so input can't alter the filter
    const search = String(req.query.search || "").replace(/["\\%*]/g, "").trim().slice(0, 100);
    const payterm = String(req.query.payterm || "");
    const status = String(req.query.status || "active");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const isAdmin = ["admin", "superadmin"].includes(req.profile.role);

    let query = admin.from("customer")
        .select("custno, custname, address, payterm, is_deleted, stamp", { count: "exact" });

    // Regular users only ever see active customers
    if (!isAdmin || status === "active") query = query.eq("is_deleted", false);
    else if (status === "inactive") query = query.eq("is_deleted", true);

    if (payterm) query = query.eq("payterm", payterm);
    if (search) {
        query = query.or(["custno", "custname", "address"]
            .map(col => `${col}.ilike."%${search}%"`).join(","));
    }

    const countQuery = isDeleted => {
        let count = admin.from("customer").select("custno", { count: "exact", head: true });
        if (!isAdmin || isDeleted === false) count = count.eq("is_deleted", false);
        else if (isDeleted === true) count = count.eq("is_deleted", true);
        if (payterm) count = count.eq("payterm", payterm);
        if (search) count = count.or(["custno", "custname", "address"]
            .map(col => `${col}.ilike."%${search}%"`).join(","));
        return count;
    };
    const from = (page - 1) * pageSize;
    const [rowsResult, activeCount, inactiveCount, allCount] = await Promise.all([
        query.order("custno").range(from, from + pageSize - 1),
        countQuery(false),
        isAdmin ? countQuery(true) : Promise.resolve({ count: 0, error: null }),
        countQuery(null)
    ]);
    const error = rowsResult.error || activeCount.error || inactiveCount.error || allCount.error;
    if (error) {
        console.error("Customer list error:", error);
        return res.status(500).json({ error: "Unable to load customers." });
    }
    res.json({
        rows: rowsResult.data,
        total: rowsResult.count,
        counts: {
            active: activeCount.count || 0,
            inactive: inactiveCount.count || 0,
            all: allCount.count || 0
        },
        page,
        pageSize
    });
});
//Implement product list API with search, status filter, and page. Only users with module 2 access can view products. 
// Admins can see all products, while regular users only see active ones. 
// The latest price for each product is included in the response.

app.get("/api/product", requireAuth, requirePasswordSet, requireModule(2), async (req, res) => {
    const search = String(req.query.search || "").replace(/["\\%*]/g, "").trim().slice(0, 100);
    const status = String(req.query.status || "active");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const isAdmin = ["admin", "superadmin"].includes(req.profile.role);

    let query = admin.from("product")
        .select("prodcode, description, unit, is_deleted, stamp", { count: "exact" });
    if (!isAdmin || status === "active") query = query.eq("is_deleted", false);
    else if (status === "inactive") query = query.eq("is_deleted", true);
    if (search) {
        query = query.or(["prodcode", "description"]
            .map(column => `${column}.ilike."%${search}%"`).join(","));
    }

    const countQuery = isDeleted => {
        let count = admin.from("product").select("prodcode", { count: "exact", head: true });
        if (!isAdmin || isDeleted === false) count = count.eq("is_deleted", false);
        else if (isDeleted === true) count = count.eq("is_deleted", true);
        if (search) count = count.or(["prodcode", "description"]
            .map(column => `${column}.ilike."%${search}%"`).join(","));
        return count;
    };
    const from = (page - 1) * pageSize;
    const [productsResult, productCountResult, inactiveCount, allCount] = await Promise.all([
        query.order("prodcode").range(from, from + pageSize - 1),
        countQuery(false),
        isAdmin ? countQuery(true) : Promise.resolve({ count: 0, error: null }),
        countQuery(null)
    ]);
    const { data: products, count, error: productError } = productsResult;
    if (productError) {
        console.error("Product list error:", productError);
        return res.status(500).json({ error: "Unable to load products." });
    }
    if (productCountResult.error) {
        console.error("Product count error:", productCountResult.error);
        return res.status(500).json({ error: "Unable to load products." });
    }
    if (inactiveCount.error || allCount.error) {
        console.error("Product status count error:", inactiveCount.error || allCount.error);
        return res.status(500).json({ error: "Unable to load products." });
    }
    const counts = {
        active: productCountResult.count || 0,
        inactive: inactiveCount.count || 0,
        all: allCount.count || 0
    };
    if (!products.length) return res.json({ rows: [], total: count, productCount: productCountResult.count, counts, page, pageSize });

    const { data: prices, error: priceError } = await admin.from("current_product_price")
        .select("prodcode, unitprice")
        .in("prodcode", products.map(product => product.prodcode));
    if (priceError) {
        console.error("Product price list error:", priceError);
        return res.status(500).json({ error: "Unable to load products." });
    }

    const latestPriceByProduct = new Map();
    for (const price of prices || []) {
        if (!latestPriceByProduct.has(price.prodcode)) {
            latestPriceByProduct.set(price.prodcode, price.unitprice);
        }
    }

    const rows = products.map(product => ({
        ...product,
        price: latestPriceByProduct.get(product.prodcode) ?? null
    }));
    res.json({ rows, total: count, productCount: productCountResult.count, counts, page, pageSize });
});

const isValidEffectiveDate = value => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const parseUnitPrice = value => {
    if (typeof value !== "number" && typeof value !== "string") return null;
    const text = String(value).trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
    const amount = Number(text);
    return Number.isFinite(amount) && amount > 0 && amount <= 99999999.99 ? amount : null;
};
// Implement product price history API with status filter. 
// Only users with module 2 access can view price history.
app.get("/api/product/:prodcode/prices", requireAuth, requirePasswordSet, requireModule(2), async (req, res) => {
    const status = String(req.query.status || "active");
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }
    const { data: product, error: productError } = await admin.from("product_active")
        .select("prodcode").eq("prodcode", req.params.prodcode).maybeSingle();
    if (productError) {
        console.error("Verify product for price history error:", productError);
        return res.status(500).json({ error: "Unable to verify product." });
    }
    if (!product) return res.status(404).json({ error: "Product not found." });

    const baseQuery = () => admin.from("pricehist").select("effdate, unitprice, is_deleted, stamp")
        .eq("prodcode", req.params.prodcode);
    let rowsQuery = baseQuery().order("effdate", { ascending: false });
    if (status === "active") rowsQuery = rowsQuery.eq("is_deleted", false);
    if (status === "inactive") rowsQuery = rowsQuery.eq("is_deleted", true);

    const activeCountQuery = admin.from("pricehist_active").select("effdate", { count: "exact", head: true })
        .eq("prodcode", req.params.prodcode).eq("is_deleted", false);
    const inactiveCountQuery = admin.from("pricehist_active").select("effdate", { count: "exact", head: true })
        .eq("prodcode", req.params.prodcode).eq("is_deleted", true);
    const allCountQuery = admin.from("pricehist_active").select("effdate", { count: "exact", head: true })
        .eq("prodcode", req.params.prodcode);

    const [rowsResult, activeResult, inactiveResult, allResult] = await Promise.all([
        rowsQuery, activeCountQuery, inactiveCountQuery, allCountQuery
    ]);
    const queryError = rowsResult.error || activeResult.error || inactiveResult.error || allResult.error;
    if (queryError) {
        console.error("Product price history error:", queryError);
        return res.status(500).json({ error: "Unable to load price history." });
    }
    res.json({
        rows: rowsResult.data || [],
        counts: {
            active: activeResult.count || 0,
            inactive: inactiveResult.count || 0,
            all: allResult.count || 0
        }
    });
});

app.post("/api/product/:prodcode/prices", requireAuth, requirePasswordSet, requireRight(2, "product_price_add"), async (req, res) => {
    const effdate = req.body.effdate;
    const unitprice = parseUnitPrice(req.body.unitprice);
    if (!isValidEffectiveDate(effdate) || unitprice === null) {
        return res.status(400).json({ error: "Enter a valid effective date and a positive price with up to two decimal places." });
    }

    const { data: product, error: productError } = await admin.from("product")
        .select("prodcode").eq("prodcode", req.params.prodcode).eq("is_deleted", false).maybeSingle();
    if (productError) {
        console.error("Verify product for price add error:", productError);
        return res.status(500).json({ error: "Unable to verify product." });
    }
    if (!product) return res.status(404).json({ error: "Active product not found." });

    const { error } = await admin.from("pricehist").insert({
        prodcode: req.params.prodcode, effdate, unitprice, is_deleted: false
    });
    if (error) {
        console.error("Add product price error:", error);
        if (error.code === "23505") return res.status(409).json({ error: "A price already exists for that effective date." });
        return res.status(400).json({ error: "Unable to add price." });
    }
    res.status(201).json({ message: "Price added." });
});

app.put("/api/product/:prodcode/prices/:effdate", requireAuth, requirePasswordSet, requireRight(2, "product_price_edit"), async (req, res) => {
    const oldEffdate = req.params.effdate;
    const effdate = req.body.effdate;
    const unitprice = parseUnitPrice(req.body.unitprice);
    if (!isValidEffectiveDate(oldEffdate) || !isValidEffectiveDate(effdate) || unitprice === null) {
        return res.status(400).json({ error: "Enter a valid effective date and a positive price with up to two decimal places." });
    }

    const { data, error } = await admin.from("pricehist")
        .update({ effdate, unitprice })
        .eq("prodcode", req.params.prodcode)
        .eq("effdate", oldEffdate)
        .eq("is_deleted", false)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Edit product price error:", error);
        if (error.code === "23505") return res.status(409).json({ error: "A price already exists for that effective date." });
        return res.status(500).json({ error: "Unable to update price." });
    }
    if (!data) return res.status(404).json({ error: "Active price not found." });
    res.json({ message: "Price updated." });
});

app.delete("/api/product/:prodcode/prices/:effdate", requireAuth, requirePasswordSet, requireRight(2, "product_price_delete"), async (req, res) => {
    if (!isValidEffectiveDate(req.params.effdate)) {
        return res.status(400).json({ error: "Enter a valid effective date." });
    }
    const { data, error } = await admin.from("pricehist")
        .update({ is_deleted: true })
        .eq("prodcode", req.params.prodcode)
        .eq("effdate", req.params.effdate)
        .eq("is_deleted", false)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Delete product price error:", error);
        return res.status(500).json({ error: "Unable to deactivate price." });
    }
    if (!data) return res.status(404).json({ error: "Active price not found." });
    res.json({ message: "Price marked inactive." });
});

app.post("/api/product/:prodcode/prices/:effdate/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(2), async (req, res) => {
    if (!isValidEffectiveDate(req.params.effdate)) {
        return res.status(400).json({ error: "Enter a valid effective date." });
    }
    const { data, error } = await admin.from("pricehist")
        .update({ is_deleted: false })
        .eq("prodcode", req.params.prodcode)
        .eq("effdate", req.params.effdate)
        .eq("is_deleted", true)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Restore product price error:", error);
        return res.status(500).json({ error: "Unable to restore price." });
    }
    if (!data) return res.status(404).json({ error: "Inactive price not found." });
    res.json({ message: "Price restored." });
});

// Implement product add API with validation. 
// Only users with the "product_add" right can add products. 
// Validates that all fields are filled, product code is unique, and unit is one of the allowed values.
app.post("/api/product", requireAuth, requirePasswordSet, requireRight(2, "product_add"), async (req, res) => {
    const prodcode = text(req.body.prodcode).toUpperCase();
    const description = text(req.body.description);
    const unit = text(req.body.unit).toLowerCase();
    if (!prodcode || !description || !unit) {
        return res.status(400).json({ error: "Product code, description, and unit are required." });
    }
    if (prodcode.length > 6 || description.length > 30) {
        return res.status(400).json({ error: "Product code must be 6 characters or fewer and description 30 characters or fewer." });
    }
    if (!["pc", "ea", "mtr", "pkg", "ltr"].includes(unit)) {
        return res.status(400).json({ error: "Unit must be pc, ea, mtr, pkg, or ltr." });
    }

    const { error } = await admin.from("product").insert({ prodcode, description, unit, is_deleted: false });
    if (error) {
        console.error("Product add error:", error);
        return res.status(400).json({
            error: error.code === "23505" ? "That product code already exists." : "Unable to add product."
        });
    }
    res.status(201).json({ message: "Product added." });
});

app.put("/api/product/:prodcode", requireAuth, requirePasswordSet, requireRight(2, "product_edit"), async (req, res) => {
    const description = text(req.body.description);
    const unit = text(req.body.unit).toLowerCase();
    if (!description || !unit) {
        return res.status(400).json({ error: "Description and unit are required." });
    }
    if (description.length > 30) {
        return res.status(400).json({ error: "Description must be 30 characters or fewer." });
    }
    if (!["pc", "ea", "mtr", "pkg", "ltr"].includes(unit)) {
        return res.status(400).json({ error: "Unit must be pc, ea, mtr, pkg, or ltr." });
    }

    const { data, error } = await admin.from("product")
        .update({ description, unit })
        .eq("prodcode", req.params.prodcode)
        .select("prodcode")
        .maybeSingle();
    if (error) {
        console.error("Product update error:", error);
        return res.status(500).json({ error: "Unable to update product." });
    }
    if (!data) return res.status(404).json({ error: "Product not found." });
    res.json({ message: "Product updated." });
});

app.delete("/api/product/:prodcode", requireAuth, requirePasswordSet, requireRight(2, "product_delete"), async (req, res) => {
    const { data, error } = await admin.from("product")
        .update({ is_deleted: true })
        .eq("prodcode", req.params.prodcode)
        .eq("is_deleted", false)
        .select("prodcode")
        .maybeSingle();
    if (error) {
        console.error("Product delete error:", error);
        const relatedCount = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
        if (relatedCount) {
            return res.status(409).json({
                error: `Cannot deactivate product. ${relatedCount[1]} active related record(s) still exist. Deactivate its active sales details or prices first.`
            });
        }
        return res.status(500).json({ error: "Unable to deactivate product." });
    }
    if (!data) return res.status(404).json({ error: "Active product not found." });
    res.json({ message: "Product marked inactive." });
});

app.post("/api/product/:prodcode/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(2), async (req, res) => {
    const { data, error } = await admin.from("product")
        .update({ is_deleted: false })
        .eq("prodcode", req.params.prodcode)
        .eq("is_deleted", true)
        .select("prodcode")
        .maybeSingle();
    if (error) {
        console.error("Product restore error:", error);
        return res.status(500).json({ error: "Unable to restore product." });
    }
    if (!data) return res.status(404).json({ error: "Inactive product not found." });
    res.json({ message: "Product restored." });
});
const text = v => (typeof v === "string" ? v.trim() : "");

function manilaToday() {
    const parts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());
    const part = type => parts.find(item => item.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
}

async function nextSalesTransactionNumber() {
    const { data, error } = await admin.from("sales")
        .select("transno")
        .order("transno", { ascending: false })
        .limit(1)
        .maybeSingle();
    if (error) throw error;

    const current = data ? String(data.transno).match(/^TR(\d{6})$/i) : null;
    const next = current ? Number(current[1]) + 1 : data ? NaN : 1;
    if (!Number.isSafeInteger(next) || next > 999999) {
        throw new Error("Unable to generate the next transaction number.");
    }
    return `TR${String(next).padStart(6, "0")}`;
}

app.get("/api/sales", requireAuth, requirePasswordSet, requireModule(4), async (req, res) => {
    const search = String(req.query.search || "").replace(/["\\%*(),]/g, "").trim().slice(0, 100);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const status = String(req.query.status || "active");
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }
    const payment = String(req.query.payment || "all");
    if (!["all", ...PAYMENT_STATUSES].includes(payment)) {
        return res.status(400).json({ error: "Payment must be all, unpaid, partial, overdue, paid, or overpaid." });
    }
    // Inactive sales are only listed for users who can restore them
    const canSeeInactive = await canRestoreSales(req);

    try {
        let matchingCustomerNos = [];
        let matchingEmployeeNos = [];
        if (search) {
            const [customers, employees] = await Promise.all([
                admin.from("customer").select("custno")
                    .or(["custno", "custname"].map(column => `${column}.ilike."%${search}%"`).join(",")),
                admin.from("employee").select("empno")
                    .or(["empno", "firstname", "lastname"].map(column => `${column}.ilike."%${search}%"`).join(","))
            ]);
            if (customers.error || employees.error) throw customers.error || employees.error;
            matchingCustomerNos = (customers.data || []).map(row => row.custno);
            matchingEmployeeNos = (employees.data || []).map(row => row.empno);
        }

        // Applies the search and status filters. isDeleted: false = active,
        // true = inactive, null = all. Regular users only ever see active sales.
        const applyFilters = (query, isDeleted) => {
            if (!canSeeInactive || isDeleted === false) query = query.eq("is_deleted", false);
            else if (isDeleted === true) query = query.eq("is_deleted", true);
            if (search) {
                const filters = [`transno.ilike."%${search}%"`];
                if (matchingCustomerNos.length) filters.push(`custno.in.(${matchingCustomerNos.join(",")})`);
                if (matchingEmployeeNos.length) filters.push(`empno.in.(${matchingEmployeeNos.join(",")})`);
                query = query.or(filters.join(","));
            }
            return query;
        };
        const countSales = isDeleted =>
            applyFilters(admin.from("sales").select("transno", { count: "exact", head: true }), isDeleted);

        const from = (page - 1) * pageSize;
        const statusFilter = status === "active" ? false : status === "inactive" ? true : null;
        const saleColumns = "transno, salesdate, custno, empno, is_deleted, stamp";
        const [rowsResult, activeCount, inactiveCount, allCount] = await Promise.all([
            // With a payment filter, every matching sale is loaded (below) instead of one page
            // Users who cannot see inactive sales get an empty Inactive tab (not active rows)
            payment === "all" && !(statusFilter === true && !canSeeInactive)
                ? applyFilters(admin.from("sales").select(saleColumns, { count: "exact" }), statusFilter)
                    .order("transno", { ascending: false })
                    .range(from, from + pageSize - 1)
                : Promise.resolve({ data: null, count: 0, error: null }),
            countSales(false),
            canSeeInactive ? countSales(true) : Promise.resolve({ count: 0, error: null }),
            countSales(null)
        ]);
        const queryError = rowsResult.error || activeCount.error || inactiveCount.error || allCount.error;
        if (queryError) throw queryError;
        let { data: rows, count } = rowsResult;
        let balances;

        if (payment !== "all") {
            // Payment status depends on totals and payments, so it is worked out for
            // every matching sale and then paged here. Inactive sales have no
            // payment status, so they never match a payment filter.
            const matching = statusFilter === true ? [] : await fetchAllRows(() =>
                applyFilters(admin.from("sales").select(saleColumns), false).order("transno", { ascending: false }));
            balances = await saleBalances(matching);
            const filtered = matching.filter(sale => balances.get(sale.transno).payment_status === payment);
            count = filtered.length;
            rows = filtered.slice(from, from + pageSize);
        }
        const counts = {
            active: activeCount.count || 0,
            inactive: inactiveCount.count || 0,
            all: allCount.count || 0
        };

        const customerNos = [...new Set((rows || []).map(row => row.custno).filter(Boolean))];
        const employeeNos = [...new Set((rows || []).map(row => row.empno).filter(Boolean))];
        const [customers, employees, pageBalances] = await Promise.all([
            customerNos.length
                ? admin.from("customer").select("custno, custname").in("custno", customerNos)
                : Promise.resolve({ data: [], error: null }),
            employeeNos.length
                ? admin.from("employee").select("empno, firstname, lastname").in("empno", employeeNos)
                : Promise.resolve({ data: [], error: null }),
            balances ? Promise.resolve(balances) : saleBalances(rows || [])
        ]);
        if (customers.error || employees.error) throw customers.error || employees.error;

        const customerNames = new Map((customers.data || []).map(customer => [customer.custno, customer.custname]));
        const employeeNames = new Map((employees.data || []).map(employee => [
            employee.empno,
            `${employee.firstname || ""} ${employee.lastname || ""}`.trim()
        ]));
        res.json({
            rows: (rows || []).map(row => {
                const { total, ...balance } = pageBalances.get(row.transno);
                return {
                    ...row,
                    customer_name: customerNames.get(row.custno) || row.custno || "",
                    salesperson_name: employeeNames.get(row.empno) || row.empno || "",
                    sale_total: total,
                    ...balance // paid, balance, due_date, payment_status, payment_note
                };
            }),
            total: count || 0,
            counts,
            page,
            pageSize
        });
    } catch (error) {
        console.error("Sales list error:", error);
        res.status(500).json({ error: "Unable to load sales." });
    }
});

app.get("/api/sales/options", requireAuth, requirePasswordSet, requireRight(4, "sales_add"), async (req, res) => {
    const today = manilaToday();
    try {
        const [customers, employees, nextTransNo] = await Promise.all([
            admin.from("customer").select("custno, custname")
                .eq("is_deleted", false).order("custname").order("custno"),
            admin.from("employee").select("empno, firstname, lastname")
                .eq("is_deleted", false)
                .or(`sepdate.is.null,sepdate.gt.${today}`)
                .order("lastname").order("firstname").order("empno"),
            nextSalesTransactionNumber()
        ]);
        if (customers.error || employees.error) throw customers.error || employees.error;
        res.json({
            customers: customers.data || [],
            employees: employees.data || [],
            nextTransNo
        });
    } catch (error) {
        console.error("Sales options error:", error);
        res.status(500).json({ error: "Unable to load sale options." });
    }
});

app.post("/api/sales", requireAuth, requirePasswordSet, requireRight(4, "sales_add"), async (req, res) => {
    const transno = text(req.body.transno);
    const salesdate = text(req.body.salesdate);
    const custno = text(req.body.custno);
    const empno = text(req.body.empno);
    if (!transno || !salesdate || !custno || !empno) {
        return res.status(400).json({ error: "Transaction number, date, customer, and salesperson are required." });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(salesdate) ||
        Number.isNaN(Date.parse(`${salesdate}T00:00:00Z`)) ||
        new Date(`${salesdate}T00:00:00Z`).toISOString().slice(0, 10) !== salesdate) {
        return res.status(400).json({ error: "Enter a valid sale date." });
    }

    try {
        const expectedTransno = await nextSalesTransactionNumber();
        if (transno !== expectedTransno) {
            return res.status(409).json({ error: "The transaction number changed. Reopen New Sale and try again." });
        }

        const today = manilaToday();
        const [customer, employee] = await Promise.all([
            admin.from("customer").select("custno")
                .eq("custno", custno).eq("is_deleted", false).maybeSingle(),
            admin.from("employee").select("empno")
                .eq("empno", empno).eq("is_deleted", false)
                .or(`sepdate.is.null,sepdate.gt.${today}`)
                .maybeSingle()
        ]);
        if (customer.error || employee.error) throw customer.error || employee.error;
        if (!customer.data) return res.status(400).json({ error: "Select an active customer." });
        if (!employee.data) return res.status(400).json({ error: "Select an active salesperson." });

        const { data, error } = await admin.from("sales")
            .insert({ transno, salesdate, custno, empno, is_deleted: false })
            .select("transno, salesdate, custno, empno")
            .single();
        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({ error: "That transaction number is already in use. Reopen New Sale and try again." });
            }
            throw error;
        }
        res.status(201).json({ sale: data, message: "Sale created." });
    } catch (error) {
        console.error("Create sale error:", error);
        res.status(500).json({ error: "Unable to create sale." });
    }
});

// Soft delete: the sale becomes Inactive (the database stamps it DELETE).
// A sale with active line items or payments cannot be deleted; the database
// trigger enforces this too, so this check just gives a clearer message.
app.delete("/api/sales/:transno", requireAuth, requirePasswordSet, requireRight(4, "sales_delete"), async (req, res) => {
    try {
        const transno = req.params.transno;
        const [lines, payments] = await Promise.all([
            admin.from("salesdetail").select("prodcode", { count: "exact", head: true })
                .eq("transno", transno).eq("is_deleted", false),
            admin.from("payment").select("orno", { count: "exact", head: true })
                .eq("transno", transno).eq("is_deleted", false)
        ]);
        if (lines.error || payments.error) throw lines.error || payments.error;
        if (lines.count || payments.count) {
            const parts = [];
            if (lines.count) parts.push(`${lines.count} active line item${lines.count === 1 ? "" : "s"}`);
            if (payments.count) parts.push(`${payments.count} active payment${payments.count === 1 ? "" : "s"}`);
            return res.status(409).json({
                error: `Cannot delete this sale while it has ${parts.join(" and ")}. Delete them first.`
            });
        }

        const { data, error } = await admin.from("sales")
            .update({ is_deleted: true })
            .eq("transno", transno)
            .eq("is_deleted", false)
            .select("transno, stamp")
            .maybeSingle();
        if (error) {
            const related = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
            if (related) {
                return res.status(409).json({
                    error: `Cannot delete this sale. ${related[1]} active line item(s) or payment(s) still exist.`
                });
            }
            throw error;
        }
        if (!data) return res.status(404).json({ error: "Active sale not found." });
        res.json({ sale: data, message: "Sale marked inactive." });
    } catch (error) {
        console.error("Delete sale error:", error);
        res.status(500).json({ error: "Unable to delete sale." });
    }
});

// Restore: the sale becomes Active again (the database stamps it RESTORE).
app.post("/api/sales/:transno/restore", requireAuth, requirePasswordSet, requireModule(4), async (req, res) => {
    try {
        if (!await canRestoreSales(req)) {
            return res.status(403).json({ error: "You do not have permission to do this." });
        }
        const { data, error } = await admin.from("sales")
            .update({ is_deleted: false })
            .eq("transno", req.params.transno)
            .eq("is_deleted", true)
            .select("transno, stamp")
            .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: "Inactive sale not found." });
        res.json({ sale: data, message: "Sale restored." });
    } catch (error) {
        console.error("Restore sale error:", error);
        res.status(500).json({ error: "Unable to restore sale." });
    }
});

// =====================================================================
// SALE DETAILS (line items)
// salesdetail has no price column: a line's unit price is always the
// product's latest active pricehist row with effdate on or before the
// sale's salesdate. Line total = quantity x unit price.
// =====================================================================

// Quantity is a whole number of at least 1 (column is DECIMAL(10,2)).
const parseLineQuantity = value => {
    if (typeof value !== "number" && typeof value !== "string") return null;
    const textValue = String(value).trim();
    if (!/^\d+$/.test(textValue)) return null;
    const quantity = Number(textValue);
    return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 99999999 ? quantity : null;
};

// Returns Map(prodcode -> unitprice) using each product's latest active
// price whose effective date is on or before salesdate.
async function unitPricesAsOf(prodcodes, salesdate) {
    const prices = new Map();
    if (!prodcodes.length) return prices;
    const batchSize = 1000; // Supabase returns at most 1000 rows per request
    for (let from = 0; ; from += batchSize) {
        const { data, error } = await admin.from("pricehist")
            .select("prodcode, effdate, unitprice")
            .in("prodcode", prodcodes)
            .eq("is_deleted", false)
            .lte("effdate", salesdate)
            .order("effdate", { ascending: false })
            .order("prodcode")
            .range(from, from + batchSize - 1);
        if (error) throw error;
        for (const row of data || []) {
            if (!prices.has(row.prodcode)) prices.set(row.prodcode, Number(row.unitprice));
        }
        if (!data || data.length < batchSize) break;
    }
    return prices;
}

// Loads the sale header. Responds with 404 and returns null if it doesn't exist.
async function loadSaleForDetails(transno, res) {
    const { data, error } = await admin.from("sales")
        .select("transno, salesdate, custno, is_deleted")
        .eq("transno", transno)
        .maybeSingle();
    if (error) throw error;
    if (!data) {
        res.status(404).json({ error: "Sale not found." });
        return null;
    }
    return data;
}

// Line-item changes are only allowed on active sales.
async function loadActiveSaleForDetails(transno, res) {
    const sale = await loadSaleForDetails(transno, res);
    if (!sale) return null;
    if (sale.is_deleted) {
        res.status(409).json({ error: "This sale is inactive. Restore it before changing its line items." });
        return null;
    }
    return sale;
}

const roundMoney = amount => Math.round(amount * 100) / 100;

// Fetches every row of a Supabase query, 1000 rows at a time (the API limit).
// makeQuery must return a fresh, ordered query each call.
async function fetchAllRows(makeQuery) {
    const batchSize = 1000;
    const rows = [];
    for (let from = 0; ; from += batchSize) {
        const { data, error } = await makeQuery().range(from, from + batchSize - 1);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < batchSize) return rows;
    }
}

// Returns the active line items of the given sales (each needs transno and
// salesdate), each with unitprice and amount = quantity x unit price. The
// unit price is the product's latest active price on or before that sale's
// own date; lines with no such price get unitprice null and amount 0.
async function pricedSaleLines(sales) {
    if (!sales.length) return [];
    const salesDates = new Map(sales.map(sale => [sale.transno, sale.salesdate]));

    // Query in chunks so the transno list never makes the request URL too long
    const transnos = [...salesDates.keys()];
    const lines = [];
    for (let i = 0; i < transnos.length; i += 200) {
        const chunk = transnos.slice(i, i + 200);
        lines.push(...await fetchAllRows(() => admin.from("salesdetail")
            .select("transno, prodcode, quantity")
            .in("transno", chunk)
            .eq("is_deleted", false)
            .order("transno").order("prodcode")));
    }
    if (!lines.length) return [];

    // Price history per product, newest first
    const prodcodes = [...new Set(lines.map(line => line.prodcode))];
    const pricesByProduct = new Map();
    for (let i = 0; i < prodcodes.length; i += 200) {
        const chunk = prodcodes.slice(i, i + 200);
        const prices = await fetchAllRows(() => admin.from("pricehist")
            .select("prodcode, effdate, unitprice")
            .in("prodcode", chunk)
            .eq("is_deleted", false)
            .order("effdate", { ascending: false })
            .order("prodcode"));
        for (const row of prices) {
            if (!pricesByProduct.has(row.prodcode)) pricesByProduct.set(row.prodcode, []);
            pricesByProduct.get(row.prodcode).push(row);
        }
    }

    return lines.map(line => {
        const salesdate = salesDates.get(line.transno);
        const price = (pricesByProduct.get(line.prodcode) || []).find(row => row.effdate <= salesdate);
        const quantity = Number(line.quantity);
        const unitprice = price ? Number(price.unitprice) : null;
        return { ...line, quantity, unitprice, amount: unitprice === null ? 0 : quantity * unitprice };
    });
}

// Returns Map(transno -> sale total): the sum of the sale's active line totals.
async function salesTotals(sales) {
    const totals = new Map();
    for (const line of await pricedSaleLines(sales)) {
        totals.set(line.transno, (totals.get(line.transno) || 0) + line.amount);
    }
    for (const [transno, total] of totals) totals.set(transno, roundMoney(total));
    return totals;
}

// Returns Map(transno -> sum of active payments) for the given transaction numbers.
async function paymentsPaid(transnos) {
    const paid = new Map();
    for (let i = 0; i < transnos.length; i += 200) {
        const chunk = transnos.slice(i, i + 200);
        const rows = await fetchAllRows(() => admin.from("payment")
            .select("transno, orno, amount")
            .in("transno", chunk)
            .eq("is_deleted", false)
            .order("transno").order("orno"));
        for (const row of rows) paid.set(row.transno, (paid.get(row.transno) || 0) + Number(row.amount));
    }
    return paid;
}

// Payment terms: "45D" = due 45 days after the sale date; COD / Prepaid = due
// on the sale date. Any other term has no due date, so it is never overdue.
function paytermDays(payterm) {
    const term = String(payterm || "").trim().toUpperCase();
    const match = term.match(/^(\d{1,4})\s*D(AYS?)?$/);
    if (match) return Number(match[1]);
    if (["COD", "PREPAID", "CASH"].includes(term)) return 0;
    return null;
}

// Whole days from date a to date b (both YYYY-MM-DD).
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
const addDays = (date, days) => new Date(Date.parse(date + "T00:00:00Z") + days * 86400000).toISOString().slice(0, 10);

const PAYMENT_STATUSES = ["unpaid", "partial", "overdue", "paid", "overpaid"];

// Balance = sale Total - sum of active payments. Status, in order of precedence:
//   overpaid  balance < 0 (credit on account)
//   paid      balance = 0
//   overdue   balance > 0 and the due date has passed
//   partial   balance > 0 and something has been paid
//   unpaid    balance > 0 and nothing has been paid
function describePayment({ total, paid, balance, dueDate, today }) {
    if (balance < 0) return { payment_status: "overpaid", payment_note: "Credit on account" };
    if (balance === 0) return { payment_status: "paid", payment_note: "" };
    if (dueDate && today > dueDate) {
        const days = daysBetween(dueDate, today);
        // Long-overdue sales show the due date instead of a large day count
        return {
            payment_status: "overdue",
            payment_note: days > 90 ? `Overdue since ${dueDate}` : `${days} day${days === 1 ? "" : "s"} overdue`
        };
    }
    if (paid > 0) {
        const percent = total > 0 ? Math.floor((paid / total) * 100) : 0;
        return { payment_status: "partial", payment_note: `${percent}% paid` };
    }
    if (!dueDate) return { payment_status: "unpaid", payment_note: "" };
    const days = daysBetween(today, dueDate);
    return {
        payment_status: "unpaid",
        payment_note: days === 0 ? "Due today" : `Due in ${days} day${days === 1 ? "" : "s"}`
    };
}

// Returns Map(transno -> { total, paid, balance, due_date, payment_status, payment_note })
// for the given sales (each needs transno, salesdate and custno).
async function saleBalances(sales) {
    const transnos = sales.map(sale => sale.transno);
    const custnos = [...new Set(sales.map(sale => sale.custno).filter(Boolean))];
    const [totals, paid, customers] = await Promise.all([
        salesTotals(sales),
        paymentsPaid(transnos),
        custnos.length
            ? fetchAllRows(() => admin.from("customer").select("custno, payterm").in("custno", custnos).order("custno"))
            : Promise.resolve([])
    ]);
    const termDays = new Map(customers.map(customer => [customer.custno, paytermDays(customer.payterm)]));
    const today = manilaToday();
    return new Map(sales.map(sale => {
        const total = totals.get(sale.transno) || 0;
        const paidAmount = roundMoney(paid.get(sale.transno) || 0);
        const balance = roundMoney(total - paidAmount);
        const days = termDays.get(sale.custno);
        const dueDate = days == null || !sale.salesdate ? null : addDays(sale.salesdate, days);
        return [sale.transno, {
            total,
            paid: paidAmount,
            balance,
            due_date: dueDate,
            ...describePayment({ total, paid: paidAmount, balance, dueDate, today })
        }];
    }));
}

app.get("/api/sales/:transno/details", requireAuth, requirePasswordSet, requireRight(4, "sales_detail_view"), async (req, res) => {
    const status = String(req.query.status || "active");
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }
    try {
        const sale = await loadSaleForDetails(req.params.transno, res);
        if (!sale) return;

        const [lines, customer] = await Promise.all([
            admin.from("salesdetail")
                .select("transno, prodcode, quantity, is_deleted, stamp")
                .eq("transno", sale.transno)
                .order("prodcode"),
            admin.from("customer").select("custname").eq("custno", sale.custno).maybeSingle()
        ]);
        if (lines.error || customer.error) throw lines.error || customer.error;

        const allLines = lines.data || [];
        const prodcodes = [...new Set(allLines.map(line => line.prodcode))];
        const [products, prices] = await Promise.all([
            prodcodes.length
                ? admin.from("product").select("prodcode, description, unit").in("prodcode", prodcodes)
                : Promise.resolve({ data: [], error: null }),
            unitPricesAsOf(prodcodes, sale.salesdate)
        ]);
        if (products.error) throw products.error;
        const productsByCode = new Map((products.data || []).map(product => [product.prodcode, product]));

        const enriched = allLines.map(line => {
            const product = productsByCode.get(line.prodcode);
            const unitprice = prices.has(line.prodcode) ? prices.get(line.prodcode) : null;
            const quantity = Number(line.quantity);
            return {
                ...line,
                quantity,
                description: product ? product.description : "",
                unit: product ? product.unit : "",
                unitprice,
                line_total: unitprice === null ? null : roundMoney(quantity * unitprice)
            };
        });
        const activeLines = enriched.filter(line => !line.is_deleted);
        const rows = status === "all" ? enriched
            : enriched.filter(line => line.is_deleted === (status === "inactive"));

        res.json({
            sale: {
                transno: sale.transno,
                salesdate: sale.salesdate,
                custno: sale.custno,
                customer_name: customer.data ? customer.data.custname : "",
                is_deleted: sale.is_deleted
            },
            rows,
            counts: {
                active: activeLines.length,
                inactive: enriched.length - activeLines.length,
                all: enriched.length
            },
            total: roundMoney(activeLines.reduce((sum, line) => sum + (line.line_total || 0), 0))
        });
    } catch (error) {
        console.error("Sale details error:", error);
        res.status(500).json({ error: "Unable to load sale details." });
    }
});

// Payment Details: a sale's payments (status filter) with Total, Paid and
// Balance. Inactive payments are listed under Inactive/All but never counted.
app.get("/api/sales/:transno/payments", requireAuth, requirePasswordSet, requireModule(4), async (req, res) => {
    const status = String(req.query.status || "active");
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }
    try {
        const sale = await loadSaleForDetails(req.params.transno, res);
        if (!sale) return;
        const [payments, customer, balances, nextOrno] = await Promise.all([
            fetchAllRows(() => admin.from("payment")
                .select("orno, paydate, amount, is_deleted, stamp")
                .eq("transno", sale.transno)
                .order("paydate", { ascending: false })
                .order("orno", { ascending: false })),
            admin.from("customer").select("custname").eq("custno", sale.custno).maybeSingle(),
            saleBalances([sale]),
            nextOrNumber()
        ]);
        if (customer.error) throw customer.error;

        const all = payments.map(payment => ({ ...payment, amount: Number(payment.amount) }));
        const active = all.filter(payment => !payment.is_deleted);
        res.json({
            sale: {
                transno: sale.transno,
                salesdate: sale.salesdate,
                custno: sale.custno,
                customer_name: customer.data ? customer.data.custname : "",
                is_deleted: sale.is_deleted
            },
            rows: status === "all" ? all : all.filter(payment => payment.is_deleted === (status === "inactive")),
            counts: { active: active.length, inactive: all.length - active.length, all: all.length },
            ...balances.get(sale.transno),
            next_orno: nextOrno
        });
    } catch (error) {
        console.error("Sale payments error:", error);
        res.status(500).json({ error: "Unable to load payments." });
    }
});

// Suggests the next OR number (OR + 6 digits) after the highest one in use.
async function nextOrNumber() {
    const { data, error } = await admin.from("payment")
        .select("orno")
        .like("orno", "OR%")
        .order("orno", { ascending: false })
        .limit(1)
        .maybeSingle();
    if (error) throw error;
    const current = data ? String(data.orno).match(/^OR(\d{6})$/i) : null;
    const next = current ? Number(current[1]) + 1 : 1;
    return next > 999999 ? "" : `OR${String(next).padStart(6, "0")}`;
}

// Record a payment against an active sale. Needs "sales_edit" (there are no
// separate payment rights). The amount must be more than 0 and no more than
// the remaining balance, so a fully paid sale cannot take new payments.
app.post("/api/sales/:transno/payments", requireAuth, requirePasswordSet, requireRight(4, "sales_edit"), async (req, res) => {
    const orno = text(req.body.orno).toUpperCase();
    const paydate = text(req.body.paydate);
    const amount = parseUnitPrice(req.body.amount);
    if (!orno || !paydate || req.body.amount == null || String(req.body.amount).trim() === "") {
        return res.status(400).json({ error: "OR number, payment date, and amount are required." });
    }
    if (!/^OR\d{6}$/.test(orno)) {
        return res.status(400).json({ error: "OR number must be OR followed by 6 digits (e.g. OR000166)." });
    }
    if (!isValidEffectiveDate(paydate)) return res.status(400).json({ error: "Enter a valid payment date." });
    if (paydate > manilaToday()) return res.status(400).json({ error: "The payment date cannot be in the future." });
    if (amount === null) {
        return res.status(400).json({ error: "Amount must be greater than 0 with up to two decimal places." });
    }

    try {
        const sale = await loadSaleForDetails(req.params.transno, res);
        if (!sale) return;
        if (sale.is_deleted) {
            return res.status(409).json({ error: "This sale is inactive. Restore it before recording payments." });
        }
        const { balance } = (await saleBalances([sale])).get(sale.transno);
        if (balance <= 0) return res.status(409).json({ error: "This sale is already fully paid." });
        if (amount > balance) {
            return res.status(400).json({
                error: `Amount cannot exceed the remaining balance of $${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`
            });
        }

        const { error } = await admin.from("payment")
            .insert({ orno, paydate, amount, transno: sale.transno, is_deleted: false });
        if (error) {
            if (error.code === "23505") return res.status(409).json({ error: "That OR number is already in use." });
            throw error;
        }
        const updated = (await saleBalances([sale])).get(sale.transno);
        res.status(201).json({ message: "Payment recorded.", ...updated });
    } catch (error) {
        console.error("Record payment error:", error);
        res.status(500).json({ error: "Unable to record payment." });
    }
});

// Active products with their unit price as of this sale's date, for the
// Add Line Item dropdown and price hint.
app.get("/api/sales/:transno/details/products", requireAuth, requirePasswordSet, requireRight(4, "sales_detail_add"), async (req, res) => {
    try {
        const sale = await loadSaleForDetails(req.params.transno, res);
        if (!sale) return;
        const { data, error } = await admin.from("product")
            .select("prodcode, description, unit")
            .eq("is_deleted", false)
            .order("prodcode");
        if (error) throw error;
        const products = data || [];
        const prices = await unitPricesAsOf(products.map(product => product.prodcode), sale.salesdate);
        res.json({
            salesdate: sale.salesdate,
            products: products.map(product => ({
                ...product,
                unitprice: prices.has(product.prodcode) ? prices.get(product.prodcode) : null
            }))
        });
    } catch (error) {
        console.error("Sale detail products error:", error);
        res.status(500).json({ error: "Unable to load products." });
    }
});

app.post("/api/sales/:transno/details", requireAuth, requirePasswordSet, requireRight(4, "sales_detail_add"), async (req, res) => {
    const prodcode = text(req.body.prodcode).toUpperCase();
    const quantity = parseLineQuantity(req.body.quantity);
    if (!prodcode) return res.status(400).json({ error: "Select a product." });
    if (quantity === null) return res.status(400).json({ error: "Quantity must be a whole number of at least 1." });

    try {
        const sale = await loadActiveSaleForDetails(req.params.transno, res);
        if (!sale) return;

        const [product, existing, prices] = await Promise.all([
            admin.from("product").select("prodcode")
                .eq("prodcode", prodcode).eq("is_deleted", false).maybeSingle(),
            admin.from("salesdetail").select("is_deleted")
                .eq("transno", sale.transno).eq("prodcode", prodcode).maybeSingle(),
            unitPricesAsOf([prodcode], sale.salesdate)
        ]);
        if (product.error || existing.error) throw product.error || existing.error;
        if (!product.data) return res.status(400).json({ error: "Select an active product." });
        if (!prices.has(prodcode)) {
            return res.status(400).json({ error: `This product has no price on or before the sale date (${sale.salesdate}).` });
        }
        if (existing.data && !existing.data.is_deleted) {
            return res.status(409).json({ error: "This product is already on this sale. Edit the existing line." });
        }

        // (transno, prodcode) is the primary key, so a previously deleted line
        // for the same product is reactivated with the new quantity.
        const { error } = existing.data
            ? await admin.from("salesdetail").update({ quantity, is_deleted: false })
                .eq("transno", sale.transno).eq("prodcode", prodcode).eq("is_deleted", true)
            : await admin.from("salesdetail").insert({ transno: sale.transno, prodcode, quantity, is_deleted: false });
        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({ error: "This product is already on this sale. Edit the existing line." });
            }
            throw error;
        }
        res.status(201).json({ message: "Line item added." });
    } catch (error) {
        console.error("Add sale detail error:", error);
        res.status(500).json({ error: "Unable to add line item." });
    }
});

// Only the quantity can change. To use a different product, delete the line and add a new one.
app.put("/api/sales/:transno/details/:prodcode", requireAuth, requirePasswordSet, requireRight(4, "sales_detail_edit"), async (req, res) => {
    const quantity = parseLineQuantity(req.body.quantity);
    if (quantity === null) return res.status(400).json({ error: "Quantity must be a whole number of at least 1." });
    try {
        const sale = await loadActiveSaleForDetails(req.params.transno, res);
        if (!sale) return;
        const { data, error } = await admin.from("salesdetail")
            .update({ quantity })
            .eq("transno", sale.transno)
            .eq("prodcode", req.params.prodcode)
            .eq("is_deleted", false)
            .select("prodcode")
            .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: "Active line item not found." });
        res.json({ message: "Line item updated." });
    } catch (error) {
        console.error("Edit sale detail error:", error);
        res.status(500).json({ error: "Unable to update line item." });
    }
});

app.delete("/api/sales/:transno/details/:prodcode", requireAuth, requirePasswordSet, requireRight(4, "sales_detail_delete"), async (req, res) => {
    try {
        const sale = await loadActiveSaleForDetails(req.params.transno, res);
        if (!sale) return;
        const { data, error } = await admin.from("salesdetail")
            .update({ is_deleted: true })
            .eq("transno", sale.transno)
            .eq("prodcode", req.params.prodcode)
            .eq("is_deleted", false)
            .select("prodcode")
            .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: "Active line item not found." });
        res.json({ message: "Line item marked inactive." });
    } catch (error) {
        console.error("Delete sale detail error:", error);
        res.status(500).json({ error: "Unable to deactivate line item." });
    }
});

app.post("/api/sales/:transno/details/:prodcode/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(4), async (req, res) => {
    try {
        const sale = await loadActiveSaleForDetails(req.params.transno, res);
        if (!sale) return;
        const { data, error } = await admin.from("salesdetail")
            .update({ is_deleted: false })
            .eq("transno", sale.transno)
            .eq("prodcode", req.params.prodcode)
            .eq("is_deleted", true)
            .select("prodcode")
            .maybeSingle();
        if (error) throw error;
        if (!data) return res.status(404).json({ error: "Inactive line item not found." });
        res.json({ message: "Line item restored." });
    } catch (error) {
        console.error("Restore sale detail error:", error);
        res.status(500).json({ error: "Unable to restore line item." });
    }
});

// =====================================================================
// REPORTS (module 5)
// Each report has its own right in rights_catalogue. Admins and
// superadmins with access to the Reports module can open every report.
// Inactive (soft-deleted) records are never included.
// =====================================================================

function requireReport(rightName) {
    const checkRight = requireRight(5, rightName);
    return (req, res, next) => {
        if (["admin", "superadmin"].includes(req.profile.role)) return requireModule(5)(req, res, next);
        return checkRight(req, res, next);
    };
}

const REPORT_EMPLOYEE_COLUMNS = "empno, lastname, firstname, gender, birthdate, hiredate, sepdate";

// Product Master List: active products with their current price, i.e. the
// latest active price whose effective date is on or before today.
app.get("/api/reports/product-master-list", requireAuth, requirePasswordSet, requireReport("reports_product_master_list"), async (req, res) => {
    try {
        const { data, error } = await admin.from("product")
            .select("prodcode, description, unit")
            .eq("is_deleted", false)
            .order("prodcode");
        if (error) throw error;
        const products = data || [];
        const prices = await unitPricesAsOf(products.map(product => product.prodcode), manilaToday());
        res.json({
            rows: products.map(product => ({
                ...product,
                current_price: prices.has(product.prodcode) ? prices.get(product.prodcode) : null
            }))
        });
    } catch (error) {
        console.error("Product master list report error:", error);
        res.status(500).json({ error: "Unable to load the product master list." });
    }
});

// Active Employees: employees with no separation date.
app.get("/api/reports/active-employees", requireAuth, requirePasswordSet, requireReport("reports_active_employees"), async (req, res) => {
    const { data, error } = await admin.from("employee")
        .select(REPORT_EMPLOYEE_COLUMNS)
        .eq("is_deleted", false)
        .is("sepdate", null)
        .order("lastname").order("firstname").order("empno");
    if (error) {
        console.error("Active employees report error:", error);
        return res.status(500).json({ error: "Unable to load active employees." });
    }
    res.json({ rows: data || [] });
});

// All Employees: every employee, including separated ones. Status is
// "separated" once the separation date has arrived, otherwise "active".
app.get("/api/reports/all-employees", requireAuth, requirePasswordSet, requireReport("reports_all_employees"), async (req, res) => {
    const { data, error } = await admin.from("employee")
        .select(REPORT_EMPLOYEE_COLUMNS)
        .eq("is_deleted", false)
        .order("lastname").order("firstname").order("empno");
    if (error) {
        console.error("All employees report error:", error);
        return res.status(500).json({ error: "Unable to load employees." });
    }
    const today = manilaToday();
    res.json({
        rows: (data || []).map(employee => ({
            ...employee,
            status: employee.sepdate && employee.sepdate <= today ? "separated" : "active"
        }))
    });
});

// Employee list for the Employee Job History dropdown.
app.get("/api/reports/employee-jobhistory/employees", requireAuth, requirePasswordSet, requireReport("reports_employee_jobhist"), async (req, res) => {
    const { data, error } = await admin.from("employee")
        .select("empno, lastname, firstname")
        .eq("is_deleted", false)
        .order("lastname").order("firstname").order("empno");
    if (error) {
        console.error("Job history report employees error:", error);
        return res.status(500).json({ error: "Unable to load employees." });
    }
    res.json({ employees: data || [] });
});

// Employee Job History: the selected employee's active entries, newest first.
app.get("/api/reports/employee-jobhistory/:empno", requireAuth, requirePasswordSet, requireReport("reports_employee_jobhist"), async (req, res) => {
    try {
        const { data: employee, error: employeeError } = await admin.from("employee")
            .select("empno, lastname, firstname")
            .eq("empno", req.params.empno)
            .eq("is_deleted", false)
            .maybeSingle();
        if (employeeError) throw employeeError;
        if (!employee) return res.status(404).json({ error: "Employee not found." });

        const { data: history, error } = await admin.from("jobhistory")
            .select("effdate, jobcode, deptcode, salary")
            .eq("empno", employee.empno)
            .eq("is_deleted", false)
            .order("effdate", { ascending: false });
        if (error) throw error;
        const rows = history || [];

        const jobcodes = [...new Set(rows.map(row => row.jobcode).filter(Boolean))];
        const deptcodes = [...new Set(rows.map(row => row.deptcode).filter(Boolean))];
        const [jobs, departments] = await Promise.all([
            jobcodes.length
                ? admin.from("job").select("jobcode, jobdesc").in("jobcode", jobcodes)
                : Promise.resolve({ data: [], error: null }),
            deptcodes.length
                ? admin.from("department").select("deptcode, deptname").in("deptcode", deptcodes)
                : Promise.resolve({ data: [], error: null })
        ]);
        if (jobs.error || departments.error) throw jobs.error || departments.error;
        const jobNames = new Map((jobs.data || []).map(job => [job.jobcode, job.jobdesc]));
        const deptNames = new Map((departments.data || []).map(dept => [dept.deptcode, dept.deptname]));

        res.json({
            employee,
            rows: rows.map(row => ({
                ...row,
                salary: row.salary == null ? null : Number(row.salary),
                jobdesc: jobNames.get(row.jobcode) || "",
                deptname: deptNames.get(row.deptcode) || ""
            }))
        });
    } catch (error) {
        console.error("Employee job history report error:", error);
        res.status(500).json({ error: "Unable to load job history." });
    }
});

// ----- Sales-based reports (Top Customers, Top Products, Top Sales) -----
// Filters: from / to (YYYY-MM-DD, either may be empty) limit by sales date;
// top (1-100, default 10) limits the number of rows. Only active sales and
// active line items count. Rows with a zero amount are left out.

const REPORT_MAX_TOP = 100;

// Returns { from, to, top } or { error } for a 400 response.
function parseReportFilters(query) {
    const from = String(query.from || "").trim();
    const to = String(query.to || "").trim();
    const topText = String(query.top ?? "").trim() || "10";
    if (from && !isValidEffectiveDate(from)) return { error: "Enter a valid From date." };
    if (to && !isValidEffectiveDate(to)) return { error: "Enter a valid To date." };
    if (from && to && from > to) return { error: "The From date must be on or before the To date." };
    if (!/^\d+$/.test(topText) || Number(topText) < 1 || Number(topText) > REPORT_MAX_TOP) {
        return { error: `Top N must be a whole number from 1 to ${REPORT_MAX_TOP}.` };
    }
    return { from, to, top: Number(topText) };
}

// Active sales whose sales date is within the optional range.
function loadReportSales({ from, to }) {
    return fetchAllRows(() => {
        let query = admin.from("sales")
            .select("transno, salesdate, custno, empno")
            .eq("is_deleted", false);
        if (from) query = query.gte("salesdate", from);
        if (to) query = query.lte("salesdate", to);
        return query.order("transno");
    });
}

// Wraps a sales report handler with filter validation and error handling.
function salesReport(name, build) {
    return async (req, res) => {
        const filters = parseReportFilters(req.query);
        if (filters.error) return res.status(400).json({ error: filters.error });
        try {
            const rows = await build(filters);
            res.json({ rows, filters });
        } catch (error) {
            console.error(`${name} report error:`, error);
            res.status(500).json({ error: `Unable to load ${name.toLowerCase()}.` });
        }
    };
}

// Looks up display names: Map(code -> name) for customers / employees.
async function customerNameMap(custnos) {
    if (!custnos.length) return new Map();
    const rows = await fetchAllRows(() => admin.from("customer")
        .select("custno, custname").in("custno", custnos).order("custno"));
    return new Map(rows.map(row => [row.custno, row.custname]));
}

async function employeeNameMap(empnos) {
    if (!empnos.length) return new Map();
    const rows = await fetchAllRows(() => admin.from("employee")
        .select("empno, firstname, lastname").in("empno", empnos).order("empno"));
    return new Map(rows.map(row => [row.empno, `${row.firstname || ""} ${row.lastname || ""}`.trim()]));
}

const addRanks = rows => rows.map((row, index) => ({ rank: index + 1, ...row }));

// Top Customers: total sales per customer, highest first.
app.get("/api/reports/top-customers", requireAuth, requirePasswordSet, requireReport("reports_top_customers"),
    salesReport("Top customers", async filters => {
        const sales = await loadReportSales(filters);
        const totals = await salesTotals(sales);
        const byCustomer = new Map();
        for (const sale of sales) {
            const total = totals.get(sale.transno) || 0;
            byCustomer.set(sale.custno, (byCustomer.get(sale.custno) || 0) + total);
        }
        const ranked = [...byCustomer]
            .map(([custno, total]) => ({ custno, total_sales: roundMoney(total) }))
            .filter(row => row.total_sales > 0)
            .sort((a, b) => b.total_sales - a.total_sales || a.custno.localeCompare(b.custno))
            .slice(0, filters.top);
        const names = await customerNameMap(ranked.map(row => row.custno));
        return addRanks(ranked.map(row => ({ ...row, custname: names.get(row.custno) || "" })));
    }));

// Top Products: quantity sold and sales amount per product, highest amount first.
app.get("/api/reports/top-products", requireAuth, requirePasswordSet, requireReport("reports_top_products"),
    salesReport("Top products", async filters => {
        const lines = await pricedSaleLines(await loadReportSales(filters));
        const byProduct = new Map();
        for (const line of lines) {
            const entry = byProduct.get(line.prodcode) || { prodcode: line.prodcode, qty_sold: 0, sales_amount: 0 };
            entry.qty_sold += line.quantity;
            entry.sales_amount += line.amount;
            byProduct.set(line.prodcode, entry);
        }
        const ranked = [...byProduct.values()]
            .map(row => ({ ...row, sales_amount: roundMoney(row.sales_amount) }))
            .filter(row => row.sales_amount > 0)
            .sort((a, b) => b.sales_amount - a.sales_amount || a.prodcode.localeCompare(b.prodcode))
            .slice(0, filters.top);
        const products = ranked.length
            ? await fetchAllRows(() => admin.from("product").select("prodcode, description")
                .in("prodcode", ranked.map(row => row.prodcode)).order("prodcode"))
            : [];
        const descriptions = new Map(products.map(row => [row.prodcode, row.description]));
        return addRanks(ranked.map(row => ({ ...row, description: descriptions.get(row.prodcode) || "" })));
    }));

// Top Sales: active sales ranked by sale total, highest first.
app.get("/api/reports/top-sales", requireAuth, requirePasswordSet, requireReport("reports_top_sales"),
    salesReport("Top sales", async filters => {
        const sales = await loadReportSales(filters);
        const totals = await salesTotals(sales);
        const ranked = sales
            .map(sale => ({ ...sale, total: totals.get(sale.transno) || 0 }))
            .filter(sale => sale.total > 0)
            .sort((a, b) => b.total - a.total || a.transno.localeCompare(b.transno))
            .slice(0, filters.top);
        const [customers, employees] = await Promise.all([
            customerNameMap([...new Set(ranked.map(sale => sale.custno).filter(Boolean))]),
            employeeNameMap([...new Set(ranked.map(sale => sale.empno).filter(Boolean))])
        ]);
        return addRanks(ranked.map(sale => ({
            ...sale,
            custname: customers.get(sale.custno) || "",
            employee_name: employees.get(sale.empno) || ""
        })));
    }));

// Add a new customer. Validates that all fields are filled and that the customer number is unique. Only users with the "customer_add" right can add customers.
app.post("/api/customer", requireAuth, requirePasswordSet, requireRight(1, "customer_add"), async (req, res) => {
    const row = {
        custno: text(req.body.custno), custname: text(req.body.custname),
        address: text(req.body.address), payterm: text(req.body.payterm)
    };
    if (Object.values(row).some(v => !v)) return res.status(400).json({ error: "All fields are required." });
    if (row.custno.length > 5) {
        return res.status(400).json({ error: "Customer number must be 5 characters or fewer." });
    }

    const { error } = await admin.from("customer").insert({ ...row, is_deleted: false });
    if (error) return res.status(400).json({ error: error.code === "23505" ? "That customer number already exists." : "Unable to add customer." });
    res.status(201).json({ message: "Customer added." });
});

app.put("/api/customer/:custno", requireAuth, requirePasswordSet, requireRight(1, "customer_edit"), async (req, res) => {
    const changes = {
        custname: text(req.body.custname), address: text(req.body.address), payterm: text(req.body.payterm)
    };
    if (Object.values(changes).some(v => !v)) return res.status(400).json({ error: "All fields are required." });

    const { data, error } = await admin.from("customer").update(changes)
        .eq("custno", req.params.custno).select("custno");
    if (error || !data.length) return res.status(400).json({ error: "Unable to update customer." });
    res.json({ message: "Customer updated." });
});
//Customer soft delete: marks the customer as inactive (is_deleted = true) instead of removing the row
app.delete("/api/customer/:custno", requireAuth, requirePasswordSet, requireRight(1, "customer_delete"), async (req, res) => {
    const { data, error } = await admin.from("customer")
        .update({ is_deleted: true })
        .eq("custno", req.params.custno)
        .eq("is_deleted", false)
        .select("custno")
        .maybeSingle();
    if (error) {
        console.error("Customer delete error:", error);
        const relatedCount = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
        if (relatedCount) {
            return res.status(409).json({
                error: `Cannot deactivate customer. ${relatedCount[1]} active related record(s) still exist.`
            });
        }
        return res.status(500).json({ error: "Unable to deactivate customer." });
    }
    if (!data) return res.status(404).json({ error: "Active customer not found." });
    res.json({ message: "Customer marked inactive." });
});

app.post("/api/customer/:custno/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(1), async (req, res) => {
    const { data, error } = await admin.from("customer")
        .update({ is_deleted: false })
        .eq("custno", req.params.custno)
        .eq("is_deleted", true)
        .select("custno")
        .maybeSingle();
    if (error) {
        console.error("Customer restore error:", error);
        return res.status(500).json({ error: "Unable to restore customer." });
    }
    if (!data) return res.status(404).json({ error: "Inactive customer not found." });
    res.json({ message: "Customer restored." });
});

// Employee status includes both soft deletes and reached separation dates.
app.get("/api/employee", requireAuth, requirePasswordSet, requireModule(3), async (req, res) => {
    const search = String(req.query.search || "").replace(/["\\%*]/g, "").trim().slice(0, 100);
    const status = String(req.query.status || "active");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const isAdmin = ["admin", "superadmin"].includes(req.profile.role);
    const dateParts = new Intl.DateTimeFormat("en", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());
    const manilaDate = type => dateParts.find(part => part.type === type).value;
    const today = `${manilaDate("year")}-${manilaDate("month")}-${manilaDate("day")}`;
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }

    const applyStatus = (query, isDeleted) => {
        if (!isAdmin || isDeleted === false) {
            return query.eq("is_deleted", false).or(`sepdate.is.null,sepdate.gt.${today}`);
        }
        if (isDeleted === true) {
            return query.or(`is_deleted.eq.true,sepdate.lte.${today}`);
        }
        return query;
    };
    const applySearch = query => search
        ? query.or(["empno", "firstname", "lastname"].map(column => `${column}.ilike."%${search}%"`).join(","))
        : query;
    const countQuery = isDeleted => {
        const query = admin.from("employee").select("empno", { count: "exact", head: true });
        return applySearch(applyStatus(query, isDeleted));
    };

    let rowsQuery = admin.from("employee")
        .select("empno, lastname, firstname, gender, birthdate, hiredate, sepdate, is_deleted, stamp", { count: "exact" });
    rowsQuery = applyStatus(rowsQuery, status === "active" ? false : status === "inactive" ? true : null);
    rowsQuery = applySearch(rowsQuery);

    const from = (page - 1) * pageSize;
    const [rowsResult, activeCount, inactiveCount, allCount] = await Promise.all([
        rowsQuery.order("empno", { ascending: true }).range(from, from + pageSize - 1),
        countQuery(false),
        isAdmin ? countQuery(true) : Promise.resolve({ count: 0, error: null }),
        countQuery(null)
    ]);
    const queryError = rowsResult.error || activeCount.error || inactiveCount.error || allCount.error;
    if (queryError) {
        console.error("Employee list error:", queryError);
        return res.status(500).json({ error: "Unable to load employees." });
    }
    const rows = (rowsResult.data || []).map(employee => {
        const isSeparated = !employee.is_deleted && employee.sepdate && employee.sepdate <= today;
        return {
            ...employee,
            is_deleted: Boolean(employee.is_deleted || isSeparated),
            is_separated: Boolean(isSeparated)
        };
    });
    res.json({
        rows,
        total: rowsResult.count || 0,
        counts: {
            active: activeCount.count || 0,
            inactive: inactiveCount.count || 0,
            all: allCount.count || 0
        },
        page,
        pageSize
    });
});

const employeeDetailsFrom = body => ({
    lastname: text(body.lastname),
    firstname: text(body.firstname),
    gender: text(body.gender),
    birthdate: text(body.birthdate),
    hiredate: text(body.hiredate),
    sepdate: text(body.sepdate) || null
});

const validateEmployeeDetails = employee => {
    if (!employee.lastname || !employee.firstname || !employee.gender || !employee.birthdate || !employee.hiredate) {
        return "Last name, first name, gender, birth date, and hire date are required.";
    }
    if (employee.lastname.length > 15 || employee.firstname.length > 15) {
        return "First and last names must be 15 characters or fewer.";
    }
    if (!["M", "F"].includes(employee.gender)) {
        return "Gender must be Male or Female.";
    }
    if (!isValidEffectiveDate(employee.birthdate) || !isValidEffectiveDate(employee.hiredate) ||
        (employee.sepdate && !isValidEffectiveDate(employee.sepdate))) {
        return "Enter valid birth, hire, and separation dates.";
    }
    return null;
};

app.post("/api/employee", requireAuth, requirePasswordSet, requireRight(3, "hr_employee_add"), async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const empno = text(body.empno);
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }

    const employee = employeeDetailsFrom(body);
    const validationError = validateEmployeeDetails(employee);
    if (validationError) return res.status(400).json({ error: validationError });

    const { error } = await admin.from("employee").insert({
        empno,
        ...employee,
        is_deleted: false
    });
    if (error) {
        console.error("Employee add error:", error);
        return res.status(error.code === "23505" ? 409 : 500).json({
            error: error.code === "23505" ? "That employee number already exists." : "Unable to add employee."
        });
    }
    res.status(201).json({ message: "Employee added." });
});

app.put("/api/employee/:empno", requireAuth, requirePasswordSet, requireRight(3, "hr_employee_edit"), async (req, res) => {
    const empno = req.params.empno;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const changes = employeeDetailsFrom(body);
    const validationError = validateEmployeeDetails(changes);
    if (validationError) return res.status(400).json({ error: validationError });

    const { data, error } = await admin.from("employee")
        .update(changes)
        .eq("empno", empno)
        .eq("is_deleted", false)
        .select("empno")
        .maybeSingle();
    if (error) {
        console.error("Employee update error:", error);
        return res.status(500).json({ error: "Unable to update employee." });
    }
    if (!data) return res.status(404).json({ error: "Active employee not found." });
    res.json({ message: "Employee updated." });
});

app.delete("/api/employee/:empno", requireAuth, requirePasswordSet, requireRight(3, "hr_employee_delete"), async (req, res) => {
    const empno = req.params.empno;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }

    const { data, error } = await admin.from("employee")
        .update({ is_deleted: true })
        .eq("empno", empno)
        .eq("is_deleted", false)
        .select("empno")
        .maybeSingle();
    if (error) {
        console.error("Employee delete error:", error);
        const relatedCount = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
        if (relatedCount) {
            return res.status(409).json({
                error: `Cannot deactivate employee. ${relatedCount[1]} active job history or sales record(s) still exist.`
            });
        }
        return res.status(500).json({ error: "Unable to deactivate employee." });
    }
    if (!data) return res.status(404).json({ error: "Active employee not found." });
    res.json({ message: "Employee marked inactive." });
});

app.post("/api/employee/:empno/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(3), async (req, res) => {
    const empno = req.params.empno;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }

    const { data, error } = await admin.from("employee")
        .update({ is_deleted: false })
        .eq("empno", empno)
        .eq("is_deleted", true)
        .select("empno")
        .maybeSingle();
    if (error) {
        console.error("Employee restore error:", error);
        return res.status(500).json({ error: "Unable to restore employee." });
    }
    if (!data) return res.status(404).json({ error: "Inactive employee not found." });
    res.json({ message: "Employee restored." });
});

// Job history tracks promotions and transfers for an employee.
app.get("/api/employee/:empno/jobhistory", requireAuth, requirePasswordSet, requireRight(3, "hr_jobhist_view"), async (req, res) => {
    const empno = req.params.empno;
    const status = String(req.query.status || "active");
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }

    const { data: employee, error: employeeError } = await admin.from("employee")
        .select("empno")
        .eq("empno", empno)
        .eq("is_deleted", false)
        .maybeSingle();
    if (employeeError) {
        console.error("Verify employee for job history error:", employeeError);
        return res.status(500).json({ error: "Unable to verify employee." });
    }
    if (!employee) return res.status(404).json({ error: "Active employee not found." });

    const countQuery = isDeleted => {
        let query = admin.from("jobhistory")
            .select("effdate", { count: "exact", head: true })
            .eq("empno", empno);
        if (isDeleted !== null) query = query.eq("is_deleted", isDeleted);
        return query;
    };
    let rowsQuery = admin.from("jobhistory")
        .select("empno, jobcode, effdate, salary, deptcode, is_deleted, stamp")
        .eq("empno", empno)
        .order("effdate", { ascending: false });
    if (status === "active") rowsQuery = rowsQuery.eq("is_deleted", false);
    if (status === "inactive") rowsQuery = rowsQuery.eq("is_deleted", true);

    const [rowsResult, activeResult, inactiveResult, allResult] = await Promise.all([
        rowsQuery,
        countQuery(false),
        countQuery(true),
        countQuery(null)
    ]);
    const queryError = rowsResult.error || activeResult.error || inactiveResult.error || allResult.error;
    if (queryError) {
        console.error("Job history list error:", queryError);
        return res.status(500).json({ error: "Unable to load job history." });
    }
    res.json({
        rows: rowsResult.data || [],
        counts: {
            active: activeResult.count || 0,
            inactive: inactiveResult.count || 0,
            all: allResult.count || 0
        }
    });
});

const jobHistoryDetailsFrom = body => ({
    effdate: body.effdate,
    salary: parseUnitPrice(body.salary),
    jobcode: text(body.jobcode).toUpperCase(),
    deptcode: text(body.deptcode).toUpperCase()
});

async function validateJobHistoryDetails(empno, details, res) {
    if (!isValidEffectiveDate(details.effdate) || details.salary === null || !details.jobcode || !details.deptcode) {
        res.status(400).json({ error: "Enter a valid effective date, positive salary, job, and department." });
        return false;
    }

    const { data: employee, error: employeeError } = await admin.from("employee")
        .select("empno, hiredate")
        .eq("empno", empno)
        .eq("is_deleted", false)
        .maybeSingle();
    if (employeeError) {
        console.error("Verify employee for job history save error:", employeeError);
        res.status(500).json({ error: "Unable to verify employee." });
        return false;
    }
    if (!employee) {
        res.status(404).json({ error: "Active employee not found." });
        return false;
    }
    if (details.effdate < employee.hiredate) {
        res.status(400).json({ error: "Effective date cannot be earlier than the employee's hire date." });
        return false;
    }

    const [jobResult, departmentResult] = await Promise.all([
        admin.from("job").select("jobcode").eq("jobcode", details.jobcode).eq("is_deleted", false).maybeSingle(),
        admin.from("department").select("deptcode").eq("deptcode", details.deptcode).eq("is_deleted", false).maybeSingle()
    ]);
    if (jobResult.error || departmentResult.error) {
        console.error("Verify job history references error:", jobResult.error || departmentResult.error);
        res.status(500).json({ error: "Unable to verify job and department." });
        return false;
    }
    if (!jobResult.data || !departmentResult.data) {
        res.status(400).json({ error: "Select an active job and department." });
        return false;
    }
    return true;
}

app.post("/api/employee/:empno/jobhistory", requireAuth, requirePasswordSet, requireRight(3, "hr_jobhist_add"), async (req, res) => {
    const empno = req.params.empno;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }
    const details = jobHistoryDetailsFrom(req.body || {});
    if (!await validateJobHistoryDetails(empno, details, res)) return;

    const { error } = await admin.from("jobhistory").insert({
        empno,
        ...details,
        is_deleted: false
    });
    if (error) {
        console.error("Job history add error:", error);
        if (error.code === "23505") return res.status(409).json({ error: "A job history record already exists for that effective date." });
        return res.status(400).json({ error: "Unable to add job history." });
    }
    res.status(201).json({ message: "Job history added." });
});

app.put("/api/employee/:empno/jobhistory/:effdate", requireAuth, requirePasswordSet, requireRight(3, "hr_jobhist_add"), async (req, res) => {
    const empno = req.params.empno;
    const oldEffdate = req.params.effdate;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }
    if (!isValidEffectiveDate(oldEffdate)) {
        return res.status(400).json({ error: "Enter a valid effective date." });
    }
    const details = jobHistoryDetailsFrom(req.body || {});
    if (!await validateJobHistoryDetails(empno, details, res)) return;

    const { data, error } = await admin.from("jobhistory")
        .update(details)
        .eq("empno", empno)
        .eq("effdate", oldEffdate)
        .eq("is_deleted", false)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Job history update error:", error);
        if (error.code === "23505") return res.status(409).json({ error: "A job history record already exists for that effective date." });
        return res.status(500).json({ error: "Unable to update job history." });
    }
    if (!data) return res.status(404).json({ error: "Active job history record not found." });
    res.json({ message: "Job history updated." });
});

app.delete("/api/employee/:empno/jobhistory/:effdate", requireAuth, requirePasswordSet, requireRight(3, "hr_jobhist_delete"), async (req, res) => {
    const empno = req.params.empno;
    const effdate = req.params.effdate;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }
    if (!isValidEffectiveDate(effdate)) {
        return res.status(400).json({ error: "Enter a valid effective date." });
    }
    const { data, error } = await admin.from("jobhistory")
        .update({ is_deleted: true })
        .eq("empno", empno)
        .eq("effdate", effdate)
        .eq("is_deleted", false)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Job history delete error:", error);
        return res.status(500).json({ error: "Unable to deactivate job history." });
    }
    if (!data) return res.status(404).json({ error: "Active job history record not found." });
    res.json({ message: "Job history marked inactive." });
});

app.post("/api/employee/:empno/jobhistory/:effdate/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(3), async (req, res) => {
    const empno = req.params.empno;
    const effdate = req.params.effdate;
    if (!/^[0-9]{1,5}$/.test(empno)) {
        return res.status(400).json({ error: "Employee number must contain 1-5 digits." });
    }
    if (!isValidEffectiveDate(effdate)) {
        return res.status(400).json({ error: "Enter a valid effective date." });
    }
    const { data, error } = await admin.from("jobhistory")
        .update({ is_deleted: false })
        .eq("empno", empno)
        .eq("effdate", effdate)
        .eq("is_deleted", true)
        .select("effdate")
        .maybeSingle();
    if (error) {
        console.error("Job history restore error:", error);
        if (error.code === "23505") return res.status(409).json({ error: "A job history record already exists for that effective date." });
        return res.status(500).json({ error: "Unable to restore job history." });
    }
    if (!data) return res.status(404).json({ error: "Inactive job history record not found." });
    res.json({ message: "Job history restored." });
});

// Job list and CRUD. Jobs are soft-deleted because job history rows reference job codes.
app.get("/api/job", requireAuth, requirePasswordSet, requireModule(3), async (req, res) => {
    const search = String(req.query.search || "").replace(/["\\%*]/g, "").trim().slice(0, 100);
    const status = String(req.query.status || "active");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const isAdmin = ["admin", "superadmin"].includes(req.profile.role);
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }

    const applySearch = query => search
        ? query.or(["jobcode", "jobdesc"].map(column => `${column}.ilike."%${search}%"`).join(","))
        : query;
    const countQuery = isDeleted => {
        let query = admin.from("job").select("jobcode", { count: "exact", head: true });
        if (!isAdmin || isDeleted === false) query = query.eq("is_deleted", false);
        else if (isDeleted === true) query = query.eq("is_deleted", true);
        return applySearch(query);
    };

    let rowsQuery = admin.from("job")
        .select("jobcode, jobdesc, is_deleted, stamp", { count: "exact" });
    if (!isAdmin || status === "active") rowsQuery = rowsQuery.eq("is_deleted", false);
    else if (status === "inactive") rowsQuery = rowsQuery.eq("is_deleted", true);
    rowsQuery = applySearch(rowsQuery);

    const from = (page - 1) * pageSize;
    const [rowsResult, activeCount, inactiveCount, allCount] = await Promise.all([
        rowsQuery.order("jobcode").range(from, from + pageSize - 1),
        countQuery(false),
        isAdmin ? countQuery(true) : Promise.resolve({ count: 0, error: null }),
        countQuery(null)
    ]);
    const queryError = rowsResult.error || activeCount.error || inactiveCount.error || allCount.error;
    if (queryError) {
        console.error("Job list error:", queryError);
        return res.status(500).json({ error: "Unable to load jobs." });
    }
    res.json({
        rows: rowsResult.data || [],
        total: rowsResult.count || 0,
        counts: {
            active: activeCount.count || 0,
            inactive: inactiveCount.count || 0,
            all: allCount.count || 0
        },
        page,
        pageSize
    });
});

app.post("/api/job", requireAuth, requirePasswordSet, requireRight(3, "hr_job_add"), async (req, res) => {
    const jobcode = text(req.body.jobcode).toUpperCase();
    const jobdesc = text(req.body.jobdesc);
    if (!jobcode || !jobdesc) {
        return res.status(400).json({ error: "Job code and description are required." });
    }
    if (!/^[A-Z0-9]{1,4}$/.test(jobcode)) {
        return res.status(400).json({ error: "Job code must be 1-4 letters or numbers." });
    }
    if (jobdesc.length > 20) {
        return res.status(400).json({ error: "Job description must be 20 characters or fewer." });
    }

    const { error } = await admin.from("job").insert({ jobcode, jobdesc, is_deleted: false });
    if (error) {
        console.error("Job add error:", error);
        return res.status(error.code === "23505" ? 409 : 400).json({
            error: error.code === "23505" ? "That job code already exists." : "Unable to add job."
        });
    }
    res.status(201).json({ message: "Job added." });
});

app.put("/api/job/:jobcode", requireAuth, requirePasswordSet, requireRight(3, "hr_job_edit"), async (req, res) => {
    const jobdesc = text(req.body.jobdesc);
    if (!jobdesc) {
        return res.status(400).json({ error: "Job description is required." });
    }
    if (jobdesc.length > 20) {
        return res.status(400).json({ error: "Job description must be 20 characters or fewer." });
    }

    const { data, error } = await admin.from("job")
        .update({ jobdesc })
        .eq("jobcode", req.params.jobcode)
        .eq("is_deleted", false)
        .select("jobcode")
        .maybeSingle();
    if (error) {
        console.error("Job update error:", error);
        return res.status(500).json({ error: "Unable to update job." });
    }
    if (!data) return res.status(404).json({ error: "Active job not found." });
    res.json({ message: "Job updated." });
});

app.delete("/api/job/:jobcode", requireAuth, requirePasswordSet, requireRight(3, "hr_job_delete"), async (req, res) => {
    const { data, error } = await admin.from("job")
        .update({ is_deleted: true })
        .eq("jobcode", req.params.jobcode)
        .eq("is_deleted", false)
        .select("jobcode")
        .maybeSingle();
    if (error) {
        console.error("Job delete error:", error);
        const relatedCount = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
        if (relatedCount) {
            return res.status(409).json({
                error: `Cannot deactivate job. ${relatedCount[1]} active job history record(s) still exist.`
            });
        }
        return res.status(500).json({ error: "Unable to deactivate job." });
    }
    if (!data) return res.status(404).json({ error: "Active job not found." });
    res.json({ message: "Job marked inactive." });
});

app.post("/api/job/:jobcode/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(3), async (req, res) => {
    const { data, error } = await admin.from("job")
        .update({ is_deleted: false })
        .eq("jobcode", req.params.jobcode)
        .eq("is_deleted", true)
        .select("jobcode")
        .maybeSingle();
    if (error) {
        console.error("Job restore error:", error);
        return res.status(500).json({ error: "Unable to restore job." });
    }
    if (!data) return res.status(404).json({ error: "Inactive job not found." });
    res.json({ message: "Job restored." });
});

// Department list and CRUD. Departments are soft-deleted because job history
// rows reference department codes.
app.get("/api/department", requireAuth, requirePasswordSet, requireModule(3), async (req, res) => {
    const search = String(req.query.search || "").replace(/["\\%*]/g, "").trim().slice(0, 100);
    const status = String(req.query.status || "active");
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const pageSize = 20;
    const isAdmin = ["admin", "superadmin"].includes(req.profile.role);
    if (!["active", "inactive", "all"].includes(status)) {
        return res.status(400).json({ error: "Status must be active, inactive, or all." });
    }

    const applySearch = query => search
        ? query.or(["deptcode", "deptname"].map(column => `${column}.ilike."%${search}%"`).join(","))
        : query;
    const countQuery = isDeleted => {
        let query = admin.from("department").select("deptcode", { count: "exact", head: true });
        if (!isAdmin || isDeleted === false) query = query.eq("is_deleted", false);
        else if (isDeleted === true) query = query.eq("is_deleted", true);
        return applySearch(query);
    };

    let rowsQuery = admin.from("department")
        .select("deptcode, deptname, is_deleted, stamp", { count: "exact" });
    if (!isAdmin || status === "active") rowsQuery = rowsQuery.eq("is_deleted", false);
    else if (status === "inactive") rowsQuery = rowsQuery.eq("is_deleted", true);
    rowsQuery = applySearch(rowsQuery);

    const from = (page - 1) * pageSize;
    const [rowsResult, activeCount, inactiveCount, allCount] = await Promise.all([
        rowsQuery.order("deptcode").range(from, from + pageSize - 1),
        countQuery(false),
        isAdmin ? countQuery(true) : Promise.resolve({ count: 0, error: null }),
        countQuery(null)
    ]);
    const queryError = rowsResult.error || activeCount.error || inactiveCount.error || allCount.error;
    if (queryError) {
        console.error("Department list error:", queryError);
        return res.status(500).json({ error: "Unable to load departments." });
    }
    res.json({
        rows: rowsResult.data || [],
        total: rowsResult.count || 0,
        counts: {
            active: activeCount.count || 0,
            inactive: inactiveCount.count || 0,
            all: allCount.count || 0
        },
        page,
        pageSize
    });
});

app.post("/api/department", requireAuth, requirePasswordSet, requireRight(3, "hr_department_add"), async (req, res) => {
    const deptcode = text(req.body.deptcode).toUpperCase();
    const deptname = text(req.body.deptname);
    if (!deptcode || !deptname) {
        return res.status(400).json({ error: "Department code and description are required." });
    }
    if (!/^[A-Z0-9]{1,3}$/.test(deptcode)) {
        return res.status(400).json({ error: "Department code must be 1-3 letters or numbers." });
    }
    if (deptname.length > 20) {
        return res.status(400).json({ error: "Department description must be 20 characters or fewer." });
    }

    const { error } = await admin.from("department").insert({ deptcode, deptname, is_deleted: false });
    if (error) {
        console.error("Department add error:", error);
        return res.status(error.code === "23505" ? 409 : 400).json({
            error: error.code === "23505" ? "That department code already exists." : "Unable to add department."
        });
    }
    res.status(201).json({ message: "Department added." });
});

app.put("/api/department/:deptcode", requireAuth, requirePasswordSet, requireRight(3, "hr_department_edit"), async (req, res) => {
    const deptname = text(req.body.deptname);
    if (!deptname) {
        return res.status(400).json({ error: "Department description is required." });
    }
    if (deptname.length > 20) {
        return res.status(400).json({ error: "Department description must be 20 characters or fewer." });
    }

    const { data, error } = await admin.from("department")
        .update({ deptname })
        .eq("deptcode", req.params.deptcode)
        .eq("is_deleted", false)
        .select("deptcode")
        .maybeSingle();
    if (error) {
        console.error("Department update error:", error);
        return res.status(500).json({ error: "Unable to update department." });
    }
    if (!data) return res.status(404).json({ error: "Active department not found." });
    res.json({ message: "Department updated." });
});

app.delete("/api/department/:deptcode", requireAuth, requirePasswordSet, requireRight(3, "hr_department_delete"), async (req, res) => {
    const { data, error } = await admin.from("department")
        .update({ is_deleted: true })
        .eq("deptcode", req.params.deptcode)
        .eq("is_deleted", false)
        .select("deptcode")
        .maybeSingle();
    if (error) {
        console.error("Department delete error:", error);
        const relatedCount = String(error.message || "").match(/(\d+) active related record\(s\) still exist/);
        if (relatedCount) {
            return res.status(409).json({
                error: `Cannot deactivate department. ${relatedCount[1]} active job history record(s) still exist.`
            });
        }
        return res.status(500).json({ error: "Unable to deactivate department." });
    }
    if (!data) return res.status(404).json({ error: "Active department not found." });
    res.json({ message: "Department marked inactive." });
});

app.post("/api/department/:deptcode/restore", requireAuth, requirePasswordSet, requireAdmin, requireModule(3), async (req, res) => {
    const { data, error } = await admin.from("department")
        .update({ is_deleted: false })
        .eq("deptcode", req.params.deptcode)
        .eq("is_deleted", true)
        .select("deptcode")
        .maybeSingle();
    if (error) {
        console.error("Department restore error:", error);
        return res.status(500).json({ error: "Unable to restore department." });
    }
    if (!data) return res.status(404).json({ error: "Inactive department not found." });
    res.json({ message: "Department restored." });
});

// =====================================================================
// DASHBOARD
// Summary numbers for the home page. Each block is only computed (and
// sent) for modules the user can open.
// =====================================================================
// Active employees per department, using each employee's latest job history
// row that has taken effect (effdate on or before today).
async function employeesByDepartment(today) {
    const employees = await fetchAllRows(() => admin.from("employee").select("empno")
        .eq("is_deleted", false).or(`sepdate.is.null,sepdate.gt.${today}`).order("empno"));
    const empnos = employees.map(employee => employee.empno);
    const latest = new Map();
    for (let i = 0; i < empnos.length; i += 200) {
        const rows = await fetchAllRows(() => admin.from("jobhistory").select("empno, effdate, deptcode")
            .in("empno", empnos.slice(i, i + 200)).eq("is_deleted", false).lte("effdate", today)
            .order("empno").order("effdate", { ascending: false }));
        rows.forEach(row => { if (!latest.has(row.empno)) latest.set(row.empno, row.deptcode); });
    }
    const counts = new Map();
    empnos.forEach(empno => {
        const dept = latest.get(empno) || "";
        counts.set(dept, (counts.get(dept) || 0) + 1);
    });
    const deptcodes = [...counts.keys()].filter(Boolean);
    const { data } = deptcodes.length
        ? await admin.from("department").select("deptcode, deptname").in("deptcode", deptcodes)
        : { data: [] };
    const nameByCode = new Map((data || []).map(dept => [dept.deptcode, dept.deptname]));
    return [...counts.entries()]
        .map(([deptcode, count]) => ({
            deptcode,
            deptname: deptcode ? (nameByCode.get(deptcode) || deptcode) : "No department",
            count
        }))
        .sort((a, b) => b.count - a.count || a.deptname.localeCompare(b.deptname));
}

async function countRows(makeQuery) {
    const { count, error } = await makeQuery();
    if (error) throw error;
    return count || 0;
}

app.get("/api/dashboard/summary", requireAuth, requirePasswordSet, async (req, res) => {
    const modules = allowedModules(req.user);
    const today = manilaToday();
    const head = { count: "exact", head: true };
    const result = {};
    try {
        const jobs = [];
        if (modules.includes(1)) {
            jobs.push(Promise.all([
                countRows(() => admin.from("customer").select("custno", head).eq("is_deleted", false)),
                countRows(() => admin.from("customer").select("custno", head).eq("is_deleted", true))
            ]).then(([active, inactive]) => { result.customers = { active, inactive }; }));
        }
        if (modules.includes(2)) {
            jobs.push(Promise.all([
                countRows(() => admin.from("product").select("prodcode", head).eq("is_deleted", false)),
                countRows(() => admin.from("product").select("prodcode", head).eq("is_deleted", true))
            ]).then(([active, inactive]) => { result.products = { active, inactive }; }));
        }
        if (modules.includes(3)) {
            jobs.push(Promise.all([
                countRows(() => admin.from("employee").select("empno", head)
                    .eq("is_deleted", false).or(`sepdate.is.null,sepdate.gt.${today}`)),
                countRows(() => admin.from("department").select("deptcode", head).eq("is_deleted", false))
            ]).then(([employees, departments]) => { result.hr = { employees, departments }; }));
            jobs.push(employeesByDepartment(today).then(rows => { result.hr_departments = rows; }));
        }
        if (modules.includes(4)) {
            jobs.push((async () => {
                const sales = await fetchAllRows(() => admin.from("sales")
                    .select("transno, salesdate, custno").eq("is_deleted", false).order("transno"));
                const [balances, lines] = await Promise.all([saleBalances(sales), pricedSaleLines(sales)]);
                const monthStart = today.slice(0, 8) + "01";
                const summary = { count: sales.length, revenue: 0, month_revenue: 0, month_count: 0,
                    outstanding: 0, open: 0, overdue: 0 };
                const byMonth = new Map();
                const byStatus = Object.fromEntries(PAYMENT_STATUSES.map(status => [status, 0]));
                sales.forEach(sale => {
                    const info = balances.get(sale.transno);
                    if (!info) return;
                    summary.revenue += info.total;
                    byStatus[info.payment_status] = (byStatus[info.payment_status] || 0) + 1;
                    if (sale.salesdate) {
                        const month = String(sale.salesdate).slice(0, 7);
                        const entry = byMonth.get(month) || { month, revenue: 0, count: 0 };
                        entry.revenue += info.total;
                        entry.count += 1;
                        byMonth.set(month, entry);
                    }
                    if (sale.salesdate && String(sale.salesdate).slice(0, 10) >= monthStart) {
                        summary.month_revenue += info.total;
                        summary.month_count += 1;
                    }
                    if (info.balance > 0) {
                        summary.outstanding += info.balance;
                        summary.open += 1;
                    }
                    if (info.payment_status === "overdue") summary.overdue += 1;
                });
                summary.revenue = roundMoney(summary.revenue);
                summary.month_revenue = roundMoney(summary.month_revenue);
                summary.outstanding = roundMoney(summary.outstanding);
                summary.by_month = [...byMonth.values()]
                    .sort((a, b) => a.month.localeCompare(b.month))
                    .map(entry => ({ ...entry, revenue: roundMoney(entry.revenue) }));
                summary.by_status = byStatus;

                // Top 5 products by revenue across active sales
                const byProduct = new Map();
                lines.forEach(line => {
                    const entry = byProduct.get(line.prodcode) || { prodcode: line.prodcode, revenue: 0, quantity: 0 };
                    entry.revenue += line.amount;
                    entry.quantity += line.quantity;
                    byProduct.set(line.prodcode, entry);
                });
                const top = [...byProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
                const names = top.length
                    ? (await admin.from("product").select("prodcode, description").in("prodcode", top.map(p => p.prodcode))).data || []
                    : [];
                const nameByCode = new Map(names.map(product => [product.prodcode, product.description]));
                summary.top_products = top.map(product => ({
                    ...product,
                    description: nameByCode.get(product.prodcode) || product.prodcode,
                    revenue: roundMoney(product.revenue)
                }));
                result.sales = summary;
            })());
        }
        await Promise.all(jobs);
        res.json(result);
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({ error: "Unable to load the dashboard." });
    }
});

// Export the app so other code (e.g. a serverless host or tests) can use it
module.exports = app;

// When run directly (npm start), start a normal server on port 3000
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
}