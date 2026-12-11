document.addEventListener("DOMContentLoaded", function () {
    // Base path for every API call
    const API = "/api";

    // references: main views and auth modal
    const landingView = document.getElementById("landingView");
    const dashboardView = document.getElementById("dashboardView");
    const authModalOverlay = document.getElementById("authModalOverlay");
    const closeModalBtn = document.getElementById("closeModalBtn");

    // references: the three screens inside the auth modal 
    const signInScreen = document.getElementById("signInScreen");
    const registerScreen = document.getElementById("registerScreen");
    const resetScreen = document.getElementById("resetScreen");
    const resetMessage = document.getElementById("resetMessage");

    // references: dashboard / user management 
    const userManagementNav = document.getElementById("userManagementNav");
    const administrationLabel = document.getElementById("administrationLabel");
    const dashboardHome = document.getElementById("dashboardHome");
    const userManagementView = document.getElementById("userManagementView");
    const usersTableBody = document.getElementById("usersTableBody");
    const userManagementFeedback = document.getElementById("userManagementFeedback");
    const addUserModal = document.getElementById("addUserModal");
    const editUserModal = document.getElementById("editUserModal");
    const customerEl = id => document.getElementById(id);

    // Dashboard state 
    let currentUserRole = "user";   // "user" | "admin" | "superadmin"
    let currentUserRights = new Set();
    let currentUserModules = new Set();
    let moduleAccessRequest = 0;
    let usersLoaded = false;        // true once the users table has been fetched (avoids refetching)
    let usersById = new Map();      // lookup of users by id, used by the Edit/Rights buttons

    
    // landing page
    const coverCards = document.querySelectorAll(".coverflow-card");
    const prevSlideBtn = document.getElementById("prevSlideBtn");
    const nextSlideBtn = document.getElementById("nextSlideBtn");
    const dots = document.querySelectorAll("#carouselDots .dot");
    let activeCardIndex = 0;
    const totalCards = coverCards.length;

    // Positions each card relative to the active one:
    // previous (-1), active (0), next (1); everything else is hidden.
    // The offset math wraps around so the carousel loops endlessly.
    function updateCoverflow() {
        coverCards.forEach((card, index) => {
            let offset = index - activeCardIndex;
            if (offset < -1 && offset < totalCards / -2) offset += totalCards;
            if (offset > 1 && offset > totalCards / 2) offset -= totalCards;

            card.className = "coverflow-card " + card.classList[1];
            if (offset === -1) card.classList.add("pos--1");
            else if (offset === 0) card.classList.add("pos-0");
            else if (offset === 1) card.classList.add("pos-1");
            else card.classList.add("pos-hidden");
        });
        
        dots.forEach((dot, index) => dot.classList.toggle("active", index === activeCardIndex));
    }

    if (coverCards.length > 0) {
        updateCoverflow();
        // Click a card -> make it active
        coverCards.forEach((card, i) => card.addEventListener("click", () => { activeCardIndex = i; updateCoverflow(); }));
        // Next / previous buttons (wrap around)
        if (nextSlideBtn) nextSlideBtn.addEventListener("click", () => { activeCardIndex = (activeCardIndex + 1) % totalCards; updateCoverflow(); });
        if (prevSlideBtn) prevSlideBtn.addEventListener("click", () => { activeCardIndex = (activeCardIndex - 1 + totalCards) % totalCards; updateCoverflow(); });
        // Click a dot -> jump to that card
        dots.forEach((dot, i) => dot.addEventListener("click", () => { activeCardIndex = i; updateCoverflow(); }));
        // Auto-advance every 4.5 seconds
        setInterval(() => { activeCardIndex = (activeCardIndex + 1) % totalCards; updateCoverflow(); }, 4500);
    }

   
    // AUTH STATE + FORM FIELD DEFINITIONS
  
    let firstLoginMode = false;      // true when a user must set a new password right after logging in
    let resetFlow = "request";       // reset-password step: "request" -> "verify" -> "recovery" -> "complete" (or "first-login")
    let recoveryAccessToken = "";    // temporary token returned after the emailed code is verified
    let resetChallengeToken = "";
    let resetCodeCountdownInterval = null;
    let resetCodeDeadline = 0;

    // Pairs of (input id, error element id), used for bulk validation/clearing
    const signInFields = [{ input: "signInEmail", error: "signInEmailError" }, { input: "signInPassword", error: "signInPasswordError" }];
    const registerFields = [{ input: "registerEmail", error: "registerEmailError" }, { input: "registerPassword", error: "registerPasswordError" }, { input: "confirmPassword", error: "confirmPasswordError" }];
    const resetFields = [{ input: "resetEmail", error: "resetEmailError" }, { input: "resetCode", error: "resetCodeError" }, { input: "newPassword", error: "newPasswordError" }, { input: "confirmNewPassword", error: "confirmNewPasswordError" }];

   
    // SESSION + HTTP HELPERS
  
    // Store tokens (and user id) in sessionStorage - cleared when the tab closes
    function saveSession(result) {
        sessionStorage.setItem("access_token", result.access_token);
        sessionStorage.setItem("refresh_token", result.refresh_token);
        if (result.user && result.user.id) sessionStorage.setItem("user_id", result.user.id);
    }

    // Remove all stored auth data (used on logout / invalid session)
    function clearSession() {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("refresh_token");
        sessionStorage.removeItem("user_id");
    }

    // Small wrapper for POST requests with a JSON body and optional Bearer token.
    async function post(path, body, token) {
        const res = await fetch(API + path, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: "Bearer " + token } : {})
            },
            body: JSON.stringify(body || {})
        });
        let data = {};
        try { data = await res.json(); } catch (_) {}
        return { ok: res.ok, status: res.status, data };
    }

    // Fetch the currently logged-in user from /me.
    // If the access token has expired (401), try the refresh token once,
    // save the new tokens, and retry. Returns the user object or null.
    async function fetchMe() {
        let token = sessionStorage.getItem("access_token");
        if (!token) return null;

        let res = await fetch(API + "/me", {
            headers: { Authorization: "Bearer " + token },
            cache: "no-store"
        });

        if (res.status === 401) {
            const refresh = sessionStorage.getItem("refresh_token");
            if (!refresh) return null;
            const r = await post("/refresh", { refresh_token: refresh });
            if (!r.ok) return null;
            saveSession(r.data);
            token = r.data.access_token;
            res = await fetch(API + "/me", {
                headers: { Authorization: "Bearer " + token },
                cache: "no-store"
            });
        }

        if (!res.ok) return null;
        const data = await res.json();
        return data.user;
    }

    // Friendly name to show in the UI: username, else the part of the email before "@"
    function displayName(user) {
        return user.username || (user.email ? user.email.split("@")[0] : "User");
    }


    // AUTH MODAL: open / close / switch screens
  
    // Open the modal on a given screen and lock page scrolling
    function openModal(screen) {
        authModalOverlay.classList.remove("hidden");
        showScreen(screen);
        document.body.style.overflow = "hidden";
    }

    // Close the modal, restore scrolling, and clear any validation state
    function closeModal() {
        authModalOverlay.classList.add("hidden");
        document.body.style.overflow = "";
        clearErrors([...signInFields, ...registerFields, ...resetFields]);
        clearResetCodeChallenge();
        recoveryAccessToken = "";
        if (!firstLoginMode) resetFlow = "request";
    }

    function clearResetCodeChallenge() {
        if (resetCodeCountdownInterval !== null) {
            clearInterval(resetCodeCountdownInterval);
            resetCodeCountdownInterval = null;
        }
        resetChallengeToken = "";
        resetCodeDeadline = 0;
        const countdown = document.getElementById("resetCodeCountdown");
        countdown.textContent = "";
        countdown.classList.remove("expired");
    }

    function expirePasswordResetCode() {
        clearResetCodeChallenge();
        document.getElementById("resetCode").value = "";
        document.getElementById("resetCode").disabled = true;
        document.getElementById("resetSubmitButton").disabled = true;
        const countdown = document.getElementById("resetCodeCountdown");
        countdown.textContent = "Code expired. Request a new code.";
        countdown.classList.add("expired");
        resetMessage.textContent = "Your code has expired. Request a new code.";
        resetMessage.className = "form-message error";
    }

    function startResetCodeCountdown(data) {
        clearResetCodeChallenge();
        const issuedAt = Number(data && data.issued_at);
        const expiresAt = Number(data && data.expires_at);
        const duration = expiresAt - issuedAt;
        const codeInput = document.getElementById("resetCode");
        const submitButton = document.getElementById("resetSubmitButton");
        const countdown = document.getElementById("resetCodeCountdown");

        if (!data || typeof data.reset_challenge !== "string" || !data.reset_challenge ||
            !Number.isSafeInteger(issuedAt) ||
            !Number.isSafeInteger(expiresAt) ||
            duration <= 0) {
            resetMessage.textContent = "Unable to start the code expiration timer. Request a new code.";
            resetMessage.className = "form-message error";
            codeInput.disabled = true;
            submitButton.disabled = true;
            return false;
        }

        resetChallengeToken = data.reset_challenge;
        resetCodeDeadline = performance.now() + duration;
        codeInput.value = "";
        codeInput.disabled = false;
        submitButton.disabled = false;
        countdown.classList.remove("expired");

        const updateCountdown = () => {
            const remaining = Math.max(0, resetCodeDeadline - performance.now());
            const totalSeconds = Math.ceil(remaining / 1000);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = String(totalSeconds % 60).padStart(2, "0");
            countdown.textContent = `Code expires in ${minutes}:${seconds}`;

            if (remaining > 0) return;
            expirePasswordResetCode();
        };

        updateCountdown();
        resetCodeCountdownInterval = setInterval(updateCountdown, 1000);
        return true;
    }

    // Show only one of: sign in / register / reset password
    function showScreen(screen) {
        [signInScreen, registerScreen, resetScreen].forEach(s => s.classList.add("hidden"));
        screen.classList.remove("hidden");
        if (screen === resetScreen) {
            firstLoginMode = false;
            document.getElementById("resetForm").reset();
        }
    }

    // Reuses the reset-password screen to force a new password on first login
    // (e.g. when an admin created the account with a temporary password).
    function showFirstLoginPassword() {
        clearResetCodeChallenge();
        openModal(resetScreen);
        firstLoginMode = true;
        resetFlow = "first-login";
        recoveryAccessToken = "";
        document.getElementById("resetForm").reset();
        resetMessage.textContent = "";
        resetMessage.className = "form-message";
        document.getElementById("resetHeading").textContent = "Set your password";
        document.getElementById("resetSubtitle").textContent = "You must create a new password before continuing.";
        // Hide email/code fields; show only the new-password fields
        document.getElementById("resetEmailGroup").classList.add("hidden");
        document.getElementById("resetCodeGroup").classList.add("hidden");
        document.getElementById("newPasswordGroup").classList.remove("hidden");
        document.getElementById("confirmNewPasswordGroup").classList.remove("hidden");
        document.getElementById("resetSubmitButton").classList.remove("hidden");
        document.getElementById("resetSubmitButton").textContent = "Save Password";
    }

    // Reset step 1: ask for the email so a verification code can be sent
    function showResetRequest() {
        clearResetCodeChallenge();
        firstLoginMode = false;
        resetFlow = "request";
        recoveryAccessToken = "";
        document.getElementById("resetEmail").readOnly = false;
        document.getElementById("resetEmailGroup").classList.remove("hidden");
        document.getElementById("resetCodeGroup").classList.add("hidden");
        document.getElementById("resetCode").disabled = false;
        document.getElementById("resetSubmitButton").disabled = false;
        document.getElementById("newPasswordGroup").classList.add("hidden");
        document.getElementById("confirmNewPasswordGroup").classList.add("hidden");
        document.getElementById("resetSubmitButton").classList.remove("hidden");
        document.getElementById("resetHeading").textContent = "Reset password";
        document.getElementById("resetSubtitle").textContent = "Enter your email address and we'll send you a six-digit verification code.";
        document.getElementById("resetSubmitButton").textContent = "Send Code";
        resetMessage.textContent = "";
        resetMessage.className = "form-message";
        openModal(resetScreen);
    }

    // Reset step 2: show the code input (email is locked/read-only)
    function showResetCode() {
        resetFlow = "verify";
        document.getElementById("resetHeading").textContent = "Reset your password";
        document.getElementById("resetSubtitle").textContent = "Enter the six-digit code sent to your email.";
        document.getElementById("resetEmail").readOnly = true;
        document.getElementById("resetEmailGroup").classList.remove("hidden");
        document.getElementById("resetCodeGroup").classList.remove("hidden");
        document.getElementById("resetCode").disabled = false;
        document.getElementById("resetSubmitButton").disabled = false;
        document.getElementById("newPasswordGroup").classList.add("hidden");
        document.getElementById("confirmNewPasswordGroup").classList.add("hidden");
        document.getElementById("resetSubmitButton").classList.remove("hidden");
        document.getElementById("resetSubmitButton").textContent = "Verify Code";
    }

    // Reset step 3: code accepted -> let the user pick a new password
    function showVerifiedResetPassword() {
        clearResetCodeChallenge();
        resetFlow = "recovery";
        document.getElementById("resetHeading").textContent = "Choose a new password";
        document.getElementById("resetSubtitle").textContent = "Enter and confirm your new password to finish resetting your account.";
        document.getElementById("resetEmail").readOnly = true;
        document.getElementById("resetEmailGroup").classList.remove("hidden");
        document.getElementById("resetCodeGroup").classList.add("hidden");
        document.getElementById("newPasswordGroup").classList.remove("hidden");
        document.getElementById("confirmNewPasswordGroup").classList.remove("hidden");
        document.getElementById("resetSubmitButton").classList.remove("hidden");
        document.getElementById("resetSubmitButton").disabled = false;
        document.getElementById("resetSubmitButton").textContent = "Reset Password";
        resetMessage.textContent = "";
        resetMessage.className = "form-message";
    }

 
    // MODULE ACCESS (which sidebar modules a user may see)

    // All roles only see modules listed in their profile (/me -> modules).
    // Elements carry a data-module-access attribute holding the module id.
async function applyModuleAccess(userDetails) {
    const requestId = ++moduleAccessRequest;
    document.querySelectorAll("[data-module-access]").forEach(el => el.classList.add("hidden"));
    const me = userDetails || await fetchMe();
    if (requestId !== moduleAccessRequest) return currentUserModules.has(1);
    const modules = (me && me.modules) || [];
    const permissions = (me && Array.isArray(me.permissions)) ? me.permissions : [];
    const allowed = new Set(modules.map(Number));
    currentUserRights = new Set(permissions);
    currentUserModules = allowed;
    document.querySelectorAll("[data-module-access]").forEach(el => {
        el.classList.toggle("hidden", !allowed.has(Number(el.dataset.moduleAccess)));
    });
    updateCustomerActionVisibility();
    updateProductActionVisibility();
    invalidatePageData("hr");
    if (!document.getElementById("hrView").classList.contains("hidden")) {
        loadHr(hrPage);
    }
    refreshDashboardHome();
    return allowed.has(1);
}

function canUseCustomerRight(right) {
    return currentUserModules.has(1) && currentUserRights.has(right);
}

function canRestoreCustomers() {
    return currentUserModules.has(1) &&
        ["admin", "superadmin"].includes(currentUserRole);
}

function updateCustomerActionVisibility() {
    customerEl("addCustomerBtn").classList.toggle("hidden", !canUseCustomerRight("customer_add"));
    customerEl("addFirstCustomerBtn").classList.toggle("hidden", !canUseCustomerRight("customer_add"));
    const actions = customerEl("customersTableBody").querySelectorAll(".customer-edit-action");
    actions.forEach(action => {
        action.querySelectorAll("[data-customer-action]").forEach(button => {
            const actionType = button.dataset.customerAction;
            const allowed = actionType === "edit"
                ? canUseCustomerRight("customer_edit")
                : actionType === "delete"
                    ? canUseCustomerRight("customer_delete")
                    : canRestoreCustomers();
            button.classList.toggle("hidden", !allowed);
        });
        action.classList.toggle("hidden", !action.querySelector("[data-customer-action]:not(.hidden)"));
    });
    customerEl("customerActionHeader").classList.toggle(
        "hidden",
        !Array.from(actions).some(action => !action.classList.contains("hidden"))
    );
}

function updateProductActionVisibility() {
    const hasProductAccess = currentUserModules.has(2);
    const canAdd = hasProductAccess && currentUserRights.has("product_add");
    const canEdit = hasProductAccess && currentUserRights.has("product_edit");
    const canDelete = hasProductAccess && currentUserRights.has("product_delete");
    const canRestore = hasProductAccess &&
        ["admin", "superadmin"].includes(currentUserRole);
    const canManagePrices = hasProductAccess && (canRestore ||
        currentUserRights.has("product_price_add") ||
        currentUserRights.has("product_price_edit") ||
        currentUserRights.has("product_price_delete"));
    document.getElementById("productAddBtn").classList.toggle("hidden", !canAdd);
    document.getElementById("productsAddFirstBtn").classList.toggle("hidden", !canAdd);
    const actions = document.getElementById("productsTableBody").querySelectorAll(".product-edit-action");
    actions.forEach(action => {
        action.querySelectorAll("[data-product-action]").forEach(button => {
            const actionType = button.dataset.productAction;
            const allowed = actionType === "edit" ? canEdit
                : actionType === "delete" ? canDelete
                    : actionType === "prices" ? canManagePrices
                        : canRestore;
            button.classList.toggle("hidden", !allowed);
        });
        action.classList.toggle("hidden", !action.querySelector("[data-product-action]:not(.hidden)"));
    });
    document.getElementById("productActionHeader").classList.toggle(
        "hidden",
        !Array.from(actions).some(action => !action.classList.contains("hidden"))
    );
}

    // DASHBOARD NAVIGATION
  
    // Switch from the landing page to the dashboard after a successful login:
    // sets the user's name/role badge, shows or hides admin-only items,
    // applies module access, and swaps the visible view.
    async function navigateToDashboard(name, role, userDetails) {
        const userName = name || "User";
        // Normalise the role; anything unknown becomes plain "user"
        currentUserRole = ["admin", "superadmin"].includes(String(role || "").toLowerCase())
            ? String(role).toLowerCase()
            : "user";
        currentUserRights = new Set();
        currentUserModules = new Set();
        moduleAccessRequest += 1;
            resetDashboardState();
        document.getElementById("dashUserName").textContent = userName;
        const roleBadge = document.getElementById("dashUserRole");
        roleBadge.textContent = currentUserRole === "superadmin"
            ? "Superadmin"
            : currentUserRole.charAt(0).toUpperCase() + currentUserRole.slice(1);
        roleBadge.className = "user-role-label " + currentUserRole;
        // Only admins/superadmins get the "User Management" nav item and its label
        const canManageUsers = ["admin", "superadmin"].includes(currentUserRole);
        userManagementNav.classList.toggle("hidden", !canManageUsers);
        administrationLabel.classList.toggle("hidden", !canManageUsers);
        // Hide nav buttons for pages this role may not view (module-gated ones are handled below)
         document.querySelectorAll("[data-dashboard-page]:not([data-module-access])").forEach(b => b.classList.toggle("hidden", !canViewPage(b.dataset.dashboardPage)));
        await applyModuleAccess(userDetails);
        document.getElementById("bannerUserName").textContent = userName.split(" ")[0]; // first name in welcome banner
        closeModal();
        landingView.classList.add("hidden");
        dashboardView.classList.remove("hidden");
        window.scrollTo(0, 0);
    }

    // Page registry: title shown in the header and which roles may open it.
    // roles: null = everyone; otherwise only the listed roles.
 const PAGES = {
    dashboard: { title: "Dashboard",       roles: null },
    customers: { title: "Customers",       roles: null, module: 1 },
    products:  { title: "Products",        roles: null, module: 2 },
    hr:        { title: "Human Resources", roles: null, module: 3 },
    sales:     { title: "Sales",           roles: null, module: 4 },
    reports:   { title: "Reports",         roles: null, module: 5 },
    users:     { title: "User Management", roles: ["admin", "superadmin"] },
    audit:     { title: "Audit Log",       roles: ["superadmin"] }
    };

    // True if the current role and module permissions allow opening the page
    function canViewPage(page) {
        const p = PAGES[page];
        return Boolean(p) &&
            (!p.roles || p.roles.includes(currentUserRole)) &&
            (p.module === undefined || currentUserModules.has(p.module));
    }

    const PAGE_DATA_CACHE_TTL = 30000;
    const pageDataCache = new Map();

    function pageDataCacheKey(page, pageNumber) {
        const searchId = page === "customers" ? "customerSearch"
            : page === "products" ? "productSearch"
                : "hrSearch";
        const statusId = page === "customers" ? "customerStatus"
            : page === "products" ? "productStatus"
                : "hrStatus";
        const search = document.getElementById(searchId).value.trim();
        const status = document.getElementById(statusId).value;
        const tab = page === "hr" ? hrTab : "";
        return JSON.stringify([page, tab, search, status, pageNumber]);
    }

    function hasFreshPageData(page, pageNumber) {
        const loadedAt = pageDataCache.get(pageDataCacheKey(page, pageNumber));
        return loadedAt !== undefined && Date.now() - loadedAt < PAGE_DATA_CACHE_TTL;
    }

    function rememberPageData(key) {
        pageDataCache.set(key, Date.now());
    }

    function invalidatePageData(page) {
        const prefix = `["${page}",`;
        for (const key of pageDataCache.keys()) {
            if (key.startsWith(prefix)) pageDataCache.delete(key);
        }
    }

    // Use the permissions loaded at login; do not delay navigation with a refresh request.
    function showDashboardPage(page) {
        if (!canViewPage(page)) page = "dashboard"; // fall back if not permitted
        if (page !== "customers" && page !== "products" && page !== "hr") hideConnectionError();
        document.querySelectorAll("[data-page-view]").forEach(el =>
            el.classList.toggle("hidden", el.dataset.pageView !== page));
        document.querySelector(".dash-page-title").textContent = PAGES[page].title;
        document.querySelectorAll("[data-dashboard-page]").forEach(b =>
            b.classList.toggle("active", b.dataset.dashboardPage === page));
        if (page === "dashboard") loadDashboardSummary();
        if (page === "users" && !usersLoaded) loadUsers();
        if (page === "products") {
            if (!hasFreshPageData("products", 1)) loadProducts(1);
        } else if (page === "hr") {
            if (!hasFreshPageData("hr", 1)) loadHr(1);
        } else if (page === "sales") {
            if (!tablePagesLoaded.sales) loadSales(1);
        } else if (page === "audit") {
            loadAuditLog(auditPage);
        } else if (page === "reports") {
            openReports();
        } else if (page !== "customers" && TABLE_PAGES[page] && !tablePagesLoaded[page]) {
            // Customers is rendered by loadCustomers below (with actions and balance)
            loadTablePage(page);
        }

        if (page === "customers" && !hasFreshPageData("customers", 1)) loadCustomers(1);
    }

    let customerPage = 1, customerTimer, customerRequest = 0, editingCustno = null;
    let customerLastRequestedAt = 0;
    let salesPage = 1, salesTimer, salesRequest = 0;
    let saleOptions = null;
    let productPage = 1, productTimer, productRequest = 0, editingProdcode = null;
const customerHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: "Bearer " + sessionStorage.getItem("access_token")
});

let connectionRetryAction = null;

function hideConnectionError() {
    document.getElementById("connectionErrorToast").classList.add("hidden");
    connectionRetryAction = null;
}

function showConnectionError(moduleName, retryAction) {
    if (navigator.onLine !== false) {
        hideConnectionError();
        return;
    }
    document.getElementById("connectionErrorTitle").textContent = `Couldn't load ${moduleName}`;
    connectionRetryAction = retryAction;
    document.getElementById("connectionErrorToast").classList.remove("hidden");
}

document.getElementById("connectionRetryBtn").addEventListener("click", () => {
    const retry = connectionRetryAction;
    hideConnectionError();
    if (retry) retry();
});

window.addEventListener("offline", () => {
    if (!document.getElementById("productsView").classList.contains("hidden")) {
        showConnectionError("products", () => loadProducts(productPage));
    } else if (!document.getElementById("customersView").classList.contains("hidden")) {
        showConnectionError("customers", () => loadCustomers(customerPage));
    } else if (!document.getElementById("hrView").classList.contains("hidden")) {
        showConnectionError("human resources", () => loadHr(hrPage));
    }
});
window.addEventListener("online", hideConnectionError);

function updateStatusFilter(filterId, status, counts) {
    const filter = document.getElementById(filterId);
    filter.querySelectorAll(".status-filter-button").forEach(button => {
        const selected = button.dataset.status === status;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-pressed", String(selected));
        if (counts && Object.prototype.hasOwnProperty.call(counts, button.dataset.status)) {
            button.querySelector("[data-count]").textContent = counts[button.dataset.status];
        }
    });
}

const customerColumnCount = () => 7;

async function loadCustomers(page) {
    const requestNo = ++customerRequest;
    customerLastRequestedAt = Date.now();
    const cacheKey = pageDataCacheKey("customers", page);
    pageDataCache.delete(cacheKey);
    const tbody = customerEl("customersTableBody");
    hideConnectionError();
    const params = new URLSearchParams({
        search: customerEl("customerSearch").value.trim(),
        status: customerEl("customerStatus").value,
        page
    });
    setCustomerEmptyState(false);
    if (!tbody.children.length) setTableState(tbody, "Loading...", customerColumnCount());
    updateCustomerActionVisibility();
    try {
        const res = await fetch(API + "/customer?" + params, { headers: customerHeaders() });
        const data = await res.json();
        if (requestNo !== customerRequest) return;
        if (!res.ok) return setTableState(tbody, data.error || "Unable to load data.", customerColumnCount());
        updateStatusFilter("customerStatusFilter", params.get("status"), data.counts);

        customerPage = data.page;
        const pages = Math.max(Math.ceil(data.total / data.pageSize), 1);
        if (page > pages && data.total > 0) return loadCustomers(pages);
        rememberPageData(cacheKey);
        customerEl("customerPageInfo").textContent = `Page ${data.page} of ${pages}`;
        customerEl("customerPrev").disabled = data.page <= 1;
        customerEl("customerNext").disabled = data.page >= pages;
        if (!data.rows.length) {
            if (!params.get("search") && customerEl("customerStatus").value === "active" && data.total === 0) {
                setCustomerEmptyState(true);
                tbody.replaceChildren();
                return;
            }
            return setTableState(tbody, "No records found.", customerColumnCount());
        }

        tbody.replaceChildren(...data.rows.map(c => {
            const tr = document.createElement("tr");
            tr.classList.toggle("inactive-row", Boolean(c.is_deleted));
            const action = document.createElement("td");
            action.className = "customer-edit-action user-actions-cell";
            if (c.is_deleted) {
                if (["admin", "superadmin"].includes(currentUserRole)) {
                    action.append(createCustomerActionButton("Restore", "restore", "restore", () => confirmCustomerAction(c, "restore")));
                }
            } else {
                if (currentUserModules.has(1) && currentUserRights.has("customer_edit")) {
                    action.append(createCustomerActionButton("Edit ✎", "", "edit", () => openCustomerModal(c)));
                }
                if (currentUserModules.has(1) && currentUserRights.has("customer_delete")) {
                    action.append(createCustomerActionButton("Delete", "disapprove", "delete", () => confirmCustomerAction(c, "delete")));
                }
            }
            if (!action.childElementCount) action.classList.add("hidden");
            tr.append(
                createUserCell(c.custno), createUserCell(c.custname),
                createUserCell(c.address), createUserCell(c.payterm),
                statusCell(c.is_deleted ? "inactive" : "active"),
                createUserCell(fmtStamp(c.stamp),
                    `stamp-cell${c.is_deleted ? " inactive-stamp-cell" : ""}`), action
            );
            return tr;
        }));
        updateCustomerActionVisibility();
    } catch (err) {
        if (requestNo !== customerRequest) return;
        console.error("Load customers error:", err);
        if (!tbody.children.length || tbody.querySelector(".users-table-state")) {
            setTableState(tbody, "Unable to connect to the server.", customerColumnCount());
        }
        showConnectionError("customers", () => loadCustomers(page));
    }
}

function setCustomerEmptyState(isEmpty) {
    customerEl("customerEmptyState").classList.toggle("hidden", !isEmpty);
    customerEl("customersTableBody").closest("table").classList.toggle("hidden", isEmpty);
    customerEl("customerListToolbar").classList.toggle("hidden", isEmpty);
}

function createCustomerActionButton(label, variant, action, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "user-action-btn" + (variant ? " " + variant : "");
    button.dataset.customerAction = action;
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
}

let pendingCustomerAction = null;

function confirmCustomerAction(customer, action) {
    pendingCustomerAction = { custno: customer.custno, action };
    const isRestore = action === "restore";
    customerEl("customerActionTitle").textContent = isRestore ? "Restore customer?" : "Delete customer?";
    customerEl("customerActionDescription").textContent = isRestore
        ? `${customer.custno} - ${customer.custname} will become Active again.`
        : `${customer.custno} - ${customer.custname} will be marked Inactive. You can restore it later.`;
    customerEl("customerActionMessage").textContent = "";
    const confirmButton = customerEl("confirmCustomerActionBtn");
    confirmButton.textContent = isRestore ? "Restore" : "Delete";
    confirmButton.classList.toggle("restore", isRestore);
    confirmButton.disabled = false;
    customerEl("customerActionModal").classList.remove("hidden");
}

function closeCustomerActionModal() {
    pendingCustomerAction = null;
    customerEl("customerActionModal").classList.add("hidden");
}

async function submitCustomerAction() {
    if (!pendingCustomerAction) return;
    const { custno, action } = pendingCustomerAction;
    const button = customerEl("confirmCustomerActionBtn");
    button.disabled = true;
    try {
        const isRestore = action === "restore";
        const endpoint = API + "/customer/" + encodeURIComponent(custno) + (isRestore ? "/restore" : "");
        const response = await fetch(endpoint, {
            method: isRestore ? "POST" : "DELETE",
            headers: customerHeaders()
        });
        const data = await response.json();
        if (!response.ok) {
            customerEl("customerActionMessage").textContent = data.error || "Unable to update customer status.";
            return;
        }
        closeCustomerActionModal();
        await loadCustomers(customerPage);
    } catch (error) {
        console.error("Customer status update error:", error);
        customerEl("customerActionMessage").textContent = "Unable to connect to the server.";
    } finally {
        button.disabled = false;
    }
}

// No customer = Add form; with a customer = Edit form
function openCustomerModal(c) {
    if (c ? !canUseCustomerRight("customer_edit") : !canUseCustomerRight("customer_add")) return;
    editingCustno = c ? c.custno : null;
    customerEl("customerForm").reset();
    customerEl("customerMessage").textContent = "";
    customerEl("customerModalTitle").textContent = c ? "Edit Customer" : "Add Customer";
    customerEl("customerModalSubtitle").textContent = c
        ? "To edit customer's details, fill out the following."
        : "To add customer, fill out the following.";
    customerEl("customerSubmitBtn").textContent = c ? "Update edit" : "Save edit";
    customerEl("custNo").readOnly = Boolean(c);
    if (c) {
        customerEl("custNo").value = c.custno;
        customerEl("custName").value = c.custname || "";
        customerEl("custAddress").value = c.address || "";
        customerEl("custPayterm").value = c.payterm || "";
    }
    customerEl("customerModal").classList.remove("hidden");
}

customerEl("customerForm").addEventListener("submit", async e => {
    e.preventDefault();
    const submit = customerEl("customerSubmitBtn");
    submit.disabled = true;
    try {
        const res = await fetch(API + "/customer" + (editingCustno ? "/" + encodeURIComponent(editingCustno) : ""), {
            method: editingCustno ? "PUT" : "POST",
            headers: customerHeaders(),
            body: JSON.stringify({
                custno: customerEl("custNo").value,
                custname: customerEl("custName").value,
                address: customerEl("custAddress").value,
                payterm: customerEl("custPayterm").value
            })
        });
        const data = await res.json();
        if (!res.ok) {
            customerEl("customerMessage").textContent = data.error || "Unable to save.";
            return;
        }
        customerEl("customerModal").classList.add("hidden");
        loadCustomers(editingCustno ? customerPage : 1);
    } catch (err) {
        customerEl("customerMessage").textContent = "Unable to connect to the server.";
    } finally {
        submit.disabled = false;
    }
});

customerEl("addCustomerBtn").addEventListener("click", () => openCustomerModal());
customerEl("addFirstCustomerBtn").addEventListener("click", () => openCustomerModal());
customerEl("closeCustomerBtn").addEventListener("click", () => customerEl("customerModal").classList.add("hidden"));
customerEl("customerSearch").addEventListener("input", () => {
    clearTimeout(customerTimer);
    customerTimer = setTimeout(() => loadCustomers(1), 300);
});
customerEl("customerStatusFilter").addEventListener("click", event => {
    const button = event.target.closest("[data-status]");
    if (!button) return;
    customerEl("customerStatus").value = button.dataset.status;
    updateStatusFilter("customerStatusFilter", button.dataset.status);
    loadCustomers(1);
});
customerEl("customerPrev").addEventListener("click", () => loadCustomers(customerPage - 1));
customerEl("customerNext").addEventListener("click", () => loadCustomers(customerPage + 1));
customerEl("confirmCustomerActionBtn").addEventListener("click", submitCustomerAction);
customerEl("cancelCustomerActionBtn").addEventListener("click", closeCustomerActionModal);
customerEl("closeCustomerActionBtn").addEventListener("click", closeCustomerActionModal);
customerEl("customerActionModal").addEventListener("click", event => {
    if (event.target === customerEl("customerActionModal")) closeCustomerActionModal();
});

async function loadProducts(page) {
    const requestNo = ++productRequest;
    const cacheKey = pageDataCacheKey("products", page);
    pageDataCache.delete(cacheKey);
    const tbody = document.getElementById("productsTableBody");
    hideConnectionError();
    const params = new URLSearchParams({
        search: document.getElementById("productSearch").value.trim(),
        status: document.getElementById("productStatus").value,
        page
    });
    setProductEmptyState(false);
    if (!tbody.children.length) setTableState(tbody, "Loading...", 7);
    updateProductActionVisibility();
    try {
        const response = await fetch(API + "/product?" + params, {
            headers: { Authorization: "Bearer " + sessionStorage.getItem("access_token") }
        });
        const data = await response.json();
        if (requestNo !== productRequest) return;
        if (!response.ok) {
            setTableState(tbody, data.error || "Unable to load products.", 7);
            return;
        }
        updateStatusFilter("productStatusFilter", params.get("status"), data.counts);

        productPage = data.page;
        const pages = Math.max(Math.ceil(data.total / data.pageSize), 1);
        if (page > pages && data.total > 0) return loadProducts(pages);
        rememberPageData(cacheKey);
        document.getElementById("productPageInfo").textContent = `Page ${data.page} of ${pages}`;
        document.getElementById("productPrev").disabled = data.page <= 1;
        document.getElementById("productNext").disabled = data.page >= pages;
        if (!data.rows.length) {
            if (!params.get("search") && data.productCount === 0) {
                tbody.replaceChildren();
                setProductEmptyState(true);
                return;
            }
            setTableState(tbody, "No records found.", 7);
            return;
        }

        tbody.replaceChildren(...data.rows.map(product => {
            const row = document.createElement("tr");
            row.classList.toggle("inactive-row", Boolean(product.is_deleted));
            const action = document.createElement("td");
            action.className = "product-edit-action user-actions-cell";
            if (product.is_deleted) {
                if (["admin", "superadmin"].includes(currentUserRole)) {
                    action.append(createProductActionButton("Restore", "restore", "restore", () => confirmProductAction(product, "restore")));
                }
            } else {
                if (currentUserModules.has(2) && (["admin", "superadmin"].includes(currentUserRole) ||
                    currentUserRights.has("product_price_add") ||
                    currentUserRights.has("product_price_edit") ||
                    currentUserRights.has("product_price_delete"))) {
                    action.append(createProductActionButton("Prices", "", "prices", () => openPriceHistory(product)));
                }
                if (currentUserModules.has(2) && currentUserRights.has("product_edit")) {
                    action.append(createProductActionButton("Edit ✎", "edit", "edit", () => openProductModal(product)));
                }
                if (currentUserModules.has(2) && currentUserRights.has("product_delete")) {
                    action.append(createProductActionButton("Delete", "disapprove", "delete", () => confirmProductAction(product, "delete")));
                }
            }
            if (!action.childElementCount) action.classList.add("hidden");
            row.append(
                createUserCell(product.prodcode),
                createUserCell(product.description),
                createUserCell(product.unit),
                createUserCell(product.price == null ? "" : doll(product.price)),
                statusCell(product.is_deleted ? "inactive" : "active"),
                createUserCell(fmtStamp(product.stamp),
                    `stamp-cell${product.is_deleted ? " inactive-stamp-cell" : ""}`),
                action
            );
            return row;
        }));
        updateProductActionVisibility();
    } catch (error) {
        if (requestNo !== productRequest) return;
        console.error("Load products error:", error);
        if (!tbody.children.length || tbody.querySelector(".users-table-state")) {
            setTableState(tbody, "Unable to connect to the server.", 7);
        }
        showConnectionError("products", () => loadProducts(page));
    }
}

function createProductActionButton(label, variant, action, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "user-action-btn" + (variant ? " " + variant : "");
    button.dataset.productAction = action;
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
}

let pendingProductAction = null;

function confirmProductAction(product, action) {
    pendingProductAction = { prodcode: product.prodcode, action };
    const isRestore = action === "restore";
    document.getElementById("productActionTitle").textContent = isRestore ? "Restore product?" : "Delete product?";
    document.getElementById("productActionDescription").textContent = isRestore
        ? `${product.prodcode} - ${product.description} will become Active again.`
        : `${product.prodcode} - ${product.description} will be marked Inactive. You can restore it later.`;
    document.getElementById("productActionMessage").textContent = "";
    const confirmButton = document.getElementById("confirmProductActionBtn");
    confirmButton.textContent = isRestore ? "Restore" : "Delete";
    confirmButton.classList.toggle("restore", isRestore);
    confirmButton.disabled = false;
    document.getElementById("productActionModal").classList.remove("hidden");
}

function closeProductActionModal() {
    pendingProductAction = null;
    document.getElementById("productActionModal").classList.add("hidden");
}

async function submitProductAction() {
    if (!pendingProductAction) return;
    const { prodcode, action } = pendingProductAction;
    const button = document.getElementById("confirmProductActionBtn");
    button.disabled = true;
    try {
        const isRestore = action === "restore";
        const endpoint = API + "/product/" + encodeURIComponent(prodcode) + (isRestore ? "/restore" : "");
        const response = await fetch(endpoint, {
            method: isRestore ? "POST" : "DELETE",
            headers: customerHeaders()
        });
        const data = await response.json();
        if (!response.ok) {
            document.getElementById("productActionMessage").textContent = data.error || "Unable to update product status.";
            return;
        }
        closeProductActionModal();
        await loadProducts(productPage);
    } catch (error) {
        console.error("Product status update error:", error);
        document.getElementById("productActionMessage").textContent = "Unable to connect to the server.";
    } finally {
        button.disabled = false;
    }
}

function openProductModal(product) {
    const isEditing = Boolean(product);
    if (!currentUserModules.has(2) ||
        (isEditing ? !currentUserRights.has("product_edit") : !currentUserRights.has("product_add"))) return;
    editingProdcode = isEditing ? product.prodcode : null;
    document.getElementById("productForm").reset();
    document.getElementById("productMessage").textContent = "";
    document.getElementById("productModalTitle").textContent = isEditing ? "Edit Product" : "Add Product";
    document.getElementById("productModalSubtitle").textContent = isEditing
        ? "To edit product's details, fill out the following."
        : "To add product, fill out the following.";
    document.getElementById("productSubmitBtn").textContent = isEditing ? "Update edit" : "Save edit";
    document.getElementById("productCode").readOnly = isEditing;
    if (isEditing) {
        document.getElementById("productCode").value = product.prodcode;
        document.getElementById("productDescription").value = product.description || "";
        document.getElementById("productUnit").value = product.unit || "";
    }
    document.getElementById("productModal").classList.remove("hidden");
}

function closeProductModal() {
    document.getElementById("productModal").classList.add("hidden");
    editingProdcode = null;
}

let activePriceProduct = null;
let activePriceStatus = "active";
let editingPriceDate = null;
let priceHistoryRequest = 0;
const priceCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function openPriceHistory(product) {
    const hasPriceAccess = currentUserModules.has(2) &&
        (["admin", "superadmin"].includes(currentUserRole) ||
        ["product_price_add", "product_price_edit", "product_price_delete"]
            .some(right => currentUserRights.has(right)));
    if (!hasPriceAccess || product.is_deleted) return;
    activePriceProduct = product;
    activePriceStatus = "active";
    document.getElementById("priceHistoryTitle").textContent = "Price History";
    document.getElementById("priceHistorySubtitle").textContent =
        `${product.description} - Unit: ${product.unit}`;
    closePriceEditor();
    document.getElementById("priceHistoryMessage").textContent = "";
    document.getElementById("priceHistoryModal").classList.remove("hidden");
    loadPriceHistory();
}

function closePriceHistory() {
    priceHistoryRequest += 1;
    activePriceProduct = null;
    closePriceEditor();
    document.getElementById("priceHistoryModal").classList.add("hidden");
}

async function loadPriceHistory() {
    if (!activePriceProduct) return;
    const requestId = ++priceHistoryRequest;
    const body = document.getElementById("priceHistoryBody");
    const params = new URLSearchParams({ status: activePriceStatus });
    document.getElementById("priceHistoryMessage").textContent = "";
    body.replaceChildren();
    const loadingRow = document.createElement("tr");
    const loadingCell = document.createElement("td");
    loadingCell.colSpan = 5;
    loadingCell.className = "price-history-state";
    loadingCell.textContent = "Loading price history...";
    loadingRow.append(loadingCell);
    body.append(loadingRow);
    updatePriceActionVisibility();

    try {
        const response = await fetch(
            API + "/product/" + encodeURIComponent(activePriceProduct.prodcode) + "/prices?" + params,
            { headers: customerHeaders() }
        );
        const data = await response.json();
        if (requestId !== priceHistoryRequest) return;
        if (!response.ok) {
            document.getElementById("priceHistoryMessage").textContent = data.error || "Unable to load price history.";
            loadingCell.textContent = data.error || "Unable to load price history.";
            return;
        }

        ["active", "inactive", "all"].forEach(status => {
            const count = status === "all" ? data.counts.all : data.counts[status];
            const button = document.querySelector(`[data-price-status="${status}"]`);
            button.textContent = `${status.charAt(0).toUpperCase()}${status.slice(1)} (${count})`;
            const isActive = activePriceStatus === status;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
        body.replaceChildren();
        if (!data.rows.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.className = "price-history-state";
            cell.textContent = "No price records found.";
            row.append(cell);
            body.append(row);
        } else {
            body.replaceChildren(...data.rows.map(price => {
                const row = document.createElement("tr");
                const stamp = fmtStamp(price.stamp);
                const actions = document.createElement("td");
                actions.className = "price-history-actions";
                if (price.is_deleted) {
                    if (["admin", "superadmin"].includes(currentUserRole)) {
                        actions.append(createPriceActionButton(
                            "Restore",
                            "restore",
                            () => openPriceActionConfirmation(price, "restore")
                        ));
                    }
                } else {
                    if (currentUserRights.has("product_price_edit")) {
                        actions.append(createPriceActionButton("Edit ✎", "edit", () => openPriceEditor(price)));
                    }
                    if (currentUserRights.has("product_price_delete")) {
                        actions.append(createPriceActionButton("Delete", "delete", () => openPriceActionConfirmation(price, "delete")));
                    }
                }
                row.append(
                    createPriceCell(price.effdate),
                    createPriceCell(priceCurrency.format(Number(price.unitprice))),
                    createPriceStatusCell(price.is_deleted),
                    createPriceCell(stamp, "price-history-stamp"),
                    actions
                );
                return row;
            }));
        }
        updatePriceActionVisibility();
    } catch (error) {
        if (requestId !== priceHistoryRequest) return;
        console.error("Load price history error:", error);
        body.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "price-history-state";
        cell.textContent = "Unable to connect to the server.";
        row.append(cell);
        body.append(row);
    }
}

function createPriceCell(value, className) {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    cell.textContent = value == null ? "" : value;
    return cell;
}

function createPriceStatusCell(isDeleted) {
    const cell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "price-status-badge " + (isDeleted ? "inactive" : "active");
    badge.textContent = isDeleted ? "Inactive" : "Active";
    cell.append(badge);
    return cell;
}

function createPriceActionButton(label, action, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "price-row-btn " + action;
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
}

function updatePriceActionVisibility() {
    const rows = document.querySelectorAll("#priceHistoryBody .price-history-actions");
    rows.forEach(cell => cell.classList.toggle("hidden", !cell.childElementCount));
    document.getElementById("priceHistoryActionHeader").classList.toggle(
        "hidden",
        !Array.from(rows).some(cell => cell.childElementCount > 0)
    );
    document.getElementById("addPriceBtn").classList.toggle(
        "hidden",
        !currentUserModules.has(2) || !currentUserRights.has("product_price_add")
    );
}

function openPriceEditor(price) {
    if (!currentUserModules.has(2) ||
        (price ? !currentUserRights.has("product_price_edit") : !currentUserRights.has("product_price_add"))) return;
    if (!activePriceProduct) return;
    editingPriceDate = price ? price.effdate : null;
    document.getElementById("priceEditorTitle").textContent = price ? "Edit Price" : "Add Price";
    document.getElementById("priceEditorSubtitle").textContent = price
        ? "To edit price, update the following details."
        : "To add price, fill out the following.";
    document.getElementById("priceEditorForm").reset();
    document.getElementById("priceProductCode").value = activePriceProduct.prodcode;
    document.getElementById("priceEffectiveDate").value = price ? price.effdate : "";
    document.getElementById("priceUnitPrice").value = price ? price.unitprice : "";
    document.getElementById("priceEditorModal").classList.remove("hidden");
    document.getElementById("priceEffectiveDate").focus();
}

function closePriceEditor() {
    editingPriceDate = null;
    document.getElementById("priceEditorModal").classList.add("hidden");
    document.getElementById("priceEditorForm").reset();
    document.getElementById("priceEditorMessage").textContent = "";
}

async function submitPriceEditor(event) {
    event.preventDefault();
    if (!activePriceProduct) return;
    const saveButton = document.getElementById("savePriceBtn");
    const isEditing = editingPriceDate !== null;
    saveButton.disabled = true;
    document.getElementById("priceEditorMessage").textContent = "";
    try {
        const path = API + "/product/" + encodeURIComponent(activePriceProduct.prodcode) + "/prices" +
            (isEditing ? "/" + encodeURIComponent(editingPriceDate) : "");
        const response = await fetch(path, {
            method: isEditing ? "PUT" : "POST",
            headers: customerHeaders(),
            body: JSON.stringify({
                effdate: document.getElementById("priceEffectiveDate").value,
                unitprice: document.getElementById("priceUnitPrice").value
            })
        });
        const data = await response.json();
        if (!response.ok) {
            document.getElementById("priceEditorMessage").textContent = data.error || "Unable to save price.";
            return;
        }
        closePriceEditor();
        await loadPriceHistory();
        await loadProducts(productPage);
    } catch (error) {
        console.error("Save price error:", error);
        document.getElementById("priceEditorMessage").textContent = "Unable to connect to the server.";
    } finally {
        saveButton.disabled = false;
    }
}

let pendingPriceAction = null;

function openPriceActionConfirmation(price, action) {
    if (!currentUserModules.has(2) || !activePriceProduct) return;
    if (action === "delete" && !currentUserRights.has("product_price_delete")) return;
    if (action === "restore" && !["admin", "superadmin"].includes(currentUserRole)) return;
    pendingPriceAction = { effdate: price.effdate, unitprice: price.unitprice, action };
    const isRestore = action === "restore";
    document.getElementById("priceActionTitle").textContent = isRestore ? "Restore price?" : "Delete price?";
    document.getElementById("priceActionDescription").textContent = isRestore
        ? `The ${priceCurrency.format(Number(price.unitprice))} price effective ${price.effdate} will be restored to this product's price history.`
        : `The ${priceCurrency.format(Number(price.unitprice))} price effective ${price.effdate} will be removed from this product's price history.`;
    document.getElementById("priceActionMessage").textContent = "";
    const confirmButton = document.getElementById("confirmPriceActionBtn");
    confirmButton.textContent = isRestore ? "Restore" : "Delete";
    confirmButton.classList.toggle("restore", isRestore);
    confirmButton.disabled = false;
    document.getElementById("priceActionModal").classList.remove("hidden");
}

function closePriceActionConfirmation() {
    pendingPriceAction = null;
    document.getElementById("priceActionModal").classList.add("hidden");
}

async function submitPriceAction() {
    if (!pendingPriceAction || !activePriceProduct) return;
    const { effdate, action } = pendingPriceAction;
    const confirmButton = document.getElementById("confirmPriceActionBtn");
    confirmButton.disabled = true;
    try {
        const succeeded = await changePriceStatus(effdate, action);
        if (succeeded) closePriceActionConfirmation();
    } finally {
        confirmButton.disabled = false;
    }
}

async function changePriceStatus(effdate, action) {
    if (!activePriceProduct) return;
    const path = API + "/product/" + encodeURIComponent(activePriceProduct.prodcode) +
        "/prices/" + encodeURIComponent(effdate) + (action === "restore" ? "/restore" : "");
    try {
        const response = await fetch(path, {
            method: action === "restore" ? "POST" : "DELETE",
            headers: customerHeaders()
        });
        const data = await response.json();
        if (!response.ok) {
            document.getElementById("priceActionMessage").textContent = data.error || "Unable to update price.";
            return false;
        }
        await loadPriceHistory();
        await loadProducts(productPage);
        return true;
    } catch (error) {
        console.error("Update price status error:", error);
        document.getElementById("priceActionMessage").textContent = "Unable to connect to the server.";
        return false;
    }
}

document.getElementById("productForm").addEventListener("submit", async event => {
    event.preventDefault();
    const isEditing = Boolean(editingProdcode);
    const submitButton = document.getElementById("productSubmitBtn");
    submitButton.disabled = true;
    try {
        const response = await fetch(API + "/product" + (isEditing ? "/" + encodeURIComponent(editingProdcode) : ""), {
            method: isEditing ? "PUT" : "POST",
            headers: customerHeaders(),
            body: JSON.stringify({
                prodcode: document.getElementById("productCode").value.trim(),
                description: document.getElementById("productDescription").value.trim(),
                unit: document.getElementById("productUnit").value.trim()
            })
        });
        const data = await response.json();
        if (!response.ok) {
            document.getElementById("productMessage").textContent = data.error || "Unable to save product.";
            return;
        }
        closeProductModal();
        if (!isEditing) {
            document.getElementById("productSearch").value = "";
            document.getElementById("productStatus").value = "active";
            updateStatusFilter("productStatusFilter", "active");
        }
        await loadProducts(isEditing ? productPage : 1);
    } catch (error) {
        console.error("Save product error:", error);
        document.getElementById("productMessage").textContent = "Unable to connect to the server.";
    } finally {
        submitButton.disabled = false;
    }
});

function setProductEmptyState(isEmpty) {
    document.getElementById("productsEmptyState").classList.toggle("hidden", !isEmpty);
    document.getElementById("productsTableBody").closest("table").classList.toggle("hidden", isEmpty);
    document.getElementById("productListToolbar").classList.toggle("hidden", isEmpty);
}

document.getElementById("productSearch").addEventListener("input", () => {
    clearTimeout(productTimer);
    productTimer = setTimeout(() => loadProducts(1), 300);
});
document.getElementById("productStatusFilter").addEventListener("click", event => {
    const button = event.target.closest("[data-status]");
    if (!button) return;
    document.getElementById("productStatus").value = button.dataset.status;
    updateStatusFilter("productStatusFilter", button.dataset.status);
    clearTimeout(productTimer);
    loadProducts(1);
});
document.getElementById("productPrev").addEventListener("click", () => loadProducts(productPage - 1));
document.getElementById("productNext").addEventListener("click", () => loadProducts(productPage + 1));
document.getElementById("productAddBtn").addEventListener("click", () => openProductModal());
document.getElementById("productsAddFirstBtn").addEventListener("click", () => openProductModal());
document.getElementById("closeProductBtn").addEventListener("click", closeProductModal);
document.getElementById("productModal").addEventListener("click", event => {
    if (event.target === document.getElementById("productModal")) closeProductModal();
});
document.getElementById("confirmProductActionBtn").addEventListener("click", submitProductAction);
document.getElementById("cancelProductActionBtn").addEventListener("click", closeProductActionModal);
document.getElementById("closeProductActionBtn").addEventListener("click", closeProductActionModal);
document.getElementById("productActionModal").addEventListener("click", event => {
    if (event.target === document.getElementById("productActionModal")) closeProductActionModal();
});
document.getElementById("closePriceHistoryBtn").addEventListener("click", closePriceHistory);
document.getElementById("priceHistoryModal").addEventListener("click", event => {
    if (event.target === document.getElementById("priceHistoryModal")) closePriceHistory();
});
document.querySelectorAll("[data-price-status]").forEach(button => button.addEventListener("click", () => {
    activePriceStatus = button.dataset.priceStatus;
    loadPriceHistory();
}));
document.getElementById("addPriceBtn").addEventListener("click", () => openPriceEditor());
document.getElementById("closePriceEditorBtn").addEventListener("click", closePriceEditor);
document.getElementById("priceEditorModal").addEventListener("click", event => {
    if (event.target === document.getElementById("priceEditorModal")) closePriceEditor();
});
document.getElementById("priceEditorForm").addEventListener("submit", submitPriceEditor);
document.getElementById("confirmPriceActionBtn").addEventListener("click", submitPriceAction);
document.getElementById("cancelPriceActionBtn").addEventListener("click", closePriceActionConfirmation);
document.getElementById("closePriceActionBtn").addEventListener("click", closePriceActionConfirmation);
document.getElementById("priceActionModal").addEventListener("click", event => {
    if (event.target === document.getElementById("priceActionModal")) closePriceActionConfirmation();
});

    // =====================================================================
    // HUMAN RESOURCES: Employees / Jobs / Departments + Job History
    // One config object (HR_TABS) drives all three tabs, so the table,
    // add/edit form, delete/restore dialog and filters are written once.
    // If your API uses different routes or field names, change them here.
    // =====================================================================
    const hrEl = id => document.getElementById(id);
    const hrHasRight = right => currentUserModules.has(3) && currentUserRights.has(right);
    const hrIsAdmin = () => ["admin", "superadmin"].includes(currentUserRole);
    const hrDate = v => v ? String(v).slice(0, 10) : "";
    const hrMoney = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
    const hrEnc = encodeURIComponent;

    const HR_TABS = {
        employee: {
            title: "Employees", name: "Employee", noun: "employee", endpoint: "/employee", key: "empno",
            rights: { add: "hr_employee_add", edit: "hr_employee_edit", del: "hr_employee_delete" },
            addLabel: "+ Add Employee", placeholder: "Search employee...",
            addSub: "To add employee, fill out the following.", editSub: "To edit employee, fill out the following.",
            saveLabel: "Save Employee", updateLabel: "Update edit",
            cols: [
                ["Emp No", "empno"], ["Last Name", "lastname"], ["First Name", "firstname"],
                ["Gender", r => (r.gender || "").trim()],
                ["Birth Date", r => hrDate(r.birthdate)],
                ["Hire Date", r => hrDate(r.hiredate)],
                ["Sep Date", r => hrDate(r.sepdate), "dash"]
            ],
            label: r => `${r.empno} · ${r.firstname || ""} ${r.lastname || ""}`.trim(),
            fields: [
                { name: "empno", label: "Employee Number", placeholder: "e.g. 00001", maxlength: 5, lock: true },
                { name: "gender", label: "Gender", type: "select", noPlaceholder: true, options: [["F", "Female"], ["M", "Male"]] },
                { name: "firstname", label: "First Name", placeholder: "Enter first name" },
                { name: "lastname", label: "Last Name", placeholder: "Enter last name" },
                { name: "birthdate", label: "Birth Date", type: "date" },
                { name: "hiredate", label: "Hire Date", type: "date" },
                { name: "sepdate", label: "Separation Date", type: "date", optional: true, full: true }
            ]
        },
        job: {
            title: "Jobs", name: "Job", noun: "job", endpoint: "/job", key: "jobcode",
            rights: { add: "hr_job_add", edit: "hr_job_edit", del: "hr_job_delete" },
            addLabel: "+ Add Job", placeholder: "Search jobs...",
            addSub: "To add job details, fill out the following.", editSub: "To edit job details, fill out the following.",
            saveLabel: "Save", updateLabel: "Update Job",
            cols: [["Job No", "jobcode"], ["Description", "jobdesc"]],
            label: r => `${r.jobcode} · ${r.jobdesc || ""}`,
            fields: [
                { name: "jobcode", label: "Job Code", placeholder: "e.g. PRES", maxlength: 4, lock: true, full: true },
                { name: "jobdesc", label: "Job Description", placeholder: "Enter job description", full: true }
            ]
        },
        department: {
            title: "Departments", name: "Department", noun: "department", endpoint: "/department", key: "deptcode",
            rights: { add: "hr_department_add", edit: "hr_department_edit", del: "hr_department_delete" },
            addLabel: "+ Add Department", placeholder: "Search departments...",
            addSub: "To add department details, fill out the following.", editSub: "To edit department details, fill out the following.",
            saveLabel: "Save", updateLabel: "Update Department",
            cols: [["Dept No", "deptcode"], ["Description", "deptname"]],
            label: r => `${r.deptcode} · ${r.deptname || ""}`,
            fields: [
                { name: "deptcode", label: "Department Code", placeholder: "e.g. ACT", maxlength: 3, lock: true, full: true },
                { name: "deptname", label: "Department Description", placeholder: "Enter department description", maxlength: 20, full: true }
            ]
        }
    };

    let hrTab = "employee", hrPage = 1, hrTimer, hrRequest = 0, hrSeparationRefreshTimer = null;

    function scheduleSeparationRefresh() {
        if (hrSeparationRefreshTimer || hrTab !== "employee") return;
        const parts = new Intl.DateTimeFormat("en", {
            timeZone: "Asia/Manila",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());
        const part = type => parts.find(item => item.type === type).value;
        const midnightUtc = Date.UTC(Number(part("year")), Number(part("month")) - 1, Number(part("day")) + 1);
        const nextManilaMidnight = midnightUtc - 8 * 60 * 60 * 1000;

        hrSeparationRefreshTimer = window.setTimeout(() => {
            hrSeparationRefreshTimer = null;
            if (hrTab === "employee") loadHr(hrPage);
        }, Math.max(nextManilaMidnight - Date.now(), 1000));
    }

    function hrButton(label, action, onClick) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "user-action-btn";
        b.dataset.hrAction = action;
        b.textContent = label;
        b.addEventListener("click", onClick);
        return b;
    }

    function hrCell(col, row) {
        const v = typeof col[1] === "function" ? col[1](row) : row[col[1]];
        const td = document.createElement("td");
        if (col[2] === "dash" && !v) {
            const line = document.createElement("span");
            line.className = "hr-dash";
            td.append(line);
        } else td.textContent = v == null ? "" : String(v).trim();
        return td;
    }

    function hrRenderHead(cfg) {
        hrEl("hrTableHead").closest("table").classList.toggle("employee-table", cfg === HR_TABS.employee);
        const tr = document.createElement("tr");
        const titles = [...cfg.cols.map(c => c[0]), "Status", "Stamp", "Actions"];
        titles.forEach((title, i) => {
            const th = document.createElement("th");
            if (i === titles.length - 1) th.id = "hrActionHeader";
            const s = document.createElement("span");
            s.textContent = title;
            th.append(s);
            tr.append(th);
        });
        hrEl("hrTableHead").replaceChildren(tr);
    }

    async function loadHr(page) {
        if (hrTab === "employee") scheduleSeparationRefresh();
        const cfg = HR_TABS[hrTab];
        const requestNo = ++hrRequest;
        const cacheKey = pageDataCacheKey("hr", page || 1);
        pageDataCache.delete(cacheKey);
        const tbody = hrEl("hrTableBody");
        const colSpan = cfg.cols.length + 3;
        hideConnectionError();
        hrRenderHead(cfg);
        hrEl("hrSectionTitle").textContent = cfg.title;
        hrEl("hrSearch").placeholder = cfg.placeholder;
        const addBtn = hrEl("hrAddBtn");
        addBtn.textContent = cfg.addLabel;
        addBtn.classList.toggle("hidden", !hrHasRight(cfg.rights.add));
        const params = new URLSearchParams({
            search: hrEl("hrSearch").value.trim(),
            status: hrEl("hrStatus").value,
            page: page || 1
        });
        if (!tbody.children.length) setTableState(tbody, "Loading...", colSpan);
        try {
            const res = await fetch(API + cfg.endpoint + "?" + params, { headers: customerHeaders() });
            const data = await res.json();
            if (requestNo !== hrRequest) return;
            if (!res.ok) return setTableState(tbody, data.error || "Unable to load data.", colSpan);
            updateStatusFilter("hrStatusFilter", params.get("status"), data.counts);
            hrPage = data.page || 1;
            const pages = Math.max(Math.ceil(data.total / (data.pageSize || data.total || 1)), 1);
            if ((page || 1) > pages && data.total > 0) return loadHr(pages);
            rememberPageData(cacheKey);
            hrEl("hrPageInfo").textContent = `Page ${hrPage} of ${pages}`;
            hrEl("hrPrev").disabled = hrPage <= 1;
            hrEl("hrNext").disabled = hrPage >= pages;
            hrEl("hrListToolbar").classList.toggle("hidden", pages <= 1);
            if (!data.rows || !data.rows.length) {
                return setTableState(tbody, "No records found.", colSpan);
            }
            let anyActions = false;
            tbody.replaceChildren(...data.rows.map(r => {
                const tr = document.createElement("tr");
                tr.classList.toggle("inactive-row", Boolean(r.is_deleted));
                cfg.cols.forEach(c => {
                    if (cfg === HR_TABS.employee && c[1] === "empno") {
                        const td = document.createElement("td");
                        const profileButton = document.createElement("button");
                        profileButton.type = "button";
                        profileButton.className = "hr-profile-trigger";
                        profileButton.textContent = r.empno;
                        profileButton.setAttribute("aria-label", `View profile for ${r.firstname || ""} ${r.lastname || ""}`.trim());
                        profileButton.addEventListener("click", () => openEmployeeProfile(r));
                        td.append(profileButton);
                        tr.append(td);
                    } else {
                        tr.append(hrCell(c, r));
                    }
                });
                tr.append(statusCell(r.is_deleted ? "inactive" : "active"));
                const stamp = createUserCell(fmtStamp(r.stamp), "hr-stamp");
                tr.append(stamp);
                const td = document.createElement("td");
                td.className = "hr-action-cell";
                const box = document.createElement("div");
                box.className = "hr-actions";
                if (r.is_deleted) {
                    if (r.is_separated) {
                        if (hrHasRight(cfg.rights.edit)) box.append(hrButton("Edit ✎", "edit", () => hrOpenEntityForm(cfg, r)));
                    } else if (hrIsAdmin()) {
                        box.append(hrButton("Restore", "restore", () => hrConfirmEntity(cfg, r, true)));
                    }
                } else {
                    if (cfg === HR_TABS.employee && hrHasRight("hr_jobhist_view")) box.append(hrButton("History", "history", () => openJobHistory(r)));
                    if (hrHasRight(cfg.rights.edit)) box.append(hrButton("Edit ✎", "edit", () => hrOpenEntityForm(cfg, r)));
                    if (hrHasRight(cfg.rights.del)) box.append(hrButton("Delete", "delete", () => hrConfirmEntity(cfg, r, false)));
                }
                if (box.childElementCount) anyActions = true; else td.classList.add("hidden");
                td.append(box);
                tr.append(td);
                return tr;
            }));
            hrEl("hrActionHeader").classList.toggle("hidden", !anyActions);
        } catch (err) {
            if (requestNo !== hrRequest) return;
            console.error("Load HR error:", err);
            if (!tbody.children.length || tbody.querySelector(".users-table-state")) {
                setTableState(tbody, "Unable to connect to the server.", colSpan);
            }
            showConnectionError("human resources", () => loadHr(page));
        }
    }

    // ---- Generic add/edit form (fields are built from the config) ----
    let hrFormCtx = null;

    function hrOpenForm(o) {
        hrFormCtx = o.ctx;
        hrEl("hrFormTitle").textContent = o.title;
        hrEl("hrFormSubtitle").textContent = o.subtitle;
        hrEl("hrFormSubmitBtn").textContent = o.submit;
        hrEl("hrFormMessage").textContent = "";
        hrEl("hrFormFields").replaceChildren(...o.fields.map(f => {
            const group = document.createElement("div");
            group.className = "form-group" + (f.full ? " full" : "");
            const label = document.createElement("label");
            label.htmlFor = "hrf_" + f.name;
            label.textContent = f.label;
            if (f.optional) {
                const hint = document.createElement("small");
                hint.textContent = " (optional)";
                label.append(hint);
            }
            let input;
            if (f.type === "select") {
                input = document.createElement("select");
                if (!f.noPlaceholder) input.append(new Option(f.placeholder || "Select", ""));
                (f.options || []).forEach(([v, t]) => input.append(new Option(t, v)));
                if (f.noPlaceholder) input.selectedIndex = -1;
            } else {
                input = document.createElement("input");
                input.type = f.type || "text";
                if (f.placeholder) input.placeholder = f.placeholder;
                if (f.maxlength) input.maxLength = f.maxlength;
                if (f.step) { input.step = f.step; input.min = f.min; }
            }
            input.id = "hrf_" + f.name;
            input.name = f.name;
            input.required = !f.optional;
            const val = o.values[f.name];
            if (val != null) input.value = f.type === "date" ? hrDate(val) : String(val).trim();
            if (f.readonly || (f.lock && o.ctx.editing)) input.readOnly = true;
            group.append(label, input);
            return group;
        }));
        hrEl("hrFormModal").classList.remove("hidden");
    }

    function closeHrForm() {
        hrFormCtx = null;
        hrEl("hrFormModal").classList.add("hidden");
    }

    function hrOpenEntityForm(cfg, row) {
        const editing = Boolean(row);
        if (!hrHasRight(editing ? cfg.rights.edit : cfg.rights.add)) return;
        hrOpenForm({
            title: `${editing ? "Edit" : "Add"} ${cfg.name}`,
            subtitle: editing ? cfg.editSub : cfg.addSub,
            submit: editing ? cfg.updateLabel : cfg.saveLabel,
            fields: cfg.fields,
            values: row || {},
            ctx: { kind: "entity", cfg, editing: editing ? row[cfg.key] : null }
        });
    }

    hrEl("hrForm").addEventListener("submit", async e => {
        e.preventDefault();
        const ctx = hrFormCtx;
        if (!ctx) return;
        const body = {};
        hrEl("hrFormFields").querySelectorAll("[name]").forEach(input => {
            const value = input.value.trim();
            body[input.name] = value === "" && !input.required ? null : value;
        });
        let url, after;
        if (ctx.kind === "entity") {
            url = API + ctx.cfg.endpoint + (ctx.editing ? "/" + hrEnc(ctx.editing) : "");
            after = async () => {
                if (!ctx.editing) {
                    hrEl("hrSearch").value = "";
                    hrEl("hrStatus").value = "active";
                    updateStatusFilter("hrStatusFilter", "active");
                }
                await loadHr(ctx.editing ? hrPage : 1);
            };
        } else {
            url = API + "/employee/" + hrEnc(ctx.empno) + "/jobhistory" + (ctx.editing ? "/" + hrEnc(ctx.editing) : "");
            after = () => loadJobHistory();
        }
        const submit = hrEl("hrFormSubmitBtn");
        submit.disabled = true;
        try {
            const res = await fetch(url, {
                method: ctx.editing ? "PUT" : "POST",
                headers: customerHeaders(),
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if (!res.ok) {
                hrEl("hrFormMessage").textContent = data.error || "Unable to save.";
                return;
            }
            closeHrForm();
            await after();
        } catch (err) {
            console.error("Save HR error:", err);
            hrEl("hrFormMessage").textContent = "Unable to connect to the server.";
        } finally {
            submit.disabled = false;
        }
    });

    // ---- Generic delete / restore confirmation ----
    let hrPendingAction = null;

    function hrOpenConfirm(o) {
        hrPendingAction = o;
        hrEl("hrActionTitle").textContent = o.title;
        hrEl("hrActionDescription").textContent = o.desc;
        hrEl("hrActionMessage").textContent = "";
        const btn = hrEl("confirmHrActionBtn");
        btn.textContent = o.restore ? "Restore" : "Delete";
        btn.classList.toggle("restore", o.restore);
        btn.disabled = false;
        hrEl("hrActionModal").classList.remove("hidden");
    }

    function closeHrConfirm() {
        hrPendingAction = null;
        hrEl("hrActionModal").classList.add("hidden");
    }

    async function submitHrConfirm() {
        const o = hrPendingAction;
        if (!o) return;
        const btn = hrEl("confirmHrActionBtn");
        btn.disabled = true;
        try {
            const res = await fetch(o.url, { method: o.restore ? "POST" : "DELETE", headers: customerHeaders() });
            const data = await res.json();
            if (!res.ok) {
                hrEl("hrActionMessage").textContent = data.error || "Unable to update status.";
                return;
            }
            closeHrConfirm();
            await o.done();
        } catch (err) {
            console.error("HR status update error:", err);
            hrEl("hrActionMessage").textContent = "Unable to connect to the server.";
        } finally {
            btn.disabled = false;
        }
    }

    function hrConfirmEntity(cfg, row, restore) {
        hrOpenConfirm({
            title: `${restore ? "Restore" : "Delete"} ${cfg.noun}?`,
            desc: restore
                ? `${cfg.label(row)} will become Active again.`
                : `${cfg.label(row)} will be marked Inactive. You can restore it later.`,
            restore,
            url: API + cfg.endpoint + "/" + hrEnc(row[cfg.key]) + (restore ? "/restore" : ""),
            done: () => loadHr(hrPage)
        });
    }

    // ---- Employee profile and job timeline ----
    let hrProfileEmployee = null, hrProfileRequest = 0;

    function profileSetText(id, value) {
        hrEl(id).textContent = value || "—";
    }

    function openEmployeeProfile(employee) {
        hrProfileEmployee = employee;
        const requestId = ++hrProfileRequest;
        profileSetText("hrProfileName", `${employee.firstname || ""} ${employee.lastname || ""}`.trim());
        profileSetText("hrProfileEmpno", employee.empno);
        profileSetText("hrProfileGender", employee.gender);
        profileSetText("hrProfileBirthdate", hrDate(employee.birthdate));
        profileSetText("hrProfileHiredate", hrDate(employee.hiredate));
        profileSetText("hrProfileSepdate", hrDate(employee.sepdate));
        const status = hrEl("hrProfileStatus");
        status.textContent = employee.is_deleted ? "Inactive Employee" : "Active Employee";
        status.classList.toggle("inactive", Boolean(employee.is_deleted));
        hrEl("hrProfileEditBtn").classList.toggle("hidden", !hrHasRight(HR_TABS.employee.rights.edit));
        hrEl("hrProfileJob").textContent = "—";
        hrEl("hrProfileDepartment").textContent = "—";
        hrEl("hrProfileTimeline").replaceChildren();
        const timelineState = hrEl("hrProfileTimelineState");
        timelineState.classList.remove("error");
        timelineState.textContent = "";
        hrEl("hrProfileModal").classList.remove("hidden");

        if (!hrHasRight("hr_jobhist_view")) {
            timelineState.textContent = "You don't have permission to view this employee's job timeline.";
            return;
        }
        if (employee.is_deleted) {
            timelineState.textContent = "Job history is only available for active employees.";
            return;
        }

        timelineState.textContent = "Loading job timeline...";
        Promise.all([
            hrLoadLookups(),
            fetch(API + "/employee/" + hrEnc(employee.empno) + "/jobhistory?status=active", { headers: customerHeaders() })
        ]).then(async ([, res]) => {
            const data = await res.json();
            if (requestId !== hrProfileRequest || hrProfileEmployee !== employee) return;
            if (!res.ok) throw new Error(data.error || "Unable to load job timeline.");
            const rows = data.rows || [];
            timelineState.textContent = rows.length ? "" : "No job history.";
            if (!rows.length) return;
            const current = rows[0];
            hrEl("hrProfileJob").textContent = `${current.jobcode} - ${current.jobdesc || hjLookup.job.get(current.jobcode) || ""}`.replace(/ - $/, "");
            hrEl("hrProfileDepartment").textContent = `${current.deptcode} - ${current.deptname || hjLookup.dept.get(current.deptcode) || ""}`.replace(/ - $/, "");
            hrEl("hrProfileTimeline").replaceChildren(...rows.map((entry, index) => {
                const item = document.createElement("li");
                const heading = document.createElement("div");
                heading.className = "hr-profile-timeline-heading";
                const job = document.createElement("strong");
                job.textContent = `${entry.jobcode} - ${entry.jobdesc || hjLookup.job.get(entry.jobcode) || ""}`.replace(/ - $/, "");
                heading.append(job);
                if (index === 0) {
                    const badge = document.createElement("span");
                    badge.className = "hr-profile-current-badge";
                    badge.textContent = "Current";
                    heading.append(badge);
                }
                const date = document.createElement("span");
                date.textContent = hrDate(entry.effdate);
                const department = document.createElement("span");
                department.className = "hr-profile-timeline-department";
                department.textContent = `Department: ${entry.deptcode} - ${entry.deptname || hjLookup.dept.get(entry.deptcode) || ""}`.replace(/ - $/, "");
                const salary = document.createElement("span");
                salary.textContent = `Salary: ${entry.salary == null ? "—" : hrMoney.format(Number(entry.salary))}`;
                item.append(heading, date, department, salary);
                return item;
            }));
        }).catch(err => {
            if (requestId !== hrProfileRequest || hrProfileEmployee !== employee) return;
            console.error("Load employee profile error:", err);
            timelineState.textContent = err.message || "Unable to load job timeline.";
            timelineState.classList.add("error");
        });
    }

    function closeEmployeeProfile() {
        hrProfileRequest += 1;
        hrProfileEmployee = null;
        hrEl("hrProfileModal").classList.add("hidden");
    }

    // ---- Job History (opened from the Employees tab "History" button) ----
    let hjEmp = null, hjStatus = "active", hjRequest = 0;
    const hjLookup = { jobs: [], depts: [], job: new Map(), dept: new Map() };

    // Loads every active row of a paginated list (used to fill the Job / Department dropdowns)
    async function hrFetchAll(endpoint) {
        const rows = [];
        let page = 1, total = Infinity;
        while (rows.length < total && page <= 50) {
            const res = await fetch(API + endpoint + "?" + new URLSearchParams({ status: "active", search: "", page }), { headers: customerHeaders() });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Unable to load list.");
            if (!data.rows || !data.rows.length) break;
            rows.push(...data.rows);
            total = data.total == null ? rows.length : data.total;
            page++;
        }
        return rows;
    }

    async function hrLoadLookups() {
        try {
            const [jobs, depts] = await Promise.all([hrFetchAll("/job"), hrFetchAll("/department")]);
            hjLookup.jobs = jobs;
            hjLookup.depts = depts;
            hjLookup.job = new Map(jobs.map(j => [j.jobcode, j.jobdesc]));
            hjLookup.dept = new Map(depts.map(d => [d.deptcode, d.deptname]));
        } catch (err) {
            console.error("Load HR lists error:", err);
        }
    }

    function openJobHistory(emp) {
        if (!hrHasRight("hr_jobhist_view") || emp.is_deleted) return;
        hjEmp = emp;
        hjStatus = "active";
        hrEl("hrHistoryTitle").textContent = "Job History";
        hrEl("hrHistorySubtitle").textContent = `${emp.firstname || ""} ${emp.lastname || ""} - ${emp.empno}`.trim();
        hrEl("hrHistoryMessage").textContent = "";
        hrEl("hrHistoryModal").classList.remove("hidden");
        hrLoadLookups().then(loadJobHistory);
        loadJobHistory();
    }

    function closeJobHistory() {
        hjRequest += 1;
        hjEmp = null;
        hrEl("hrHistoryModal").classList.add("hidden");
    }

    function hjStateRow(body, text) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 7;
        cell.className = "price-history-state";
        cell.textContent = text;
        row.append(cell);
        body.replaceChildren(row);
    }

    async function loadJobHistory() {
        if (!hjEmp) return;
        const requestId = ++hjRequest;
        const body = hrEl("hrHistoryBody");
        hrEl("hrHistoryMessage").textContent = "";
        hrEl("hrHistoryAddBtn").classList.toggle("hidden", !hrHasRight("hr_jobhist_add"));
        if (!body.children.length || body.querySelector(".price-history-state")) hjStateRow(body, "Loading job history...");
        try {
            const res = await fetch(
                API + "/employee/" + hrEnc(hjEmp.empno) + "/jobhistory?" + new URLSearchParams({ status: hjStatus }),
                { headers: customerHeaders() }
            );
            const data = await res.json();
            if (requestId !== hjRequest) return;
            if (!res.ok) {
                hrEl("hrHistoryMessage").textContent = data.error || "Unable to load job history.";
                hjStateRow(body, data.error || "Unable to load job history.");
                return;
            }
            ["active", "inactive", "all"].forEach(status => {
                const btn = document.querySelector(`[data-hist-status="${status}"]`);
                const count = data.counts ? data.counts[status] : 0;
                btn.textContent = `${status[0].toUpperCase()}${status.slice(1)} (${count})`;
                btn.classList.toggle("active", hjStatus === status);
                btn.setAttribute("aria-pressed", String(hjStatus === status));
            });
            if (!data.rows || !data.rows.length) return hjStateRow(body, "No job history.");
            let anyActions = false;
            body.replaceChildren(...data.rows.map(h => {
                const row = document.createElement("tr");
                const effdate = hrDate(h.effdate);
                const job = `${h.jobcode} - ${h.jobdesc || hjLookup.job.get(h.jobcode) || ""}`.replace(/ - $/, "");
                const dept = `${h.deptcode} - ${h.deptname || hjLookup.dept.get(h.deptcode) || ""}`.replace(/ - $/, "");
                const actions = document.createElement("td");
                actions.className = "price-history-actions";
                if (h.is_deleted) {
                    if (hrIsAdmin()) actions.append(createPriceActionButton("Restore", "restore", () => hjConfirm(h, true)));
                } else {
                    if (hrHasRight("hr_jobhist_add")) actions.append(createPriceActionButton("Edit ✎", "edit", () => hjOpenForm(h)));
                    if (hrHasRight("hr_jobhist_delete")) actions.append(createPriceActionButton("Delete", "delete", () => hjConfirm(h, false)));
                }
                if (actions.childElementCount) anyActions = true; else actions.classList.add("hidden");
                row.append(
                    createPriceCell(effdate),
                    createPriceCell(job),
                    createPriceCell(dept),
                    createPriceCell(h.salary == null ? "" : hrMoney.format(Number(h.salary)), "hr-salary"),
                    createPriceStatusCell(h.is_deleted),
                    createPriceCell(fmtStamp(h.stamp), "price-history-stamp"),
                    actions
                );
                return row;
            }));
            hrEl("hrHistoryActionHeader").classList.toggle("hidden", !anyActions);
        } catch (err) {
            if (requestId !== hjRequest) return;
            console.error("Load job history error:", err);
            hjStateRow(body, "Unable to connect to the server.");
        }
    }

    function hjOpenForm(row) {
        const editing = Boolean(row);
        if (!hjEmp || !hrHasRight("hr_jobhist_add")) return;
        const withCurrent = (list, codeKey, textKey, current) => {
            const opts = list.map(x => [x[codeKey], `${x[codeKey]} - ${x[textKey]}`]);
            if (current && !opts.some(o => o[0] === current)) opts.unshift([current, current]);
            return opts;
        };
        hrOpenForm({
            title: editing ? "Edit Job History" : "Add Job History",
            subtitle: editing ? "To edit job history details, fill out the following." : "To add job history details, fill out the following.",
            submit: editing ? "Update" : "Save",
            fields: [
                { name: "empno", label: "Employee Number", readonly: true, full: true },
                { name: "effdate", label: "Effective Date", type: "date" },
                { name: "salary", label: "Salary", type: "number", step: "0.01", min: "0.01", placeholder: "00,000.00" },
                { name: "jobcode", label: "Job", type: "select", placeholder: "Select job", options: withCurrent(hjLookup.jobs, "jobcode", "jobdesc", row && row.jobcode) },
                { name: "deptcode", label: "Department", type: "select", placeholder: "Select department", options: withCurrent(hjLookup.depts, "deptcode", "deptname", row && row.deptcode) }
            ],
            values: { ...(row || {}), empno: hjEmp.empno },
            ctx: { kind: "jobhist", empno: hjEmp.empno, editing: editing ? hrDate(row.effdate) : null }
        });
    }

    function hjConfirm(row, restore) {
        hrOpenConfirm({
            title: `${restore ? "Restore" : "Delete"} job history?`,
            desc: restore ? "This job history will become Active again." : "This will be marked Inactive. You can restore it later.",
            restore,
            url: API + "/employee/" + hrEnc(hjEmp.empno) + "/jobhistory/" + hrEnc(hrDate(row.effdate)) + (restore ? "/restore" : ""),
            done: () => loadJobHistory()
        });
    }

    // ---- HR event wiring ----
    hrEl("hrTabs").addEventListener("click", event => {
        const btn = event.target.closest("[data-hr-tab]");
        if (!btn || btn.dataset.hrTab === hrTab) return;
        hrTab = btn.dataset.hrTab;
        document.querySelectorAll("[data-hr-tab]").forEach(b => {
            b.classList.toggle("active", b.dataset.hrTab === hrTab);
            b.setAttribute("aria-selected", String(b.dataset.hrTab === hrTab));
        });
        hrEl("hrSearch").value = "";
        hrEl("hrStatus").value = "active";
        updateStatusFilter("hrStatusFilter", "active", { active: 0, inactive: 0, all: 0 });
        hrEl("hrTableBody").replaceChildren();
        clearTimeout(hrTimer);
        loadHr(1);
    });
    hrEl("hrSearch").addEventListener("input", () => {
        clearTimeout(hrTimer);
        hrTimer = setTimeout(() => loadHr(1), 300);
    });
    hrEl("hrStatusFilter").addEventListener("click", event => {
        const btn = event.target.closest("[data-status]");
        if (!btn) return;
        hrEl("hrStatus").value = btn.dataset.status;
        updateStatusFilter("hrStatusFilter", btn.dataset.status);
        clearTimeout(hrTimer);
        loadHr(1);
    });
    hrEl("hrPrev").addEventListener("click", () => loadHr(hrPage - 1));
    hrEl("hrNext").addEventListener("click", () => loadHr(hrPage + 1));
    hrEl("hrAddBtn").addEventListener("click", () => hrOpenEntityForm(HR_TABS[hrTab]));

    hrEl("closeHrFormBtn").addEventListener("click", closeHrForm);
    hrEl("hrFormModal").addEventListener("click", e => { if (e.target === hrEl("hrFormModal")) closeHrForm(); });
    hrEl("confirmHrActionBtn").addEventListener("click", submitHrConfirm);
    hrEl("cancelHrActionBtn").addEventListener("click", closeHrConfirm);
    hrEl("closeHrActionBtn").addEventListener("click", closeHrConfirm);
    hrEl("hrActionModal").addEventListener("click", e => { if (e.target === hrEl("hrActionModal")) closeHrConfirm(); });
    hrEl("closeHrHistoryBtn").addEventListener("click", closeJobHistory);
    hrEl("hrHistoryModal").addEventListener("click", e => { if (e.target === hrEl("hrHistoryModal")) closeJobHistory(); });
    hrEl("hrHistoryAddBtn").addEventListener("click", () => hjOpenForm());
    hrEl("closeHrProfileBtn").addEventListener("click", closeEmployeeProfile);
    hrEl("hrProfileModal").addEventListener("click", e => { if (e.target === hrEl("hrProfileModal")) closeEmployeeProfile(); });
    hrEl("hrProfileEditBtn").addEventListener("click", () => {
        const employee = hrProfileEmployee;
        if (!employee || !hrHasRight(HR_TABS.employee.rights.edit)) return;
        closeEmployeeProfile();
        hrOpenEntityForm(HR_TABS.employee, employee);
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !hrEl("hrProfileModal").classList.contains("hidden")) closeEmployeeProfile();
    });
    document.querySelectorAll("[data-hist-status]").forEach(btn => btn.addEventListener("click", () => {
        hjStatus = btn.dataset.histStatus;
        loadJobHistory();
    }));

    // USER MANAGEMENT: small UI helpers

    // Show a success/error banner above the users table (or hide it when text is empty)
    function showUserManagementFeedback(text, isError) {
        userManagementFeedback.textContent = text;
        userManagementFeedback.classList.toggle("hidden", !text);
        userManagementFeedback.classList.toggle("error", Boolean(isError));
        userManagementFeedback.classList.toggle("success", Boolean(text) && !isError);
    }

    // Build a <td> with safe text content 
    function createUserCell(text, className) {
        const cell = document.createElement("td");
        if (className) cell.className = className;
        cell.textContent = text || "";
        return cell;
    }

    // Build an action button (Approve, Block, Edit...). The action and user id
    // are stored in data-* attributes and handled by one delegated click listener.
    function createUserAction(label, action, userId, variant) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "user-action-btn" + (variant ? " " + variant : "");
        button.dataset.userAction = action;
        button.dataset.userId = userId;
        button.textContent = label;
        return button;
    }

      // Format a number as dollars, e.g. 1234 -> "$1,234"
      const doll = v => "$" + Number(v || 0).toLocaleString();
    function fmtStamp(value) {
        const stamp = String(value || "").trim();
        if (!stamp) return "";
        const match = stamp.match(/^(ADD|EDIT|DELETE|RESTORE)\s+(.+?)\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i);
        if (match) {
            const [, action, actor, year, month, day, hour, minute, meridiem] = match;
            const hour24 = Number(hour) % 12 + (meridiem.toUpperCase() === "PM" ? 12 : 0);
            const date = new Date(`${year}-${month}-${day}T${String(hour24).padStart(2, "0")}:${minute}:00+08:00`);
            if (!Number.isNaN(date.getTime())) {
                const labels = { ADD: "CREATED", EDIT: "EDITED", DELETE: "DELETED", RESTORE: "RESTORED" };
                const displayActor = ["authenticator", "service_role", "postgres"].includes(actor.toLowerCase())
                    ? "system"
                    : actor;
                return `${labels[action.toUpperCase()]} ${displayActor}\n${date.toLocaleString()}`;
            }
        }

        const labels = { ADD: "CREATED", EDIT: "EDITED", DELETE: "DELETED", RESTORE: "RESTORED" };
        const action = stamp.match(/^(ADD|EDIT|DELETE|RESTORE)\s+/i);
        if (action) {
            const verb = labels[action[1].toUpperCase()];
            return stamp.replace(/^(ADD|EDIT|DELETE|RESTORE)\s+/i, `${verb} `);
        }
        const date = new Date(stamp);
        return Number.isNaN(date.getTime()) ? stamp : date.toLocaleString();
    }

    // Build a <td> containing a colored status badge (active / inactive / blocked / pending)
    function statusCell(status) {
    const s = String(status || "active").toLowerCase();
    const td = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "status-badge " + (["blocked", "inactive", "active"].includes(s) ? s : "pending");
    badge.textContent = s.charAt(0).toUpperCase() + s.slice(1);
    td.append(badge);
    return td;
}


    // DATA TABLES (customers, sales)
    // (Human Resources has its own tabbed module above)

        const TABLE_PAGES = {
        customers: {
            endpoint: "/customer",
            body: "customersTableBody",
            cols: [
                "custno", "custname", "address", "payterm",
                c => statusCell(c.is_deleted ? "inactive" : "active"),
                ["stamp", fmtStamp],
                
            ]
        },
        };
        
    // Tracks which table pages have already been loaded successfully
    const tablePagesLoaded = {};

    // Replace a table body with a single full-width message row (Loading / error / empty)
    function setTableState(tbody, text, colSpan) {
        const row = document.createElement("tr");
        const cell = createUserCell(text, "users-table-state");
        cell.colSpan = colSpan;
        row.append(cell);
        tbody.replaceChildren(row);
    }

    // Fetch rows for a table page and render them using its column config
    async function loadTablePage(page) {
        const cfg = TABLE_PAGES[page];
        const tbody = document.getElementById(cfg.body);
        setPageEmptyState(page, false);
        setTableState(tbody, "Loading...", cfg.cols.length);
        try {
            const res = await fetch(API + cfg.endpoint, {
                headers: { Authorization: "Bearer " + sessionStorage.getItem("access_token") }
            });
            const data = await res.json();
            if (!res.ok) {
                tablePagesLoaded[page] = false;
                setTableState(tbody, data.error || "Unable to load data.", cfg.cols.length);
                return;
            }
            tablePagesLoaded[page] = true;
            if (!data.rows || !data.rows.length) {
                if (cfg.emptyState) {
                    tbody.replaceChildren();
                    setPageEmptyState(page, true);
                    return;
                }
                setTableState(tbody, "No records found.", cfg.cols.length);
                return;
            }
            // Build one <tr> per record, one <td> per configured column
            tbody.replaceChildren(...data.rows.map((item, index) => {
                const tr = document.createElement("tr");
                cfg.cols.forEach(col => {
                    if (typeof col === "function") { tr.append(col(item, index)); return; }
                    const [key, fmt] = Array.isArray(col) ? col : [col, null];
                    const value = item[key];
                    const displayValue = fmt ? fmt(value) : key === "stamp" ? fmtStamp(value) : value;
                    tr.append(createUserCell(displayValue, key === "stamp" ? "stamp-cell" : ""));
                });
                return tr;
            }));
        } catch (err) {
            console.error("Load " + page + " error:", err);
            tablePagesLoaded[page] = false;
            setTableState(tbody, "Unable to connect to the server.", cfg.cols.length);
        }
    }

    function canUseSalesRight() {
        return currentUserModules.has(4) && currentUserRights.has("sales_add");
    }

    function hasSalesRight(right) {
        return currentUserModules.has(4) && currentUserRights.has(right);
    }

    function salesRowButton(label, variant, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "user-action-btn" + (variant ? " " + variant : "");
        button.textContent = label;
        button.addEventListener("click", onClick);
        return button;
    }

    const PAYMENT_LABELS = {
        unpaid: "Unpaid", partial: "Partial", overdue: "Overdue", paid: "Paid", overpaid: "Overpaid"
    };

    // Pill with a coloured dot, e.g. "• Overdue"
    function paymentPill(status) {
        const pill = document.createElement("span");
        pill.className = "payment-pill " + status;
        pill.textContent = PAYMENT_LABELS[status] || status;
        return pill;
    }

    // Payment column (active sales only): status pill and a short note such
    // as "66% paid" or "Due in 18 days". Inactive sales show a dash.
    function salePaymentCell(sale) {
        const cell = document.createElement("td");
        cell.className = "sale-payment-cell";
        if (sale.is_deleted || !sale.payment_status) {
            cell.textContent = "—";
            cell.classList.add("payment-none");
            return cell;
        }
        const line = document.createElement("div");
        line.className = "payment-line";
        line.append(paymentPill(sale.payment_status));
        if (sale.payment_note) {
            const note = document.createElement("span");
            note.className = "payment-note";
            note.textContent = sale.payment_note;
            line.append(note);
        }
        cell.append(line);
        return cell;
    }

    // Grey when settled, red when money is owed, blue when overpaid (credit)
    function balanceClass(sale) {
        if (sale.is_deleted) return "";
        if (sale.balance > 0) return "balance-due";
        if (sale.balance < 0) return "balance-credit";
        return "balance-zero";
    }

    let salesPaymentFilter = "all";

    // Mirrors the server: admins, or anyone granted "sales_restore"
    function canRestoreSale() {
        return currentUserModules.has(4) &&
            (["admin", "superadmin"].includes(currentUserRole) || currentUserRights.has("sales_restore"));
    }

    function salesColumnCount() {
        return 10;
    }

    async function loadSales(page) {
        const requestNo = ++salesRequest;
        const tbody = document.getElementById("salesTableBody");
        const search = document.getElementById("salesSearch").value.trim();
        document.getElementById("newSaleBtn").classList.toggle("hidden", !canUseSalesRight());
        setTableState(tbody, "Loading...", salesColumnCount());
        try {
            const status = document.getElementById("salesStatus").value;
            const params = new URLSearchParams({ search, status, payment: salesPaymentFilter, page: String(page) });
            const response = await fetch(API + "/sales?" + params, { headers: customerHeaders() });
            const data = await response.json();
            if (requestNo !== salesRequest) return;
            if (!response.ok) {
                tablePagesLoaded.sales = false;
                return setTableState(tbody, data.error || "Unable to load sales.", salesColumnCount());
            }

            tablePagesLoaded.sales = true;
            updateStatusFilter("salesStatusFilter", status, data.counts);
            salesPage = data.page || 1;
            const pages = Math.max(Math.ceil((data.total || 0) / (data.pageSize || 20)), 1);
            document.getElementById("salesPageInfo").textContent = `Page ${salesPage} of ${pages}`;
            document.getElementById("salesPrev").disabled = salesPage <= 1;
            document.getElementById("salesNext").disabled = salesPage >= pages;
            document.getElementById("salesListToolbar").classList.toggle("hidden", pages <= 1);
            if (salesPage !== page && data.total > 0) return loadSales(pages);
            if (!data.rows || !data.rows.length) return setTableState(tbody, "No sales found.", salesColumnCount());

            tbody.replaceChildren(...data.rows.map(sale => {
                const row = document.createElement("tr");
                row.classList.toggle("inactive-row", Boolean(sale.is_deleted));
                row.append(
                    createUserCell(sale.transno),
                    createUserCell(sale.salesdate),
                    createUserCell(sale.customer_name),
                    createUserCell(sale.salesperson_name),
                    createUserCell(formatMoney(sale.sale_total || 0)),
                    createUserCell(formatMoney(sale.balance || 0), balanceClass(sale)),
                    statusCell(sale.is_deleted ? "inactive" : "active"),
                    salePaymentCell(sale),
                    createUserCell(fmtStamp(sale.stamp), `stamp-cell${sale.is_deleted ? " inactive-stamp-cell" : ""}`)
                );
                const action = document.createElement("td");
                action.className = "user-actions-cell";
                if (sale.is_deleted) {
                    // Inactive sales only offer Restore
                    if (canRestoreSale()) {
                        action.append(salesRowButton("Restore", "restore", () => openSaleAction(sale, "restore")));
                    }
                } else {
                    // Payment is highlighted while money is owed
                    action.append(salesRowButton("Payment", sale.balance > 0 ? "payment-due" : "payment-settled",
                        () => openSalePayments(sale)));
                    if (hasSalesRight("sales_detail_view")) {
                        action.append(salesRowButton("Details", "", () => openSaleDetails(sale)));
                    }
                    if (hasSalesRight("sales_delete")) {
                        action.append(salesRowButton("Delete", "disapprove", () => openSaleAction(sale, "delete")));
                    }
                }
                row.append(action);
                return row;
            }));
        } catch (error) {
            if (requestNo !== salesRequest) return;
            console.error("Load sales error:", error);
            tablePagesLoaded.sales = false;
            setTableState(tbody, "Unable to connect to the server.", salesColumnCount());
            showConnectionError("sales", () => loadSales(page));
        }
    }

    async function openSaleModal() {
        if (!canUseSalesRight()) return;
        const modal = document.getElementById("saleModal");
        const message = document.getElementById("saleMessage");
        const submit = document.getElementById("saleSubmitBtn");
        message.textContent = "";
        submit.disabled = true;
        document.getElementById("saleForm").reset();
        document.getElementById("saleTransNo").value = "";
        const now = new Date();
        document.getElementById("saleDate").value =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        modal.classList.remove("hidden");

        try {
            const response = await fetch(API + "/sales/options", { headers: customerHeaders() });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || "Unable to load sale options.";
                return;
            }
            saleOptions = data;
            document.getElementById("saleTransNo").value = data.nextTransNo;
            const customerSelect = document.getElementById("saleCustomer");
            const employeeSelect = document.getElementById("saleEmployee");
            customerSelect.replaceChildren(new Option("Select a customer", ""));
            employeeSelect.replaceChildren(new Option("Select a salesperson", ""));
            data.customers.forEach(customer => customerSelect.add(new Option(
                `${customer.custno} - ${customer.custname}`, customer.custno
            )));
            data.employees.forEach(employee => employeeSelect.add(new Option(
                `${employee.firstname} ${employee.lastname} (${employee.empno})`.trim(), employee.empno
            )));
            if (!data.customers.length || !data.employees.length) {
                message.textContent = "An active customer and salesperson are required to create a sale.";
                return;
            }
            submit.disabled = false;
        } catch (error) {
            console.error("Load sale options error:", error);
            message.textContent = "Unable to connect to the server.";
        }
    }

    document.getElementById("saleForm").addEventListener("submit", async event => {
        event.preventDefault();
        if (!saleOptions || !canUseSalesRight()) return;
        const submit = document.getElementById("saleSubmitBtn");
        const message = document.getElementById("saleMessage");
        submit.disabled = true;
        message.textContent = "";
        try {
            const response = await fetch(API + "/sales", {
                method: "POST",
                headers: customerHeaders(),
                body: JSON.stringify({
                    transno: document.getElementById("saleTransNo").value,
                    salesdate: document.getElementById("saleDate").value,
                    custno: document.getElementById("saleCustomer").value,
                    empno: document.getElementById("saleEmployee").value
                })
            });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || "Unable to create sale.";
                return;
            }
            document.getElementById("saleModal").classList.add("hidden");
            document.getElementById("salesStatus").value = "active";
            updateStatusFilter("salesStatusFilter", "active");
            salesPaymentFilter = "all";
            document.querySelectorAll("#salesPaymentFilter [data-payment]").forEach(button => {
                button.classList.toggle("active", button.dataset.payment === "all");
                button.setAttribute("aria-pressed", String(button.dataset.payment === "all"));
            });
            tablePagesLoaded.sales = false;
            await loadSales(1);
        } catch (error) {
            console.error("Create sale error:", error);
            message.textContent = "Unable to connect to the server.";
        } finally {
            submit.disabled = false;
        }
    });

    document.getElementById("newSaleBtn").addEventListener("click", openSaleModal);
    document.getElementById("closeSaleBtn").addEventListener("click", () =>
        document.getElementById("saleModal").classList.add("hidden"));
    document.getElementById("saleModal").addEventListener("click", event => {
        if (event.target === document.getElementById("saleModal")) {
            document.getElementById("saleModal").classList.add("hidden");
        }
    });
    document.getElementById("salesSearch").addEventListener("input", () => {
        clearTimeout(salesTimer);
        salesTimer = setTimeout(() => loadSales(1), 300);
    });
    document.getElementById("salesStatusFilter").addEventListener("click", event => {
        const button = event.target.closest("[data-status]");
        if (!button) return;
        document.getElementById("salesStatus").value = button.dataset.status;
        updateStatusFilter("salesStatusFilter", button.dataset.status);
        loadSales(1);
    });
    document.getElementById("salesPaymentFilter").addEventListener("click", event => {
        const chip = event.target.closest("[data-payment]");
        if (!chip) return;
        salesPaymentFilter = chip.dataset.payment;
        document.querySelectorAll("#salesPaymentFilter [data-payment]").forEach(button => {
            const selected = button === chip;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        loadSales(1);
    });
    document.getElementById("salesPrev").addEventListener("click", () => loadSales(salesPage - 1));
    document.getElementById("salesNext").addEventListener("click", () => loadSales(salesPage + 1));

    // =====================================================================
    // SALE DETAILS (line items)
    // The unit price is never typed in: the server returns each product's
    // latest price on or before the sale date. Line Total = Qty x Unit Price,
    // and the sale Total is the sum of the active line totals.
    // =====================================================================
    const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
    const formatMoney = amount => amount == null ? "No price" : moneyFormat.format(Number(amount));
    const formatQuantity = quantity => Number(quantity).toLocaleString("en-US", { maximumFractionDigits: 2 });
    const isAdminRole = () => ["admin", "superadmin"].includes(currentUserRole);

    let activeSale = null;            // sale header whose details are open
    let activeLineStatus = "active";
    let saleLinesRequest = 0;
    let editingLine = null;           // line being edited; null while adding
    let lineProducts = [];            // products (with unit price as of the sale date) for the form
    let lineProductsRequest = 0;
    let pendingLineAction = null;

    function setSaleLinesState(message) {
        const row = document.createElement("tr");
        const cell = createPriceCell(message, "price-history-state");
        cell.colSpan = 7;
        row.append(cell);
        document.getElementById("saleLinesBody").replaceChildren(row);
        document.getElementById("saleLinesActionHeader").classList.add("hidden");
    }

    function openSaleDetails(sale) {
        if (!hasSalesRight("sales_detail_view")) return;
        activeSale = { transno: sale.transno, salesdate: sale.salesdate, is_deleted: false };
        activeLineStatus = "active";
        document.getElementById("saleDetailsTitle").textContent = `Sale Details - ${sale.transno}`;
        document.getElementById("saleDetailsSubtitle").textContent = sale.salesdate || "";
        document.getElementById("saleLinesTotal").textContent = formatMoney(0);
        document.getElementById("addLineBtn").classList.add("hidden");
        document.getElementById("saleDetailsModal").classList.remove("hidden");
        loadSaleLines();
    }

    function closeSaleDetails() {
        saleLinesRequest += 1;
        closeLineItemModal();
        closeLineAction();
        activeSale = null;
        document.getElementById("saleDetailsModal").classList.add("hidden");
    }

    async function loadSaleLines() {
        if (!activeSale) return;
        const requestId = ++saleLinesRequest;
        const message = document.getElementById("saleDetailsMessage");
        message.textContent = "";
        setSaleLinesState("Loading line items...");
        try {
            const response = await fetch(
                API + "/sales/" + encodeURIComponent(activeSale.transno) + "/details?" +
                    new URLSearchParams({ status: activeLineStatus }),
                { headers: customerHeaders() }
            );
            const data = await response.json();
            if (requestId !== saleLinesRequest) return;
            if (!response.ok) {
                message.textContent = data.error || "Unable to load sale details.";
                setSaleLinesState(data.error || "Unable to load sale details.");
                return;
            }

            activeSale = data.sale;
            document.getElementById("saleDetailsSubtitle").textContent =
                [data.sale.salesdate, data.sale.custno, data.sale.customer_name].filter(Boolean).join(" - ");
            ["active", "inactive", "all"].forEach(status => {
                const button = document.querySelector(`[data-line-status="${status}"]`);
                button.textContent = `${status.charAt(0).toUpperCase()}${status.slice(1)} (${data.counts[status]})`;
                const isActive = activeLineStatus === status;
                button.classList.toggle("active", isActive);
                button.setAttribute("aria-pressed", String(isActive));
            });
            document.getElementById("saleLinesTotal").textContent = formatMoney(data.total);
            const saleIsActive = !data.sale.is_deleted;
            document.getElementById("addLineBtn").classList.toggle(
                "hidden", !saleIsActive || !hasSalesRight("sales_detail_add"));

            if (!data.rows.length) return setSaleLinesState("No line items found.");
            const rows = data.rows.map(line => createSaleLineRow(line, saleIsActive));
            document.getElementById("saleLinesBody").replaceChildren(...rows);
            const actionCells = rows.map(row => row.lastElementChild);
            actionCells.forEach(cell => cell.classList.toggle("hidden", !cell.childElementCount));
            document.getElementById("saleLinesActionHeader").classList.toggle(
                "hidden", !actionCells.some(cell => cell.childElementCount));
        } catch (error) {
            if (requestId !== saleLinesRequest) return;
            console.error("Load sale details error:", error);
            setSaleLinesState("Unable to connect to the server.");
        }
    }

    function createSaleLineRow(line, saleIsActive) {
        const row = document.createElement("tr");
        row.classList.toggle("inactive-row", Boolean(line.is_deleted));
        const actions = document.createElement("td");
        actions.className = "price-history-actions";
        if (saleIsActive) {
            if (line.is_deleted) {
                if (isAdminRole()) {
                    actions.append(createPriceActionButton("Restore", "restore", () => openLineAction(line, "restore")));
                }
            } else {
                if (hasSalesRight("sales_detail_edit")) {
                    actions.append(createPriceActionButton("Edit ✎", "edit", () => openLineItemModal(line)));
                }
                if (hasSalesRight("sales_detail_delete")) {
                    actions.append(createPriceActionButton("Delete", "delete", () => openLineAction(line, "delete")));
                }
            }
        }
        row.append(
            createPriceCell(lineProductLabel(line)),
            createPriceCell(formatQuantity(line.quantity), "numeric-cell"),
            createPriceCell(formatMoney(line.unitprice), "numeric-cell"),
            createPriceCell(formatMoney(line.line_total), "numeric-cell"),
            createPriceStatusCell(line.is_deleted),
            createPriceCell(fmtStamp(line.stamp), "price-history-stamp"),
            actions
        );
        return row;
    }

    function lineProductLabel(product, withUnit) {
        const label = product.description ? `${product.prodcode} - ${product.description}` : product.prodcode;
        return withUnit && product.unit ? `${label} (${product.unit})` : label;
    }

    // ----- Add / Edit Line Item -----

    async function openLineItemModal(line) {
        if (!activeSale || activeSale.is_deleted) return;
        if (!hasSalesRight(line ? "sales_detail_edit" : "sales_detail_add")) return;
        const requestId = ++lineProductsRequest;
        editingLine = line || null;
        const select = document.getElementById("lineProduct");
        const saveButton = document.getElementById("saveLineItemBtn");
        const message = document.getElementById("lineItemMessage");
        document.getElementById("lineItemForm").reset();
        message.textContent = "";
        document.getElementById("lineItemTitle").textContent = line ? "Edit Line Item" : "Add Line Item";
        saveButton.textContent = line ? "Update Line" : "Save Line";
        document.getElementById("lineTransNo").value = activeSale.transno;
        document.getElementById("lineQuantity").value = line ? String(Number(line.quantity)) : "1";
        document.getElementById("lineItemModal").classList.remove("hidden");

        if (line) {
            // The product is locked while editing; only the quantity can change.
            lineProducts = [line];
            select.replaceChildren(new Option(lineProductLabel(line, true), line.prodcode));
            select.disabled = true;
            saveButton.disabled = false;
            updateLinePriceHint();
            document.getElementById("lineQuantity").focus();
            return;
        }

        lineProducts = [];
        select.disabled = false;
        select.replaceChildren(new Option("Loading products...", ""));
        saveButton.disabled = true;
        updateLinePriceHint();
        try {
            const response = await fetch(
                API + "/sales/" + encodeURIComponent(activeSale.transno) + "/details/products",
                { headers: customerHeaders() }
            );
            const data = await response.json();
            if (requestId !== lineProductsRequest) return;
            if (!response.ok) {
                select.replaceChildren(new Option("Select a product", ""));
                message.textContent = data.error || "Unable to load products.";
                return;
            }
            lineProducts = data.products || [];
            select.replaceChildren(
                new Option("Select a product", ""),
                ...lineProducts.map(product => new Option(lineProductLabel(product, true), product.prodcode))
            );
            saveButton.disabled = false;
            updateLinePriceHint();
            select.focus();
        } catch (error) {
            if (requestId !== lineProductsRequest) return;
            console.error("Load line products error:", error);
            select.replaceChildren(new Option("Select a product", ""));
            message.textContent = "Unable to connect to the server.";
        }
    }

    function closeLineItemModal() {
        lineProductsRequest += 1;
        editingLine = null;
        lineProducts = [];
        document.getElementById("lineItemModal").classList.add("hidden");
        document.getElementById("lineItemForm").reset();
        document.getElementById("lineProduct").disabled = false;
        document.getElementById("lineItemMessage").textContent = "";
        document.getElementById("linePriceHint").textContent = "";
    }

    // "Current unit price as of sale date: $71,300.00 x 1 = $71,300.00"
    function updateLinePriceHint() {
        const hint = document.getElementById("linePriceHint");
        const prodcode = document.getElementById("lineProduct").value;
        const product = lineProducts.find(item => item.prodcode === prodcode);
        hint.classList.remove("warning");
        if (!product) {
            hint.textContent = prodcode || !lineProducts.length ? "" :
                "Select a product to see its unit price as of the sale date.";
            return;
        }
        if (product.unitprice == null) {
            hint.classList.add("warning");
            hint.textContent = `No price on or before the sale date (${activeSale ? activeSale.salesdate : ""}). Add one in Products first.`;
            return;
        }
        const quantityText = document.getElementById("lineQuantity").value.trim();
        const quantity = /^\d+$/.test(quantityText) ? Number(quantityText) : null;
        hint.textContent = `Current unit price as of sale date: ${formatMoney(product.unitprice)}` +
            (quantity && quantity >= 1
                ? ` x ${formatQuantity(quantity)} = ${formatMoney(Math.round(product.unitprice * quantity * 100) / 100)}`
                : "");
    }

    async function submitLineItem(event) {
        event.preventDefault();
        if (!activeSale) return;
        const message = document.getElementById("lineItemMessage");
        const saveButton = document.getElementById("saveLineItemBtn");
        const prodcode = editingLine ? editingLine.prodcode : document.getElementById("lineProduct").value;
        const quantity = document.getElementById("lineQuantity").value.trim();
        message.textContent = "";
        if (!prodcode) return void (message.textContent = "Select a product.");
        if (!/^\d+$/.test(quantity) || Number(quantity) < 1) {
            return void (message.textContent = "Quantity must be a whole number of at least 1.");
        }

        const isEditing = editingLine !== null;
        const base = API + "/sales/" + encodeURIComponent(activeSale.transno) + "/details";
        saveButton.disabled = true;
        try {
            const response = await fetch(isEditing ? base + "/" + encodeURIComponent(prodcode) : base, {
                method: isEditing ? "PUT" : "POST",
                headers: customerHeaders(),
                body: JSON.stringify(isEditing ? { quantity } : { prodcode, quantity })
            });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || "Unable to save line item.";
                return;
            }
            closeLineItemModal();
            await Promise.all([loadSaleLines(), loadSales(salesPage)]);
        } catch (error) {
            console.error("Save line item error:", error);
            message.textContent = "Unable to connect to the server.";
        } finally {
            saveButton.disabled = false;
        }
    }

    // ----- Delete / Restore Line Item -----

    function openLineAction(line, action) {
        if (!activeSale) return;
        if (action === "delete" && !hasSalesRight("sales_detail_delete")) return;
        if (action === "restore" && !isAdminRole()) return;
        pendingLineAction = { prodcode: line.prodcode, action };
        const isRestore = action === "restore";
        const label = `${lineProductLabel(line)} (Qty ${formatQuantity(line.quantity)})`;
        document.getElementById("lineActionTitle").textContent = isRestore ? "Restore line item?" : "Delete line item?";
        document.getElementById("lineActionDescription").textContent = isRestore
            ? `${label} will become Active again and count toward the sale total.`
            : `${label} will be marked Inactive and no longer counted in the sale total. You can restore it later.`;
        document.getElementById("lineActionMessage").textContent = "";
        const confirmButton = document.getElementById("confirmLineActionBtn");
        confirmButton.textContent = isRestore ? "Restore" : "Delete";
        confirmButton.classList.toggle("restore", isRestore);
        confirmButton.disabled = false;
        document.getElementById("lineActionModal").classList.remove("hidden");
    }

    function closeLineAction() {
        pendingLineAction = null;
        document.getElementById("lineActionModal").classList.add("hidden");
    }

    async function submitLineAction() {
        if (!pendingLineAction || !activeSale) return;
        const { prodcode, action } = pendingLineAction;
        const confirmButton = document.getElementById("confirmLineActionBtn");
        const message = document.getElementById("lineActionMessage");
        confirmButton.disabled = true;
        try {
            const path = API + "/sales/" + encodeURIComponent(activeSale.transno) + "/details/" +
                encodeURIComponent(prodcode) + (action === "restore" ? "/restore" : "");
            const response = await fetch(path, {
                method: action === "restore" ? "POST" : "DELETE",
                headers: customerHeaders()
            });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || `Unable to ${action} line item.`;
                return;
            }
            closeLineAction();
            await Promise.all([loadSaleLines(), loadSales(salesPage)]);
        } catch (error) {
            console.error("Line item " + action + " error:", error);
            message.textContent = "Unable to connect to the server.";
        } finally {
            confirmButton.disabled = false;
        }
    }

    const closeOnOverlay = (id, close) => document.getElementById(id).addEventListener("click", event => {
        if (event.target === event.currentTarget) close();
    });
    document.getElementById("closeSaleDetailsBtn").addEventListener("click", closeSaleDetails);
    closeOnOverlay("saleDetailsModal", closeSaleDetails);
    document.querySelectorAll("[data-line-status]").forEach(button => button.addEventListener("click", () => {
        activeLineStatus = button.dataset.lineStatus;
        loadSaleLines();
    }));
    document.getElementById("addLineBtn").addEventListener("click", () => openLineItemModal());
    document.getElementById("closeLineItemBtn").addEventListener("click", closeLineItemModal);
    document.getElementById("cancelLineItemBtn").addEventListener("click", closeLineItemModal);
    closeOnOverlay("lineItemModal", closeLineItemModal);
    document.getElementById("lineProduct").addEventListener("change", updateLinePriceHint);
    document.getElementById("lineQuantity").addEventListener("input", updateLinePriceHint);
    document.getElementById("lineItemForm").addEventListener("submit", submitLineItem);
    document.getElementById("confirmLineActionBtn").addEventListener("click", submitLineAction);
    document.getElementById("cancelLineActionBtn").addEventListener("click", closeLineAction);
    document.getElementById("closeLineActionBtn").addEventListener("click", closeLineAction);
    closeOnOverlay("lineActionModal", closeLineAction);

    // ----- Delete / Restore Sale (soft delete; the database updates the stamp) -----

    let pendingSaleAction = null;

    function openSaleAction(sale, action) {
        if (action === "delete" && !hasSalesRight("sales_delete")) return;
        if (action === "restore" && !canRestoreSale()) return;
        pendingSaleAction = { transno: sale.transno, action };
        const isRestore = action === "restore";
        const label = [sale.transno, sale.customer_name].filter(Boolean).join(" - ");
        document.getElementById("saleActionTitle").textContent = isRestore ? "Restore sale?" : "Delete sale?";
        document.getElementById("saleActionDescription").textContent = isRestore
            ? `${label} will become Active again.`
            : `${label} will be marked Inactive. You can restore it later.`;
        document.getElementById("saleActionMessage").textContent = "";
        const confirmButton = document.getElementById("confirmSaleActionBtn");
        confirmButton.textContent = isRestore ? "Restore" : "Delete";
        confirmButton.classList.toggle("restore", isRestore);
        confirmButton.disabled = false;
        document.getElementById("saleActionModal").classList.remove("hidden");
    }

    function closeSaleAction() {
        pendingSaleAction = null;
        document.getElementById("saleActionModal").classList.add("hidden");
    }

    async function submitSaleAction() {
        if (!pendingSaleAction) return;
        const { transno, action } = pendingSaleAction;
        const confirmButton = document.getElementById("confirmSaleActionBtn");
        const message = document.getElementById("saleActionMessage");
        confirmButton.disabled = true;
        message.textContent = "";
        try {
            const response = await fetch(
                API + "/sales/" + encodeURIComponent(transno) + (action === "restore" ? "/restore" : ""),
                { method: action === "restore" ? "POST" : "DELETE", headers: customerHeaders() }
            );
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || `Unable to ${action} sale.`;
                return;
            }
            closeSaleAction();
            await loadSales(salesPage);
        } catch (error) {
            console.error("Sale " + action + " error:", error);
            message.textContent = "Unable to connect to the server.";
        } finally {
            confirmButton.disabled = false;
        }
    }

    document.getElementById("confirmSaleActionBtn").addEventListener("click", submitSaleAction);
    document.getElementById("cancelSaleActionBtn").addEventListener("click", closeSaleAction);
    document.getElementById("closeSaleActionBtn").addEventListener("click", closeSaleAction);
    closeOnOverlay("saleActionModal", closeSaleAction);

    // =====================================================================
    // PAYMENT DETAILS (balance per transaction)
    // Balance = sale Total - sum of active payments. PAID when nothing is owed.
    // =====================================================================
    let activePaymentSale = null;
    let paymentSaleInfo = null; // { transno, balance, next_orno, is_deleted } from the last load

    // Recording payments uses the "Edit Sale" right (there are no separate payment rights)
    const canRecordPayment = sale => Boolean(sale) && !sale.is_deleted && hasSalesRight("sales_edit");
    let activePaymentStatus = "active";
    let salePaymentsRequest = 0;

    function setSalePaymentsState(message) {
        const row = document.createElement("tr");
        const cell = createPriceCell(message, "price-history-state");
        cell.colSpan = 5;
        row.append(cell);
        document.getElementById("salePaymentsBody").replaceChildren(row);
    }

    function openSalePayments(sale) {
        if (!currentUserModules.has(4)) return;
        activePaymentSale = sale.transno;
        activePaymentStatus = "active";
        document.getElementById("salePaymentsTitle").textContent = `Payment Details - ${sale.transno}`;
        document.getElementById("salePaymentsSubtitle").textContent = sale.salesdate || "";
        ["salePaymentsTotal", "salePaymentsPaid", "salePaymentsBalance"].forEach(id =>
            document.getElementById(id).textContent = formatMoney(0));
        document.getElementById("salePaymentsBadge").classList.add("hidden");
        paymentSaleInfo = null;
        document.getElementById("addPaymentBtn").classList.add("hidden");
        document.getElementById("salePaymentsModal").classList.remove("hidden");
        loadSalePayments();
    }

    function closeSalePayments() {
        salePaymentsRequest += 1;
        activePaymentSale = null;
        paymentSaleInfo = null;
        closePaymentForm();
        document.getElementById("salePaymentsModal").classList.add("hidden");
    }

    // ----- Add Payment -----

    function openPaymentForm() {
        if (!canRecordPayment(paymentSaleInfo)) return;
        const fullyPaid = paymentSaleInfo.balance <= 0;
        document.getElementById("paymentForm").reset();
        document.getElementById("paymentFormMessage").textContent = "";
        document.getElementById("paymentTransNo").value = paymentSaleInfo.transno;
        document.getElementById("paymentOrNo").value = paymentSaleInfo.next_orno;
        document.getElementById("paymentDate").value = manilaTodayValue();
        document.getElementById("paymentDate").max = manilaTodayValue();
        const amount = document.getElementById("paymentAmount");
        amount.max = fullyPaid ? "" : paymentSaleInfo.balance.toFixed(2);
        document.getElementById("paymentBalanceHint").textContent = fullyPaid
            ? "" : `Remaining balance: ${formatMoney(paymentSaleInfo.balance)}`;
        // A fully paid sale shows the notice and cannot take a new payment
        document.getElementById("paymentFullyPaid").classList.toggle("hidden", !fullyPaid);
        ["paymentOrNo", "paymentDate", "paymentAmount"].forEach(id =>
            document.getElementById(id).disabled = fullyPaid);
        document.getElementById("savePaymentBtn").disabled = fullyPaid;
        document.getElementById("paymentFormModal").classList.remove("hidden");
        if (!fullyPaid) amount.focus();
    }

    function closePaymentForm() {
        document.getElementById("paymentFormModal").classList.add("hidden");
        document.getElementById("paymentFormMessage").textContent = "";
    }

    // Today's date in Manila as YYYY-MM-DD (used for the default and latest payment date)
    function manilaTodayValue() {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
    }

    async function submitPaymentForm(event) {
        event.preventDefault();
        if (!canRecordPayment(paymentSaleInfo)) return;
        const message = document.getElementById("paymentFormMessage");
        const saveButton = document.getElementById("savePaymentBtn");
        const orno = document.getElementById("paymentOrNo").value.trim().toUpperCase();
        const paydate = document.getElementById("paymentDate").value;
        const amountText = document.getElementById("paymentAmount").value.trim();
        const amount = Number(amountText);
        message.textContent = "";

        // Same rules as the server, checked first for quick feedback
        if (!orno || !paydate || !amountText) {
            return void (message.textContent = "OR number, payment date, and amount are required.");
        }
        if (!/^OR\d{6}$/.test(orno)) {
            return void (message.textContent = "OR number must be OR followed by 6 digits (e.g. OR000166).");
        }
        if (paydate > manilaTodayValue()) return void (message.textContent = "The payment date cannot be in the future.");
        if (!/^\d+(\.\d{1,2})?$/.test(amountText) || amount <= 0) {
            return void (message.textContent = "Amount must be greater than 0 with up to two decimal places.");
        }
        if (amount > paymentSaleInfo.balance) {
            return void (message.textContent =
                `Amount cannot exceed the remaining balance of ${formatMoney(paymentSaleInfo.balance)}.`);
        }

        saveButton.disabled = true;
        try {
            const response = await fetch(
                API + "/sales/" + encodeURIComponent(paymentSaleInfo.transno) + "/payments",
                { method: "POST", headers: customerHeaders(), body: JSON.stringify({ orno, paydate, amount: amountText }) }
            );
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || "Unable to record payment.";
                return;
            }
            closePaymentForm();
            // Refresh the payments table, Total/Balance summary and the Sales list row
            await Promise.all([loadSalePayments(), loadSales(salesPage)]);
        } catch (error) {
            console.error("Record payment error:", error);
            message.textContent = "Unable to connect to the server.";
        } finally {
            saveButton.disabled = paymentSaleInfo ? paymentSaleInfo.balance <= 0 : false;
        }
    }

    async function loadSalePayments() {
        if (!activePaymentSale) return;
        const requestId = ++salePaymentsRequest;
        const message = document.getElementById("salePaymentsMessage");
        message.textContent = "";
        setSalePaymentsState("Loading payments...");
        try {
            const response = await fetch(
                API + "/sales/" + encodeURIComponent(activePaymentSale) + "/payments?" +
                    new URLSearchParams({ status: activePaymentStatus }),
                { headers: customerHeaders() }
            );
            const data = await response.json();
            if (requestId !== salePaymentsRequest) return;
            if (!response.ok) {
                message.textContent = data.error || "Unable to load payments.";
                setSalePaymentsState(data.error || "Unable to load payments.");
                return;
            }

            document.getElementById("salePaymentsSubtitle").textContent =
                [data.sale.salesdate, data.sale.custno, data.sale.customer_name].filter(Boolean).join(" - ");
            ["active", "inactive", "all"].forEach(status => {
                const button = document.querySelector(`[data-payment-status="${status}"]`);
                button.textContent = `${status.charAt(0).toUpperCase()}${status.slice(1)} (${data.counts[status]})`;
                const isActive = activePaymentStatus === status;
                button.classList.toggle("active", isActive);
                button.setAttribute("aria-pressed", String(isActive));
            });
            document.getElementById("salePaymentsTotal").textContent = formatMoney(data.total);
            document.getElementById("salePaymentsPaid").textContent = formatMoney(data.paid);
            document.getElementById("salePaymentsBalance").textContent = formatMoney(data.balance);
            paymentSaleInfo = {
                transno: data.sale.transno,
                balance: data.balance,
                next_orno: data.next_orno || "",
                is_deleted: Boolean(data.sale.is_deleted)
            };
            document.getElementById("addPaymentBtn").classList.toggle("hidden", !canRecordPayment(paymentSaleInfo));
            const badge = document.getElementById("salePaymentsBadge");
            badge.className = "payment-pill " + data.payment_status;
            badge.textContent = PAYMENT_LABELS[data.payment_status] || data.payment_status;
            badge.title = data.payment_note || "";
            badge.classList.toggle("hidden", Boolean(data.sale.is_deleted));

            if (!data.rows.length) return setSalePaymentsState("No payments found.");
            document.getElementById("salePaymentsBody").replaceChildren(...data.rows.map(payment => {
                const row = document.createElement("tr");
                row.classList.toggle("inactive-row", Boolean(payment.is_deleted));
                row.append(
                    createPriceCell(payment.orno),
                    createPriceCell(payment.paydate),
                    createPriceCell(formatMoney(payment.amount), "numeric-cell"),
                    createPriceStatusCell(payment.is_deleted),
                    createPriceCell(fmtStamp(payment.stamp), "price-history-stamp")
                );
                return row;
            }));
        } catch (error) {
            if (requestId !== salePaymentsRequest) return;
            console.error("Load payments error:", error);
            setSalePaymentsState("Unable to connect to the server.");
        }
    }

    document.getElementById("addPaymentBtn").addEventListener("click", openPaymentForm);
    document.getElementById("closePaymentFormBtn").addEventListener("click", closePaymentForm);
    closeOnOverlay("paymentFormModal", closePaymentForm);
    document.getElementById("paymentForm").addEventListener("submit", submitPaymentForm);
    document.getElementById("closeSalePaymentsBtn").addEventListener("click", closeSalePayments);
    closeOnOverlay("salePaymentsModal", closeSalePayments);
    document.querySelectorAll("[data-payment-status]").forEach(button => button.addEventListener("click", () => {
        activePaymentStatus = button.dataset.paymentStatus;
        loadSalePayments();
    }));

    // =====================================================================
    // REPORTS
    // One config per report drives the tab, title, columns and rows. Each
    // tab is shown only to users with that report's right (admins see all).
    // Print and Save as PDF both open the browser print dialog; the print
    // stylesheet hides everything except #reportPrintArea.
    // =====================================================================
    const reportStatusBadge = (status, label) => {
        const badge = document.createElement("span");
        badge.className = "status-badge " + status;
        badge.textContent = label;
        return badge;
    };
    const blankDate = value => value || "—";
    const employeeReportColumns = [
        { label: "Emp No" }, { label: "Last Name" }, { label: "First Name" },
        { label: "Gender" }, { label: "Birth Date" }, { label: "Hire Date" }
    ];
    const employeeReportCells = e => [e.empno, e.lastname, e.firstname, e.gender, e.birthdate, e.hiredate];

    const REPORTS = {
        "top-customers": {
            right: "reports_top_customers",
            title: "Top Customers by Sales",
            subtitle: "Total sales per customer from active sales, highest first.",
            endpoint: "/reports/top-customers",
            dateFilters: true,
            empty: "No sales data for this period.",
            columns: [{ label: "Rank" }, { label: "Cust No" }, { label: "Customer Name" }, { label: "Total Sales", numeric: true, money: true }],
            cells: c => [c.rank, c.custno, c.custname, formatMoney(c.total_sales)]
        },
        "top-products": {
            right: "reports_top_products",
            title: "Top Products by Sales Amount",
            subtitle: "Quantity sold and sales amount per product from active sales, highest amount first.",
            endpoint: "/reports/top-products",
            dateFilters: true,
            empty: "No sales data for this period.",
            columns: [{ label: "Rank" }, { label: "PR Code" }, { label: "Description" },
                { label: "Qty Sold", numeric: true, quantity: true }, { label: "Sales Amount", numeric: true, money: true }],
            cells: p => [p.rank, p.prodcode, p.description, formatQuantity(p.qty_sold), formatMoney(p.sales_amount)]
        },
        "top-sales": {
            right: "reports_top_sales",
            title: "Top Sales",
            subtitle: "Active sales ranked by sale total, highest first.",
            endpoint: "/reports/top-sales",
            dateFilters: true,
            empty: "No sales data for this period.",
            columns: [{ label: "Rank" }, { label: "Trans No" }, { label: "Sales Date" }, { label: "Customer" },
                { label: "Employee" }, { label: "Total", numeric: true, money: true }],
            cells: s => [
                s.rank, s.transno, s.salesdate,
                s.custname ? `${s.custno} - ${s.custname}` : s.custno,
                s.employee_name ? `${s.empno} - ${s.employee_name}` : s.empno,
                formatMoney(s.total)
            ]
        },
        "product-master-list": {
            right: "reports_product_master_list",
            title: "Product Master List (Current Price)",
            subtitle: "Active products with their latest price as of today.",
            endpoint: "/reports/product-master-list",
            empty: "No products found.",
            columns: [{ label: "PR Code" }, { label: "Description" }, { label: "Unit" }, { label: "Current Price", numeric: true, money: true }],
            cells: p => [p.prodcode, p.description, p.unit, formatMoney(p.current_price)]
        },
        "active-employees": {
            right: "reports_active_employees",
            title: "Active Employees (Not Separated)",
            subtitle: "Employees with no separation date.",
            endpoint: "/reports/active-employees",
            empty: "No active employees found.",
            columns: employeeReportColumns,
            cells: employeeReportCells
        },
        "all-employees": {
            right: "reports_all_employees",
            title: "All Employees (Including Separated)",
            subtitle: "Every employee, with separation date and status.",
            endpoint: "/reports/all-employees",
            empty: "No employees found.",
            columns: [...employeeReportColumns, { label: "Sep Date" }, { label: "Status" }],
            cells: e => [
                ...employeeReportCells(e),
                blankDate(e.sepdate),
                e.status === "separated" ? reportStatusBadge("separated", "Separated") : reportStatusBadge("active", "Active")
            ]
        },
        "employee-jobhistory": {
            right: "reports_employee_jobhist",
            title: "Employee Job History",
            subtitle: "Job history entries of the selected employee, newest first.",
            empty: "No job history found for this employee.",
            columns: [{ label: "Effective Date" }, { label: "Job" }, { label: "Department" }, { label: "Salary", numeric: true, money: true }],
            cells: h => [
                h.effdate,
                h.jobdesc ? `${h.jobcode} - ${h.jobdesc}` : h.jobcode,
                h.deptname ? `${h.deptcode} - ${h.deptname}` : h.deptcode,
                formatMoney(h.salary)
            ]
        }
    };

    let activeReport = null;
    let reportRequest = 0;
    let reportEmployeesLoaded = false;

    const canOpenReport = key => currentUserModules.has(5) && (isAdminRole() || currentUserRights.has(REPORTS[key].right));

    function setReportState(message, columnCount) {
        const row = document.createElement("tr");
        const cell = createUserCell(message, "users-table-state");
        cell.colSpan = columnCount || 1;
        row.append(cell);
        document.getElementById("reportTableBody").replaceChildren(row);
    }

    function setReportActionsEnabled(enabled) {
        document.getElementById("reportPrintBtn").disabled = !enabled;
        document.getElementById("reportPdfBtn").disabled = !enabled;
    }

    // Called each time the Reports page is shown, so reports are always fresh.
    function openReports() {
        reportEmployeesLoaded = false;
        const allowed = Object.keys(REPORTS).filter(canOpenReport);
        document.querySelectorAll("[data-report]").forEach(tab =>
            tab.classList.toggle("hidden", !allowed.includes(tab.dataset.report)));
        if (!allowed.length) {
            activeReport = null;
            document.getElementById("reportTitle").textContent = "Reports";
            document.getElementById("reportSubtitle").textContent = "";
            document.getElementById("reportTableHead").replaceChildren();
            document.getElementById("reportEmployeeFilter").classList.add("hidden");
            setReportActionsEnabled(false);
            setReportState("You do not have access to any reports.");
            return;
        }
        selectReport(allowed.includes(activeReport) ? activeReport : allowed[0]);
    }

    function selectReport(key) {
        if (!REPORTS[key] || !canOpenReport(key)) return;
        activeReport = key;
        const report = REPORTS[key];
        document.querySelectorAll("[data-report]").forEach(tab => {
            const selected = tab.dataset.report === key;
            tab.classList.toggle("active", selected);
            tab.setAttribute("aria-selected", String(selected));
        });
        document.getElementById("reportTitle").textContent = report.title;
        document.getElementById("reportSubtitle").textContent = report.subtitle;
        document.getElementById("reportTableHead").replaceChildren(createReportHeaderRow(report));
        const isJobHistory = key === "employee-jobhistory";
        document.getElementById("reportEmployeeFilter").classList.toggle("hidden", !isJobHistory);
        document.getElementById("reportDateFilters").classList.toggle("hidden", !report.dateFilters);
        document.getElementById("reportFilterError").textContent = "";
        if (isJobHistory) {
            loadReportEmployees();
            loadJobHistoryReport();
        } else {
            loadReport();
        }
    }

    function createReportHeaderRow(report) {
        const row = document.createElement("tr");
        row.append(...report.columns.map(column => {
            const th = document.createElement("th");
            th.textContent = column.label;
            if (column.numeric) th.className = "numeric-cell";
            if (column.money) th.classList.add("money-column");
            if (column.quantity) th.classList.add("quantity-column");
            return th;
        }));
        return row;
    }

    function renderReportRows(report, rows) {
        if (!rows.length) {
            setReportState(report.empty, report.columns.length);
            return;
        }
        document.getElementById("reportTableBody").replaceChildren(...rows.map(item => {
            const row = document.createElement("tr");
            report.cells(item).forEach((value, index) => {
                const td = document.createElement("td");
                if (report.columns[index].numeric) td.className = "numeric-cell";
                if (report.columns[index].money) td.classList.add("money-column");
                if (report.columns[index].quantity) td.classList.add("quantity-column");
                if (value instanceof Node) td.append(value);
                else td.textContent = value == null ? "" : value;
                row.append(td);
            });
            return row;
        }));
    }

    async function fetchReport(path, report, requestId) {
        setReportActionsEnabled(false);
        setReportState("Loading...", report.columns.length);
        try {
            const response = await fetch(API + path, { headers: customerHeaders() });
            const data = await response.json();
            if (requestId !== reportRequest) return null;
            if (!response.ok) {
                setReportState(data.error || "Unable to load report.", report.columns.length);
                return null;
            }
            return data;
        } catch (error) {
            if (requestId !== reportRequest) return null;
            console.error("Load report error:", error);
            setReportState("Unable to connect to the server.", report.columns.length);
            return null;
        }
    }

    async function loadReport() {
        const report = REPORTS[activeReport];
        const requestId = ++reportRequest;
        let path = report.endpoint;
        if (report.dateFilters) {
            const filters = readReportFilters();
            if (filters.error) {
                setReportActionsEnabled(false);
                setReportState(filters.error, report.columns.length);
                return;
            }
            path += "?" + new URLSearchParams({ from: filters.from, to: filters.to, top: String(filters.top) });
            // The period and Top N appear under the title, so they are printed too
            document.getElementById("reportSubtitle").textContent =
                `${report.subtitle} Period: ${describePeriod(filters)} · Top ${filters.top}`;
        }
        const data = await fetchReport(path, report, requestId);
        if (!data) return;
        renderReportRows(report, data.rows || []);
        setReportActionsEnabled(true);
    }

    // Reads and checks From / To / Top N. Returns { from, to, top } or { error }.
    function readReportFilters() {
        const fromInput = document.getElementById("reportFrom");
        const toInput = document.getElementById("reportTo");
        const topInput = document.getElementById("reportTop");
        const from = fromInput.value;
        const to = toInput.value;
        const topText = topInput.value.trim();
        let error = "";
        // A partly typed date leaves value empty but marks the input invalid
        if (fromInput.validity.badInput) error = "Enter a valid From date.";
        else if (toInput.validity.badInput) error = "Enter a valid To date.";
        else if (from && to && from > to) error = "The From date must be on or before the To date.";
        else if (!/^\d+$/.test(topText) || Number(topText) < 1 || Number(topText) > 100) {
            error = "Top N must be a whole number from 1 to 100.";
        }
        fromInput.classList.toggle("invalid", error.includes("From"));
        toInput.classList.toggle("invalid", error.includes("To date"));
        topInput.classList.toggle("invalid", error.startsWith("Top N"));
        document.getElementById("reportFilterError").textContent = error;
        return error ? { error } : { from, to, top: Number(topText) };
    }

    function describePeriod({ from, to }) {
        if (from && to) return `${from} to ${to}`;
        if (from) return `from ${from}`;
        if (to) return `up to ${to}`;
        return "all dates";
    }

    let reportTopTimer;
    const reloadFilteredReport = () => {
        if (activeReport && REPORTS[activeReport].dateFilters) loadReport();
    };
    document.getElementById("reportFrom").addEventListener("change", reloadFilteredReport);
    document.getElementById("reportTo").addEventListener("change", reloadFilteredReport);
    document.getElementById("reportTop").addEventListener("input", () => {
        clearTimeout(reportTopTimer);
        reportTopTimer = setTimeout(reloadFilteredReport, 400);
    });

    async function loadReportEmployees() {
        if (reportEmployeesLoaded) return;
        const select = document.getElementById("reportEmployee");
        const selected = select.value;
        try {
            const response = await fetch(API + "/reports/employee-jobhistory/employees", { headers: customerHeaders() });
            const data = await response.json();
            if (!response.ok) return;
            reportEmployeesLoaded = true;
            select.replaceChildren(
                new Option("Select an employee", ""),
                ...(data.employees || []).map(e =>
                    new Option(`${e.empno} - ${e.firstname || ""} ${e.lastname || ""}`.trim(), e.empno))
            );
            // Keep the previous choice if that employee is still listed
            select.value = (data.employees || []).some(e => e.empno === selected) ? selected : "";
            if (select.value !== selected && activeReport === "employee-jobhistory") loadJobHistoryReport();
        } catch (error) {
            console.error("Load report employees error:", error);
        }
    }

    async function loadJobHistoryReport() {
        const report = REPORTS["employee-jobhistory"];
        const select = document.getElementById("reportEmployee");
        const empno = select.value;
        const requestId = ++reportRequest;
        if (!empno) {
            document.getElementById("reportSubtitle").textContent = report.subtitle;
            setReportActionsEnabled(false);
            setReportState("Select an employee to view job history.", report.columns.length);
            return;
        }
        const data = await fetchReport("/reports/employee-jobhistory/" + encodeURIComponent(empno), report, requestId);
        if (!data) return;
        const e = data.employee;
        document.getElementById("reportSubtitle").textContent =
            `${e.empno} - ${e.firstname || ""} ${e.lastname || ""}`.trim();
        renderReportRows(report, data.rows || []);
        setReportActionsEnabled(true);
    }

    // Print and Save as PDF share the print view. The document title becomes
    // the default PDF file name, so it is set to the report name and date.
    function printReport() {
        if (!activeReport) return;
        const now = new Date();
        const stamp = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
        document.getElementById("reportPrintMeta").textContent = `Hope, Inc. ERP · Generated ${stamp}`;
        const originalTitle = document.title;
        const datePart = now.toISOString().slice(0, 10);
        document.title = `${document.getElementById("reportTitle").textContent} ${datePart}`;
        const restore = () => {
            document.title = originalTitle;
            window.removeEventListener("afterprint", restore);
        };
        window.addEventListener("afterprint", restore);
        window.print();
    }

    document.getElementById("reportTabs").addEventListener("click", event => {
        const tab = event.target.closest("[data-report]");
        if (tab) selectReport(tab.dataset.report);
    });
    document.getElementById("reportEmployee").addEventListener("change", loadJobHistoryReport);
    document.getElementById("reportPrintBtn").addEventListener("click", printReport);
    document.getElementById("reportPdfBtn").addEventListener("click", printReport);

    // =====================================================================
    // AUDIT LOG (superadmin only; the server enforces this too)
    // =====================================================================
    const AUDIT_TABLE_LABELS = {
        app_users: "User Accounts", customer: "Customer", product: "Product", pricehist: "Price History",
        sales: "Sales", salesdetail: "Sale Detail", payment: "Payment", employee: "Employee",
        jobhistory: "Job History", job: "Job", department: "Department"
    };
    const AUDIT_ACTION_CLASSES = { ADD: "add", EDIT: "edit", DELETE: "delete", RESTORE: "restore" };
    const AUDIT_VISIBLE_CHANGES = 3; // more than this are tucked into "Show N more"
    const auditDateTime = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "numeric", minute: "2-digit", second: "2-digit"
    });
    let auditPage = 1;
    let auditRequest = 0;
    let auditTablesLoaded = false;

    function auditValue(value) {
        if (value === null || value === undefined || value === "") return "—";
        if (typeof value === "object") return JSON.stringify(value);
        return String(value);
    }

    function auditChangeLine(change, action) {
        const line = document.createElement("div");
        line.className = "audit-change";
        const field = document.createElement("span");
        field.className = "audit-field";
        field.textContent = change.field + ": ";
        line.append(field);
        if (action !== "ADD") {
            const oldValue = document.createElement("span");
            oldValue.className = "audit-old";
            oldValue.textContent = auditValue(change.old);
            line.append(oldValue, " → ");
        }
        const newValue = document.createElement("span");
        newValue.className = "audit-new";
        newValue.textContent = auditValue(change.new);
        line.append(newValue);
        return line;
    }

    function auditChangesCell(row) {
        const cell = document.createElement("td");
        cell.className = "audit-changes";
        if (!row.changes.length) {
            cell.textContent = "No field changes";
            cell.classList.add("audit-muted");
            return cell;
        }
        row.changes.slice(0, AUDIT_VISIBLE_CHANGES).forEach(change => cell.append(auditChangeLine(change, row.action)));
        const rest = row.changes.slice(AUDIT_VISIBLE_CHANGES);
        if (rest.length) {
            const more = document.createElement("details");
            const summary = document.createElement("summary");
            summary.textContent = `Show ${rest.length} more`;
            more.append(summary, ...rest.map(change => auditChangeLine(change, row.action)));
            cell.append(more);
        }
        return cell;
    }

    function auditActionCell(action) {
        const cell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "audit-action " + (AUDIT_ACTION_CLASSES[action] || "");
        badge.textContent = action;
        cell.append(badge);
        return cell;
    }

    function readAuditFilters() {
        const from = document.getElementById("auditFrom").value;
        const to = document.getElementById("auditTo").value;
        const error = from && to && from > to ? "The From date must be on or before the To date." : "";
        document.getElementById("auditFilterError").textContent = error;
        return error ? null : {
            table: document.getElementById("auditTable").value,
            action: document.getElementById("auditAction").value,
            from, to
        };
    }

    async function loadAuditLog(page) {
        if (currentUserRole !== "superadmin") return;
        const tbody = document.getElementById("auditTableBody");
        const filters = readAuditFilters();
        if (!filters) return setTableState(tbody, "Fix the date range to view the audit log.", 6);
        const requestId = ++auditRequest;
        setTableState(tbody, "Loading...", 6);
        try {
            const params = new URLSearchParams({ ...filters, page: String(page) });
            const response = await fetch(API + "/admin/audit-log?" + params, { headers: customerHeaders() });
            const data = await response.json();
            if (requestId !== auditRequest) return;
            if (!response.ok) return setTableState(tbody, data.error || "Unable to load the audit log.", 6);

            if (!auditTablesLoaded) {
                const select = document.getElementById("auditTable");
                select.append(...data.tables.map(table => new Option(AUDIT_TABLE_LABELS[table] || table, table)));
                auditTablesLoaded = true;
            }
            auditPage = data.page;
            const pages = Math.max(Math.ceil(data.total / data.pageSize), 1);
            if (page > pages && data.total > 0) return loadAuditLog(pages);
            document.getElementById("auditPageInfo").textContent = `Page ${data.page} of ${pages} · ${data.total} entries`;
            document.getElementById("auditPrev").disabled = data.page <= 1;
            document.getElementById("auditNext").disabled = data.page >= pages;
            document.getElementById("auditListToolbar").classList.toggle("hidden", pages <= 1);
            if (!data.rows.length) return setTableState(tbody, "No audit entries match these filters.", 6);

            tbody.replaceChildren(...data.rows.map(row => {
                const tr = document.createElement("tr");
                tr.append(
                    createUserCell(auditDateTime.format(new Date(row.action_at)), "audit-time"),
                    createUserCell(AUDIT_TABLE_LABELS[row.table_name] || row.table_name),
                    auditActionCell(row.action),
                    createUserCell(row.record_key || "—", "audit-key"),
                    auditChangesCell(row),
                    createUserCell(row.action_by || "—")
                );
                return tr;
            }));
        } catch (error) {
            if (requestId !== auditRequest) return;
            console.error("Load audit log error:", error);
            setTableState(tbody, "Unable to connect to the server.", 6);
        }
    }

    ["auditTable", "auditAction", "auditFrom", "auditTo"].forEach(id =>
        document.getElementById(id).addEventListener("change", () => loadAuditLog(1)));
    document.getElementById("auditResetBtn").addEventListener("click", () => {
        ["auditTable", "auditAction", "auditFrom", "auditTo"].forEach(id => document.getElementById(id).value = "");
        loadAuditLog(1);
    });
    document.getElementById("auditPrev").addEventListener("click", () => loadAuditLog(auditPage - 1));
    document.getElementById("auditNext").addEventListener("click", () => loadAuditLog(auditPage + 1));

    function setPageEmptyState(page, isEmpty) {
        const cfg = TABLE_PAGES[page];
        if (!cfg.emptyState) return;
        document.getElementById(cfg.emptyState).classList.toggle("hidden", !isEmpty);
        document.getElementById(cfg.body).closest("table").classList.toggle("hidden", isEmpty);
    }

  
    // USER MANAGEMENT TABLE

    // Render the users table. Handles filtering, sorting, status badges,
    // and decides which action buttons each row gets.
    function renderUsers(users) {
        usersTableBody.replaceChildren();
        usersById = new Map(users.map(user => [user.id, user]));
        // Superadmins see everyone; admins don't see deleted users or superadmins
        const visibleUsers = (currentUserRole === "superadmin"
            ? users
            : users.filter(user => !user.is_deleted && String(user.role).toLowerCase() !== "superadmin")).slice();
        // Sort by role (superadmin, admin, user), then newest first
        const roleOrder = { superadmin: 0, admin: 1, user: 2 };
        visibleUsers.sort((a, b) => {
            const roleA = roleOrder[String(a.role || "user").toLowerCase()] ?? 3;
            const roleB = roleOrder[String(b.role || "user").toLowerCase()] ?? 3;
            return roleA - roleB || new Date(b.created_at) - new Date(a.created_at);
        });

        // Empty state
        if (!visibleUsers.length) {
            const row = document.createElement("tr");
            const cell = createUserCell("No user accounts found.", "users-table-state");
            cell.colSpan = 5;
            row.append(cell);
            usersTableBody.append(row);
            return;
        }

        visibleUsers.forEach(user => {
            const row = document.createElement("tr");
            const role = String(user.role || "user").toLowerCase();
            const profileStatus = String(user.status || "").toLowerCase();
            // is_active may arrive as boolean, string, or number, so normalise it
            const active = user.is_active === true || user.is_active === "true" || user.is_active === 1;
            const inactive = user.is_active === false || user.is_active === "false" || user.is_active === 0;
            // Work out the single status label to display, in priority order:
            // Deleted > Disapproved > Blocked > Inactive > Active > Pending
            const status = user.is_deleted
                ? { label: "Deleted", className: "blocked" }
                : profileStatus === "rejected"
                    ? { label: "Disapproved", className: "blocked" }
                    : user.is_blocked
                        ? { label: "Blocked", className: "blocked" }
                           : (profileStatus === "inactive" || (profileStatus === "approved" && inactive))
                            ? { label: "Inactive", className: "inactive" }
                            : (profileStatus === "approved" && active)
                                ? { label: "Active", className: "active" }
                                : { label: "Pending", className: "pending" };
                                
            // Display name: first+last name, else a prettified version of the email prefix
            const emailName = [user.first_name, user.last_name].filter(Boolean).join(" ") ||
                (user.email || "").split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, char => char.toUpperCase()) ||
                "User";
            row.append(createUserCell(emailName, "user-name-cell"));
            row.append(createUserCell(user.email, "user-email-cell"));

            // Role badge cell
            const roleCell = document.createElement("td");
            const roleClasses = {
            superadmin: "superadmin-role",
            admin: "admin-role"
            };

            const roleBadge = document.createElement("span");
            roleBadge.className = "role-badge " + (roleClasses[role] || "user-role");
            roleBadge.textContent = role === "superadmin" ? "Superadmin" : role.charAt(0).toUpperCase() + role.slice(1);
            roleCell.append(roleBadge);
            row.append(roleCell);

            // Status badge cell (note: shadows the outer statusCell() helper inside this loop only)
            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = "status-badge " + status.className;
            statusBadge.textContent = status.label;
            statusCell.append(statusBadge);
            row.append(statusCell);

            // Actions cell - buttons depend on the target's status and the viewer's role
            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "user-actions-cell";
            // Only superadmins can manage admins/superadmins; admins can manage regular users
            const canManageTarget = currentUserRole === "superadmin" || !["admin", "superadmin"].includes(role);
            const requiresApproval = status.label === "Pending";
            if (canManageTarget && requiresApproval && !user.is_blocked && !user.is_deleted) {
                // New registrations awaiting review
                actions.append(createUserAction("Approve", "approve", user.id, "approve"));
                actions.append(createUserAction("Disapprove", "disapprove", user.id, "disapprove"));
            } else if (canManageTarget && status.label === "Blocked" && !user.is_deleted) {
                actions.append(createUserAction("Unblock", "unblock", user.id));
            } else if (canManageTarget && status.label === "Active" && user.id !== sessionStorage.getItem("user_id")) {
                // Can't block yourself
                actions.append(createUserAction("Block", "block", user.id, "danger"));
            }
            // Rights + Edit are available for any non-deleted, manageable user
            if (canManageTarget && status.label !== "Deleted"){
                actions.append(createUserAction("Rights", "rights", user.id)); 
                actions.append(createUserAction("Edit ✎", "edit", user.id, "edit"));
        }
            actionsCell.append(actions);
            row.append(actionsCell);
            usersTableBody.append(row);
        });
    }

    // Fetch all users from the admin endpoint and render them
    async function loadUsers() {
        usersTableBody.replaceChildren();
        // Temporary "Loading users..." row
        const row = document.createElement("tr");
        const cell = createUserCell("Loading users...", "users-table-state");
        cell.colSpan = 5;
        row.append(cell);
        usersTableBody.append(row);
        showUserManagementFeedback("", false);
        try {
            const response = await fetch(API + "/admin/users", {
                headers: { Authorization: "Bearer " + sessionStorage.getItem("access_token") }
            });
            const data = await response.json();
            if (!response.ok) {
                usersLoaded = false;
                showUserManagementFeedback(data.error || "Unable to load users.", true);
                usersTableBody.replaceChildren();
                return;
            }
            usersLoaded = true;
            renderUsers(data.users);
        } catch (error) {
            console.error("Load users error:", error);
            usersLoaded = false;
            showUserManagementFeedback("Unable to connect to the server.", true);
            usersTableBody.replaceChildren();
        }
    }

    // Perform a status action (approve / disapprove / block / unblock) on a user,
    // then reload the table and show the server's message.
    async function updateUserStatus(action, userId) {
        // Find the clicked button so it can be disabled while the request runs
        const button = [...usersTableBody.querySelectorAll("[data-user-action]")].find(candidate =>
            candidate.dataset.userId === userId && candidate.dataset.userAction === action
        );
        if (button) button.disabled = true;
        showUserManagementFeedback("", false);
        try {
            const response = await fetch(API + "/admin/users/" + encodeURIComponent(userId) + "/" + action, {
                method: "POST",
                headers: { Authorization: "Bearer " + sessionStorage.getItem("access_token") }
            });
            const data = await response.json();
            if (!response.ok) {
                showUserManagementFeedback(data.error || "Unable to update user.", true);
                if (button) button.disabled = false;
                return;
            }
            usersLoaded = false;
            await loadUsers();
            showUserManagementFeedback(data.message || "User updated.", false);
        } catch (error) {
            console.error("Update user error:", error);
            showUserManagementFeedback("Unable to connect to the server.", true);
            if (button) button.disabled = false;
        }
    }

    // Fill a role <select>. Superadmins can assign any role; admins can only assign "user".
    function populateRoleSelect(select, selectedRole) {
        select.replaceChildren();
        const roles = currentUserRole === "superadmin" ? ["user", "admin", "superadmin"] : ["user"];
        roles.forEach(role => {
            const option = document.createElement("option");
            option.value = role;
            option.textContent = role === "superadmin" ? "Superadmin" : role.charAt(0).toUpperCase() + role.slice(1);
            select.append(option);
        });
        select.value = String(selectedRole || "user").toLowerCase();
    }

  
    // EDIT USER MODAL

    // Open the edit modal pre-filled with the selected user's data
    function openEditUserModal(userId) {
        const user = usersById.get(userId);
        if (!user) {
            showUserManagementFeedback("Unable to find that user. Refresh the list and try again.", true);
            return;
        }
        const form = document.getElementById("editUserForm");
        form.dataset.userId = userId; // remember which user is being edited
        document.getElementById("editUserFirstName").value = user.first_name || "";
        document.getElementById("editUserLastName").value = user.last_name || "";
        document.getElementById("editUserEmail").value = user.email || "";
        populateRoleSelect(document.getElementById("editUserRole"), user.role);
        // Derive the status dropdown value from the user's flags
        const status = user.is_blocked
            ? "blocked"
            : user.status === "rejected"
                ? "disapproved"
                : user.is_active === false || user.is_active === "false" || user.is_active === 0
                    ? "inactive"
                    : user.is_active && user.status === "approved"
                        ? "active"
                        : "pending";
        document.getElementById("editUserStatus").value = status;
        document.getElementById("editUserEmailError").textContent = "";
        const message = document.getElementById("editUserMessage");
        message.textContent = "";
        message.className = "form-message";
        editUserModal.classList.remove("hidden");
    }

    function closeEditUserModal() {
        editUserModal.classList.add("hidden");
    }

    // Validate the edit form and send the changes with a PUT request
    async function saveEditedUser(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const email = document.getElementById("editUserEmail").value.trim();
        const emailError = document.getElementById("editUserEmailError");
        const message = document.getElementById("editUserMessage");
        emailError.textContent = "";
        if (!isValidEmail(email)) {
            emailError.textContent = "Enter a valid email address.";
            return;
        }
        const submit = document.getElementById("editUserSubmitBtn");
        submit.disabled = true; // prevent double submission
        try {
            const response = await fetch(API + "/admin/users/" + encodeURIComponent(form.dataset.userId), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + sessionStorage.getItem("access_token")
                },
                body: JSON.stringify({
                    firstName: document.getElementById("editUserFirstName").value.trim(),
                    lastName: document.getElementById("editUserLastName").value.trim(),
                    email,
                    role: document.getElementById("editUserRole").value,
                    status: document.getElementById("editUserStatus").value
                })
            });
            const data = await response.json();
            if (!response.ok) {
                message.textContent = data.error || "Unable to update user.";
                message.className = "form-message error";
                return;
            }
            closeEditUserModal();
            usersLoaded = false;
            await loadUsers();
            showUserManagementFeedback(data.message || "User account updated.", false);
        } catch (error) {
            console.error("Edit user error:", error);
            message.textContent = "Unable to connect to the server.";
            message.className = "form-message error";
        } finally {
            submit.disabled = false;
        }
    }

    // Return from the dashboard to the public landing page
    function navigateToLanding() {
        dashboardView.classList.add("hidden");
        landingView.classList.remove("hidden");
        window.scrollTo(0, 0);
    }

    // Clear all dashboard state (used on login and logout) so the next
    // user never sees leftover data; always returns to the dashboard home.
    function resetDashboardState() {
    pageDataCache.clear();
    customerLastRequestedAt = 0;
    customerRequest += 1;
    productRequest += 1;
    hrRequest += 1;
    customerPage = 1;
    productPage = 1;
    hrPage = 1;
    customerEl("customersTableBody").replaceChildren();
    document.getElementById("productsTableBody").replaceChildren();
    document.getElementById("hrTableBody").replaceChildren();
    document.getElementById("hrTableHead").replaceChildren();
    setCustomerEmptyState(false);
    setProductEmptyState(false);
    document.getElementById("hrListToolbar").classList.add("hidden");
    Object.keys(tablePagesLoaded).forEach(page => {
        tablePagesLoaded[page] = false;
        document.getElementById(TABLE_PAGES[page].body).replaceChildren();
        setPageEmptyState(page, false);
    });
    usersLoaded = false;
    usersById = new Map();
    usersTableBody.replaceChildren();
    showUserManagementFeedback("", false);
    closeAddUserModal();
    closeEditUserModal();
    clearDashboardHome();
    showDashboardPage("dashboard");   // always start on the dashboard home
    }

    // FORM VALIDATION HELPERS

    // Mark a field invalid and show its error message
    function setFieldError(inputId, errorId, msg) {
        document.getElementById(inputId).classList.add("invalid");
        document.getElementById(inputId).classList.remove("valid");
        document.getElementById(errorId).textContent = msg;
    }

    // Remove invalid styling and the error message
    function clearFieldError(inputId, errorId) {
        document.getElementById(inputId).classList.remove("invalid");
        document.getElementById(errorId).textContent = "";
    }

    // Mark a field as valid (green state)
    function setFieldValid(inputId, errorId) {
        document.getElementById(inputId).classList.remove("invalid");
        document.getElementById(inputId).classList.add("valid");
        document.getElementById(errorId).textContent = "";
    }

    // Clear errors and valid styling for a whole group of fields
    function clearErrors(fields) {
        fields.forEach(f => {
            clearFieldError(f.input, f.error);
            document.getElementById(f.input).classList.remove("valid");
        });
    }

    // Simple email format check (something@something.tld)
    const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);


    // EVENT LISTENERS
 
    // Landing page buttons open the auth modal on the right screen
    document.getElementById("navSignInBtn").addEventListener("click", () => openModal(signInScreen));
    document.getElementById("heroSignInBtn").addEventListener("click", () => openModal(signInScreen));
    document.getElementById("navRegisterBtn").addEventListener("click", () => openModal(registerScreen));
    document.getElementById("heroRegisterBtn").addEventListener("click", () => openModal(registerScreen));

    // Closing the modal during the forced first-login password step logs the user out
    closeModalBtn.addEventListener("click", () => {

        if (firstLoginMode) {
            post("/logout", {}, sessionStorage.getItem("access_token")).catch(() => {});
            clearSession();
            firstLoginMode = false;
        }
        closeModal();
    });
    // Click on the dark overlay, or press Escape, also closes the modal
    authModalOverlay.addEventListener("click", e => { if (e.target === authModalOverlay) closeModalBtn.click(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeModalBtn.click(); });

    // "Continue with Google": the server sends the browser to Google (via Supabase),
    // which returns to this page with the session in the URL hash (see finishGoogleSignIn).
    function startGoogleSignIn() {
        window.location.href = API + "/auth/google?redirect_to=" + encodeURIComponent(window.location.origin + "/");
    }
    document.getElementById("googleBtnSignIn").addEventListener("click", startGoogleSignIn);
    document.getElementById("googleBtnRegister").addEventListener("click", startGoogleSignIn);
    // Collapse / expand the dashboard sidebar
    document.getElementById("sidebarToggleBtn").addEventListener("click", () => dashboardView.querySelector(".dash-sidebar").classList.toggle("collapsed"));

    // On phones and tablets the sidebar slides over the page, so it starts closed
    // and closes again after picking a page or tapping outside it
    const smallScreen = window.matchMedia("(max-width: 900px)");
    const dashSidebar = document.getElementById("dashSidebar");
    const closeSidebarOnSmallScreen = () => { if (smallScreen.matches) dashSidebar.classList.add("collapsed"); };
    closeSidebarOnSmallScreen();
    // Resizing: close it when the screen becomes small, show it again on desktop
    smallScreen.addEventListener("change", () => dashSidebar.classList.toggle("collapsed", smallScreen.matches));
    dashSidebar.addEventListener("click", e => { if (e.target.closest("[data-dashboard-page]")) closeSidebarOnSmallScreen(); });
    dashboardView.querySelector(".dash-content").addEventListener("click", closeSidebarOnSmallScreen);

    // Logout: ask first, then tell the server, clear local session data and
    // state, and return to the landing page
    const logoutModal = document.getElementById("logoutConfirmModal");
    const confirmLogoutBtn = document.getElementById("confirmLogoutBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    function openLogoutConfirm() {
        confirmLogoutBtn.disabled = false;
        confirmLogoutBtn.textContent = "Log out";
        logoutModal.classList.remove("hidden");
        document.getElementById("cancelLogoutBtn").focus(); // safe default for Enter
    }

    function closeLogoutConfirm() {
        if (confirmLogoutBtn.disabled) return; // already logging out
        logoutModal.classList.add("hidden");
        logoutBtn.focus();
    }

    async function logOut() {
        confirmLogoutBtn.disabled = true;
        confirmLogoutBtn.textContent = "Logging out...";
        const token = sessionStorage.getItem("access_token");
        await post("/logout", {}, token).catch(() => {});
        clearSession();
        currentUserRole = "user";
        resetDashboardState();
        logoutModal.classList.add("hidden");
        confirmLogoutBtn.disabled = false;
        navigateToLanding();
    }

    logoutBtn.addEventListener("click", openLogoutConfirm);
    confirmLogoutBtn.addEventListener("click", logOut);
    document.getElementById("cancelLogoutBtn").addEventListener("click", closeLogoutConfirm);
    document.getElementById("closeLogoutConfirmBtn").addEventListener("click", closeLogoutConfirm);
    logoutModal.addEventListener("click", event => { if (event.target === logoutModal) closeLogoutConfirm(); });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !logoutModal.classList.contains("hidden")) closeLogoutConfirm();
    });

    // Sidebar buttons switch dashboard pages
    document.querySelectorAll("[data-dashboard-page]").forEach(b =>b.addEventListener("click", () => showDashboardPage(b.dataset.dashboardPage)));
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !dashboardView.classList.contains("hidden") &&
            !customerEl("customersView").classList.contains("hidden") &&
            Date.now() - customerLastRequestedAt > 30000) {
            loadCustomers(customerPage);
        }
    });

    // One delegated click handler for every action button in the users table
    usersTableBody.addEventListener("click", event => {
    const button = event.target.closest("[data-user-action]");
    if (!button) return;
    const action = button.dataset.userAction;
    const userId = button.dataset.userId;

    if (action === "edit") {
        openEditUserModal(userId);
    } else if (action === "rights") {
        // openRightsModal is defined in the IIFE further below and exposed on window
        const u = usersById.get(userId) || {};
        const name = [u.first_name, u.last_name].filter(Boolean).join(" ") || u.email || "";
        window.openRightsModal(userId, name);
    } else {
        // approve / disapprove / block / unblock
        updateUserStatus(action, userId);
    }
});

    // Add User modal 
    // Open with a blank form and clear any old messages
    document.getElementById("addUserBtn").addEventListener("click", () => {
        document.getElementById("addUserForm").reset();
        populateRoleSelect(document.getElementById("addUserRole"), "user");
        document.getElementById("addUserMessage").textContent = "";
        document.getElementById("addUserMessage").className = "form-message";
        document.getElementById("addUserEmailError").textContent = "";
        document.getElementById("addUserPasswordError").textContent = "";
        addUserModal.classList.remove("hidden");
    });

    function closeAddUserModal() {
        addUserModal.classList.add("hidden");
    }

    document.getElementById("closeAddUserBtn").addEventListener("click", closeAddUserModal);
    addUserModal.addEventListener("click", event => {
        if (event.target === addUserModal) closeAddUserModal();
    });

    // Submit: validate email + temp password, then create the user via the admin API.
    // The new user will be forced to change this temporary password on first login.
    document.getElementById("addUserForm").addEventListener("submit", async event => {
        event.preventDefault();
        const email = document.getElementById("addUserEmail").value.trim();
        const tempPassword = document.getElementById("addUserPassword").value;
        const emailError = document.getElementById("addUserEmailError");
        const passwordError = document.getElementById("addUserPasswordError");
        const message = document.getElementById("addUserMessage");
        emailError.textContent = "";
        passwordError.textContent = "";
        message.textContent = "";
        if (!isValidEmail(email)) {
            emailError.textContent = "Enter a valid email address.";
            return;
        }
        if (tempPassword.length < 8) {
            passwordError.textContent = "Use at least 8 characters.";
            return;
        }

        const submit = document.getElementById("addUserSubmitBtn");
        submit.disabled = true;
        try {
            const result = await post("/admin/users", {
                firstName: document.getElementById("addUserFirstName").value.trim(),
                lastName: document.getElementById("addUserLastName").value.trim(),
                email,
                tempPassword,
                role: document.getElementById("addUserRole").value,
                status: document.getElementById("addUserStatus").value
            }, sessionStorage.getItem("access_token"));
            if (!result.ok) {
                message.textContent = result.data.error || "Unable to create user.";
                message.className = "form-message error";
                return;
            }
            closeAddUserModal();
            usersLoaded = false;
            await loadUsers();
            showUserManagementFeedback(result.data.message || "User created.", false);
        } catch (error) {
            console.error("Create user error:", error);
            message.textContent = "Unable to connect to the server.";
            message.className = "form-message error";
        } finally {
            submit.disabled = false;
        }
    });

    //  Edit User modal wiring 
    document.getElementById("closeEditUserBtn").addEventListener("click", closeEditUserModal);
    editUserModal.addEventListener("click", event => {
        if (event.target === editUserModal) closeEditUserModal();
    });
    document.getElementById("editUserForm").addEventListener("submit", saveEditedUser);

    // Links that toggle between the Sign In and Register screens
    document.getElementById("switchToRegisterLink").addEventListener("click", e => { e.preventDefault(); showScreen(registerScreen); });
    document.getElementById("switchToSignInLink").addEventListener("click", e => { e.preventDefault(); showScreen(signInScreen); });

    // "Forgot password?" starts the reset flow
    const forgotLink = document.getElementById("forgotPasswordLink");
    if (forgotLink) forgotLink.addEventListener("click", e => {
        e.preventDefault();
        showResetRequest();
    });

    // "Back to sign in" closes the reset screen and reopens sign-in
    const backLink = document.getElementById("backToSignInLink");
    if (backLink) backLink.addEventListener("click", e => { e.preventDefault(); closeModalBtn.click(); openModal(signInScreen); });

    // Show / Hide toggle on password inputs
    document.querySelectorAll(".toggle-password").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.target);
            input.type = input.type === "password" ? "text" : "password";
            btn.textContent = input.type === "password" ? "Show" : "Hide";
        });
    });

    // Clear a field's error as soon as the user starts typing in it
    [...signInFields, ...registerFields, ...resetFields].forEach(f => {
        const input = document.getElementById(f.input);
        if (input) input.addEventListener("input", () => clearFieldError(f.input, f.error));
    });

    // Reset code input: digits only, max 6 characters
    document.getElementById("resetCode").addEventListener("input", e => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6);
    });

    // "Resend" link: requests a new verification code (only valid during the verify step)
    document.getElementById("resendCodeLink").addEventListener("click", async e => {
        e.preventDefault();
        if (resetFlow !== "verify") return;
        if (e.currentTarget.getAttribute("aria-disabled") === "true") return;
        const email = document.getElementById("resetEmail").value.trim();
        const resendLink = e.currentTarget;
        resendLink.textContent = "Sending...";
        resendLink.setAttribute("aria-disabled", "true");
        try {
            const r = await post("/request-password-reset", { email });
            if (!r.ok) {
                resetMessage.textContent = r.data.error || "Unable to resend the code.";
                resetMessage.className = "form-message error";
            } else if (startResetCodeCountdown(r.data)) {
                resetMessage.textContent = r.data.message || "A verification code has been sent.";
                resetMessage.className = "form-message success";
            }
        } catch (err) {
            console.error("Password reset code resend error:", err);
            resetMessage.textContent = "Unable to connect to the server.";
            resetMessage.className = "form-message error";
        } finally {
            resendLink.textContent = "Resend";
            resendLink.removeAttribute("aria-disabled");
        }
    });

    // Demo accounts box: clicking an account fills the sign-in form
    document.querySelectorAll("[data-demo-email]").forEach(button => button.addEventListener("click", () => {
        clearErrors(signInFields);
        const msg = document.getElementById("signInMessage");
        msg.textContent = "";
        msg.className = "form-message";
        document.getElementById("signInEmail").value = button.dataset.demoEmail;
        document.getElementById("signInPassword").value = button.dataset.demoPassword;
        document.querySelector("#signInForm .primary-modal-btn").focus();
    }));

    // SIGN IN FORM
    // Validates inputs, calls /login, stores the session, and either forces a
    // password change (first login) or opens the dashboard.
    document.getElementById("signInForm").addEventListener("submit", async e => {
        e.preventDefault();
        clearErrors(signInFields);

        const msg = document.getElementById("signInMessage");
        msg.textContent = "";
        msg.className = "form-message";

        const id = document.getElementById("signInEmail").value.trim(); // email or username
        const pwd = document.getElementById("signInPassword").value;
        let valid = true;

        if (!id) { setFieldError("signInEmail", "signInEmailError", "Enter your email or username."); valid = false; }
        else setFieldValid("signInEmail", "signInEmailError");

        if (!pwd) { setFieldError("signInPassword", "signInPasswordError", "Enter your password."); valid = false; }
        else setFieldValid("signInPassword", "signInPasswordError");

        if (!valid) return;

        msg.textContent = "Logging in...";
        msg.className = "form-message success";

        try {
            const r = await post("/login", { email: id, password: pwd });

            if (!r.ok) {
                msg.textContent = r.data.error || "Login failed.";
                msg.className = "form-message error";
                return;
            }

            saveSession(r.data);
            document.getElementById("signInForm").reset();
            msg.textContent = "";

            // Admin-created accounts must set their own password first
            if (r.data.must_change_password) {
                showFirstLoginPassword();
                return;
            }

            await navigateToDashboard(displayName(r.data.user), r.data.user.role, r.data.user);
        } catch (err) {
            console.error("Login error:", err);
            msg.textContent = "Unable to connect to the server.";
            msg.className = "form-message error";
        }
    });

    // REGISTER FORM 
    const registerMessage = document.getElementById("registerMessage");
    const resendRegistrationConfirmation = document.getElementById("resendRegistrationConfirmation");
    const resendRegistrationMessage = document.getElementById("resendRegistrationMessage");
    let pendingConfirmationEmail = "";

    function signupPasswordRequirements(password, confirmation) {
        return {
            length: password.length >= 6,
            number: /[0-9]/.test(password),
            uppercase: /[A-Z]/.test(password),
            match: confirmation.length > 0 && password === confirmation
        };
    }

    function updateSignupPasswordFeedback() {
        const passwordInput = document.getElementById("registerPassword");
        const confirmationInput = document.getElementById("confirmPassword");
        const password = passwordInput.value;
        const confirmation = confirmationInput.value;
        const requirements = signupPasswordRequirements(password, confirmation);
        document.querySelectorAll(".password-requirements [data-password-rule]").forEach(rule => {
            rule.classList.toggle("met", requirements[rule.dataset.passwordRule]);
        });

        if (password) {
            const passwordError = !requirements.length
                ? "Use at least 6 characters."
                : !requirements.number
                    ? "Include at least one number (0-9)."
                    : !requirements.uppercase
                        ? "Include at least one uppercase letter (A-Z)."
                        : "";
            if (passwordError) setFieldError("registerPassword", "registerPasswordError", passwordError);
            else setFieldValid("registerPassword", "registerPasswordError");
        } else {
            clearFieldError("registerPassword", "registerPasswordError");
            passwordInput.classList.remove("valid");
        }

        if (confirmation) {
            if (requirements.match) setFieldValid("confirmPassword", "confirmPasswordError");
            else setFieldError("confirmPassword", "confirmPasswordError", "Passwords do not match.");
        } else {
            clearFieldError("confirmPassword", "confirmPasswordError");
            confirmationInput.classList.remove("valid");
        }
    }

    document.getElementById("registerPassword").addEventListener("input", updateSignupPasswordFeedback);
    document.getElementById("confirmPassword").addEventListener("input", updateSignupPasswordFeedback);

    // Validates email, password and confirmation, then calls /register.
    // New accounts typically wait for admin approval before they can log in.
    document.getElementById("registerForm").addEventListener("submit", async e => {
        e.preventDefault();

        clearErrors(registerFields);
        registerMessage.textContent = "";
        registerMessage.className = "form-message";

        const email = document.getElementById("registerEmail").value.trim();
        const pwd = document.getElementById("registerPassword").value;
        const cpwd = document.getElementById("confirmPassword").value;

        let valid = true;

        if (!isValidEmail(email)) {
            setFieldError("registerEmail", "registerEmailError", "Enter a valid email.");
            valid = false;
        } else {
            setFieldValid("registerEmail", "registerEmailError");
        }

        const passwordRequirements = signupPasswordRequirements(pwd, cpwd);
        if (!passwordRequirements.length || !passwordRequirements.number || !passwordRequirements.uppercase) {
            setFieldError(
                "registerPassword",
                "registerPasswordError",
                "Password must be at least 6 characters and include a number and an uppercase letter."
            );
            valid = false;
        } else {
            setFieldValid("registerPassword", "registerPasswordError");
        }

        if (!passwordRequirements.match) {
            setFieldError("confirmPassword", "confirmPasswordError", cpwd ? "Passwords do not match." : "Confirm your password.");
            valid = false;
        } else {
            setFieldValid("confirmPassword", "confirmPasswordError");
        }

        if (!valid) return;

        try {
            const r = await post("/register", { email: email, password: pwd });

            if (!r.ok) {
                registerMessage.textContent = r.data.error || "Registration failed.";
                registerMessage.className = "form-message error";
                if (r.data.confirmationPending) {
                    pendingConfirmationEmail = email;
                    resendRegistrationConfirmation.classList.remove("hidden");
                }
                return;
            }

            registerMessage.textContent = r.data.message;
            registerMessage.className = "form-message success";
            pendingConfirmationEmail = email;
            resendRegistrationConfirmation.classList.remove("hidden");
            document.getElementById("registerForm").reset();
            clearErrors(registerFields);
            updateSignupPasswordFeedback();

        } catch (error) {
            console.error("Registration error:", error);
            registerMessage.textContent = "Unable to connect to the server.";
            registerMessage.className = "form-message error";
        }
    });

    document.getElementById("registerEmail").addEventListener("input", () => {
        if (pendingConfirmationEmail &&
            document.getElementById("registerEmail").value.trim() !== pendingConfirmationEmail) {
            pendingConfirmationEmail = "";
            resendRegistrationConfirmation.classList.add("hidden");
            resendRegistrationMessage.textContent = "";
        }
    });

    document.getElementById("resendRegistrationConfirmationBtn").addEventListener("click", async event => {
        if (!pendingConfirmationEmail) return;
        const button = event.currentTarget;
        button.disabled = true;
        resendRegistrationMessage.textContent = "";
        resendRegistrationMessage.className = "form-message";
        try {
            const r = await post("/resend-signup-confirmation", { email: pendingConfirmationEmail });
            resendRegistrationMessage.textContent = r.data.message ||
                (r.data.error || "Unable to resend the confirmation email.");
            resendRegistrationMessage.className = "form-message " + (r.ok ? "success" : "error");
        } catch (error) {
            console.error("Signup confirmation resend error:", error);
            resendRegistrationMessage.textContent = "Unable to connect to the server.";
            resendRegistrationMessage.className = "form-message error";
        } finally {
            button.disabled = false;
        }
    });

    //  RESET / FIRST-LOGIN PASSWORD FORM 
    // One form, several steps, chosen by `resetFlow`:
    //   "request"            -> send a 6-digit code to the email
    //   "verify"             -> check the code, receive a recovery token
    //   "recovery"           -> set a new password using that token
    //   first-login mode     -> set a new password using the normal access token
    document.getElementById("resetForm").addEventListener("submit", async e => {
        e.preventDefault();
        clearErrors(resetFields);
        resetMessage.textContent = "";
        resetMessage.className = "form-message";

        // Step 1: request a verification code
        if (resetFlow === "request") {
            const email = document.getElementById("resetEmail").value.trim();
            if (!isValidEmail(email)) {
                setFieldError("resetEmail", "resetEmailError", "Enter a valid email address.");
                return;
            }

            try {
                const r = await post("/request-password-reset", { email });
                if (!r.ok) {
                    resetMessage.textContent = r.data.error || "Unable to send a verification code.";
                    resetMessage.className = "form-message error";
                    return;
                }

                showResetCode();
                if (!startResetCodeCountdown(r.data)) return;
                resetMessage.textContent = r.data.message || "A verification code has been sent.";
                resetMessage.className = "form-message success";
            } catch (err) {
                console.error("Password reset request error:", err);
                resetMessage.textContent = "Unable to connect to the server.";
                resetMessage.className = "form-message error";
            }
            return;
        }

        // Step 2: verify the emailed code
        if (resetFlow === "verify") {
            const email = document.getElementById("resetEmail").value.trim();
            const code = document.getElementById("resetCode").value.trim();
            if (!resetChallengeToken) {
                resetMessage.textContent = "The verification code expired. Request a new code.";
                resetMessage.className = "form-message error";
                return;
            }
            if (!/^\d{6}$/.test(code)) {
                setFieldError("resetCode", "resetCodeError", "Enter the six-digit code from your email.");
                return;
            }

            try {
                const r = await post("/verify-password-reset", {
                    email,
                    code,
                    reset_challenge: resetChallengeToken
                });
                if (!r.ok || !r.data.access_token) {
                    if (r.status === 410) {
                        expirePasswordResetCode();
                        return;
                    }
                    resetMessage.textContent = r.data.error || "The code could not be verified.";
                    resetMessage.className = "form-message error";
                    return;
                }

                recoveryAccessToken = r.data.access_token; // short-lived token used only to set the new password
                showVerifiedResetPassword();
            } catch (err) {
                console.error("Password reset verification error:", err);
                resetMessage.textContent = "Unable to connect to the server.";
                resetMessage.className = "form-message error";
            }
            return;
        }

        // Step 3 (or first login): validate and save the new password
        const npwd = document.getElementById("newPassword").value;
        const cpwd = document.getElementById("confirmNewPassword").value;
        if (npwd.length < 8) { setFieldError("newPassword", "newPasswordError", "Min 8 characters."); return; }
        if (npwd !== cpwd) { setFieldError("confirmNewPassword", "confirmNewPasswordError", "Passwords do not match."); return; }

        try {
            // First login uses the session token; forgot-password uses the recovery token
            const token = firstLoginMode
                ? sessionStorage.getItem("access_token")
                : recoveryAccessToken;
            const endpoint = firstLoginMode ? "/set-password" : "/reset-password";
            const r = await post(endpoint, { newPassword: npwd }, token);
            if (!r.ok) {
                const error = r.data.error || (firstLoginMode ? "Could not save password." : "Could not reset password.");
                if (firstLoginMode) setFieldError("newPassword", "newPasswordError", error);
                else {
                    resetMessage.textContent = error;
                    resetMessage.className = "form-message error";
                }
                return;
            }

            // First login finished: load the profile and go to the dashboard
            if (firstLoginMode) {
                firstLoginMode = false;
                resetFlow = "request";
                const me = await fetchMe();
                await navigateToDashboard(me ? displayName(me) : "User", me ? me.role : "user", me);
                return;
            }

            // Forgot-password finished: hide the form and show a success message
            recoveryAccessToken = "";
            resetFlow = "complete";
            document.getElementById("newPasswordGroup").classList.add("hidden");
            document.getElementById("confirmNewPasswordGroup").classList.add("hidden");
            document.getElementById("resetSubmitButton").classList.add("hidden");
            resetMessage.textContent = "Password reset successfully. You can now sign in.";
            resetMessage.className = "form-message success";
        } catch (err) {
            console.error("Password reset error:", err);
            if (firstLoginMode) setFieldError("newPassword", "newPasswordError", "Unable to connect to the server.");
            else {
                resetMessage.textContent = "Unable to connect to the server.";
                resetMessage.className = "form-message error";
            }
        }
    });
    


// USER RIGHTS 

(function () {
    const API = "/api";

    // Layout of the rights grid: one section per module, with the
    // checkbox labels shown to the admin. `cols` = number of columns,
    // `full` = span the full width.
    const SECTIONS = [
        { id: "customer", title: "Customer Management", cols: 1, items: [
            "Add Customer", "Delete Customer", "Edit Customer"
        ]},
        { id: "product", title: "Product Management", cols: 2, items: [
            "Add Product", "Edit Product", "Delete Product", "Add Price", "Edit Price", "Delete Price"
        ]},
        { id: "hr", title: "Human Resources", cols: 3, full: true, items: [
            "Add Job", "Delete Employee", "Add Department",
            "Delete Job", "Add Job History", "Delete Department",
            "Edit Department", "Delete Job History", "Edit Employee",
            "Add Employee", "Edit Job", "View Job History"
        ]},
        { id: "sales", title: "Sales", cols: 1, items: [
            "Add Sale", "Delete Sale", "Add Sale Detail", "Delete Sale Detail",
            "Edit Sale", "View Sale Detail", "Edit Sale Detail", "Restore Sale"
        ]},
        { id: "reports", title: "Reports", cols: 1, items: [
            "Top Customers", "Top Products", "All Employees", "Top Sales",
            "Product Master List", "Active Employees", "Employee Job History"
        ]}
    ];
 
    const modal = document.getElementById("rightsModal");
    const grid = document.getElementById("rightsGrid");
    const message = document.getElementById("rightsMessage");
    const saveBtn = document.getElementById("saveRightsBtn");
    let currentUserId = null; // the user whose rights are being edited

    // Section id -> numeric module id used by the database/API
    const MODULE_IDS = {
    customer: 1,
    product: 2,
    hr: 3,
    sales: 4,
    reports: 5
};

    // Rights catalogue loaded from the server (right_name -> right_id)
    let rightsCatalogue = [];
    let rightIdByName = new Map();
    let rightsCatalogueLoaded = false;

    // Maps each human-readable checkbox label to its right_name in the
    // server's rights_catalogue table.
    const RIGHT_NAME_MAP = {
        customer: {
            "Add Customer": "customer_add",
            "Delete Customer": "customer_delete",
            "Edit Customer": "customer_edit"
        },

        product: {
            "Add Product": "product_add",
            "Edit Product": "product_edit",
            "Delete Product": "product_delete",
            "Add Price": "product_price_add",
            "Edit Price": "product_price_edit",
            "Delete Price": "product_price_delete"
        },

        hr: {
            "Add Job": "hr_job_add",
            "Delete Employee": "hr_employee_delete",
            "Add Department": "hr_department_add",
            "Delete Job": "hr_job_delete",
            "Add Job History": "hr_jobhist_add",
            "Delete Department": "hr_department_delete",
            "Edit Department": "hr_department_edit",
            "Delete Job History": "hr_jobhist_delete",
            "Edit Employee": "hr_employee_edit",
            "Add Employee": "hr_employee_add",
            "Edit Job": "hr_job_edit",
            "View Job History": "hr_jobhist_view"
        },

        sales: {
            "Add Sale": "sales_add",
            "Delete Sale": "sales_delete",
            "Add Sale Detail": "sales_detail_add",
            "Delete Sale Detail": "sales_detail_delete",
            "Edit Sale": "sales_edit",
            "View Sale Detail": "sales_detail_view",
            "Edit Sale Detail": "sales_detail_edit",
            "Restore Sale": "sales_restore"
        },

        reports: {
            "Top Customers": "reports_top_customers",
            "Top Products": "reports_top_products",
            "All Employees": "reports_all_employees",
            "Top Sales": "reports_top_sales",
            "Product Master List": "reports_product_master_list",
            "Active Employees": "reports_active_employees",
            "Employee Job History": "reports_employee_jobhist"
        }
    };
 
    // Show a success/error message inside the rights modal
    function showMessage(text, isError) {
        message.textContent = text;
        message.className = "form-message" + (text ? (isError ? " error" : " success") : "");
    }
 
    // Build the rights grid HTML from SECTIONS: each section has All/None
    // buttons, a "module visible" checkbox in the heading, and one checkbox per right.
    grid.innerHTML = SECTIONS.map(sec => `
        <section class="rights-section ${sec.full ? "full" : ""}" data-section="${sec.id}">
            <div class="rights-toggles">
                <button type="button" data-action="all">All</button>
                <button type="button" data-action="none">None</button>
            </div>
            <h3><label class="rights-module-toggle"><input type="checkbox" class="module-visible" data-module="${sec.id}"><span>${sec.title}</span></label></h3>
            <div class="rights-options cols-${sec.cols}">
                ${sec.items.map(name => `
                    <label>
                        <input type="checkbox" data-section="${sec.id}" value="${RIGHT_NAME_MAP[sec.id][name]}">
                        <span>${name}</span>
                    </label>`).join("")}
            </div>
        </section>`).join("");
 
    // "All" / "None" buttons check or uncheck every box in their section
    // (this includes the module-visible checkbox in the heading)
    grid.addEventListener("click", e => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;
        const on = btn.dataset.action === "all";
        btn.closest(".rights-section")
            .querySelectorAll("input[type=checkbox]")
            .forEach(cb => (cb.checked = on));
    });

    grid.addEventListener("change", e => {
        const rightCheckbox = e.target.closest('input[type="checkbox"][data-section]');
        if (!rightCheckbox || !rightCheckbox.checked) return;
        const moduleCheckbox = grid.querySelector(
            `input.module-visible[data-module="${rightCheckbox.dataset.section}"]`
        );
        if (moduleCheckbox) moduleCheckbox.checked = true;
    });
 

// Collect checked rights as [{ module_id, right_id }] for saving.
// Rights not found in the catalogue are skipped.
function getRights() {
    const permissions = [];

    grid.querySelectorAll('input[type="checkbox"][data-section]:checked')
        .forEach(cb => {
            const section = cb.dataset.section;
            const rightName = cb.value;
            const rightId = rightIdByName.get(rightName);

            if (rightId === undefined) return;

            permissions.push({
                module_id: MODULE_IDS[section],
                right_id: rightId
            });
        });

    return permissions;
}

// Return the ids of modules whose "visible" checkbox is ticked
function getModules() {
    return SECTIONS
        .filter(sec => grid.querySelector(`input.module-visible[data-module="${sec.id}"]`).checked)
        .map(sec => MODULE_IDS[sec.id]);
}

// Tick the "visible" checkbox for each module id in the list
function setModules(ids) {
    const s = new Set((ids || []).map(Number));
    SECTIONS.forEach(sec => {
        grid.querySelector(`input.module-visible[data-module="${sec.id}"]`).checked = s.has(MODULE_IDS[sec.id]);
    });
}

// Tick the right checkboxes that match the user's saved permissions
// (first clears individual rights, then checks by right_id)
function setRights(permissions) {
    grid.querySelectorAll('input[type="checkbox"][data-section]')
        .forEach(cb => {
            cb.checked = false;
        });
    const selectedRightIds = new Set(
        (permissions || []).map(permission =>
            Number(permission.right_id)
        )
    );

    grid.querySelectorAll('input[type="checkbox"][data-section]')
        .forEach(cb => {
            const rightId = rightIdByName.get(cb.value);

            cb.checked = rightId !== undefined &&
                selectedRightIds.has(Number(rightId));
            if (cb.checked) {
                grid.querySelector(
                    `input.module-visible[data-module="${cb.dataset.section}"]`
                ).checked = true;
            }
        });
}

// Open the modal for a user: load the rights catalogue (once), verify that
// every right used by the UI exists in it, then load and display the
// user's current rights and visible modules.
async function openRightsModal(userId, userName) {
    currentUserId = userId;
    showMessage("", false);
    setRights([]);
    setModules([]);

    modal.querySelector(".modal-subtitle").textContent = userName
        ? `To edit rights of ${userName}'s account, fill out the following.`
        : "To edit rights of a user's account, fill out the following.";

    modal.classList.remove("hidden");
    saveBtn.disabled = true; // disabled until data has loaded
    try {
        // Load the catalogue only the first time
        if (!rightsCatalogueLoaded) {
        const catalogueResponse = await fetch(API + "/rights-catalogue", {
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + sessionStorage.getItem("access_token")
        }
    });
    const catalogueData = await catalogueResponse.json();
    if (!catalogueResponse.ok) {
        throw new Error(
            catalogueData.error || "Unable to load rights catalogue."
        );
    }
        rightsCatalogue = catalogueData.rights || [];
        rightIdByName = new Map(
            rightsCatalogue.map(right => [
                right.right_name,
                Number(right.right_id)
        ])
    );
        rightsCatalogueLoaded = true;
    }
    // Sanity check: every right shown in the UI must exist in the database catalogue
    const expectedRights = SECTIONS.flatMap(sec =>
        sec.items.map(name => RIGHT_NAME_MAP[sec.id][name])
    );
        const missingRights = expectedRights.filter(
            name => !rightIdByName.has(name)
        );
        if (missingRights.length > 0) {
            throw new Error(
                "Missing rights in rights_catalogue: " +
                missingRights.join(", ")
            );
        }
        
        // Fetch this user's current permissions and modules
        const response = await fetch(
        API + "/admin/users/" + encodeURIComponent(userId) + "/rights",{
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + sessionStorage.getItem("access_token")
        }
    }
);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(
                data.error || "Unable to load current rights."
            );
        }
        // Ignore the result if the admin already opened a different user's modal
        if (currentUserId === userId) {
            setModules(data.modules);
            setRights(data.permissions);
        }
    } catch (error) {
        console.error("Load rights error:", error);
        showMessage(
            error.message || "Unable to load rights.",
            true
        );
    } finally {
        saveBtn.disabled = false;
    }
}
    
    window.openRightsModal = openRightsModal;
 
    // Close the modal and forget the current user
    function closeRightsModal() {
        modal.classList.add("hidden");
        currentUserId = null;
    }
    document.getElementById("closeRightsBtn").addEventListener("click", closeRightsModal);
    modal.addEventListener("click", e => { if (e.target === modal) closeRightsModal(); });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !modal.classList.contains("hidden")) closeRightsModal();
    });

    // Save: PUT the checked permissions for this user, show the result,
    // and auto-close the modal shortly after success.
    saveBtn.addEventListener("click", async () => {
        if (!currentUserId) return;
        saveBtn.disabled = true;
        showMessage("", false);
        try {
            const res = await fetch(API + "/admin/users/" + encodeURIComponent(currentUserId) + "/rights", {
                method: "PUT",
                headers: {
    "Content-Type": "application/json",
    Authorization: "Bearer " + sessionStorage.getItem("access_token")
},
                body: JSON.stringify({
    permissions: getRights(),
    modules: getModules()
})
            });
            let data = {};
            try { data = await res.json(); } catch (_) {}
            if (!res.ok) {
                showMessage(data.error || "Unable to save rights.", true);
                return;
            }
            showMessage(data.message || "Rights saved.", false);
            if (currentUserId === sessionStorage.getItem("user_id")) {
                await applyModuleAccess();
            }
            setTimeout(closeRightsModal, 700);
        } catch (err) {
            console.error("Save rights error:", err);
            showMessage("Unable to connect to the server.", true);
        } finally {
            saveBtn.disabled = false;
        }
    });
    window.openRightsModal = openRightsModal; // (duplicate assignment, harmless)
})();

  
    // =====================================================================
    // DASHBOARD HOME: quick actions + overview cards
    // Quick actions and cards only appear for modules/rights the user has.
    // Numbers come from GET /api/dashboard/summary.
    // =====================================================================
    let dashboardReady = false;   // true once the user's modules and rights are known
    let dashboardRequest = 0;

    const DASH_ICONS = {
        plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
        cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
        user: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>',
        box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05"/><path d="M12 22.08V12"/>',
        badge: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M15 10h3"/><path d="M15 14h3"/><path d="M6 16c.6-1.2 1.7-2 3-2s2.4.8 3 2"/>',
        chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
        users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
        money: '<path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
        calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'
    };

    function dashIcon(name) {
        const span = document.createElement("span");
        span.className = "dash-icon";
        span.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DASH_ICONS[name]}</svg>`;
        return span;
    }

    // Each action is shown only when show() is true; run() opens the page and its form.
    const QUICK_ACTIONS = [
        {
            label: "New Sale", icon: "cart", page: "sales",
            show: () => currentUserModules.has(4) && currentUserRights.has("sales_add"),
            run: () => openSaleModal()
        },
        {
            label: "Add Customer", icon: "user", page: "customers",
            show: () => canUseCustomerRight("customer_add"),
            run: () => openCustomerModal()
        },
        {
            label: "Add Product", icon: "box", page: "products",
            show: () => currentUserModules.has(2) && currentUserRights.has("product_add"),
            run: () => openProductModal()
        },
        {
            label: "Add Employee", icon: "badge", page: "hr",
            show: () => hrHasRight("hr_employee_add"),
            run: () => {
                if (hrTab !== "employee") document.querySelector('[data-hr-tab="employee"]').click();
                hrOpenEntityForm(HR_TABS.employee);
            }
        },
        {
            label: "View Reports", icon: "chart", page: "reports",
            show: () => Object.keys(REPORTS).some(canOpenReport)
        },
        {
            label: "Add User", icon: "users", page: "users",
            show: () => isAdminRole(),
            run: () => document.getElementById("addUserBtn").click()
        },
        {
            label: "Audit Log", icon: "shield", page: "audit",
            show: () => currentUserRole === "superadmin"
        }
    ];

    function renderQuickActions() {
        const actions = QUICK_ACTIONS.filter(action => canViewPage(action.page) && action.show());
        document.getElementById("quickActions").replaceChildren(...actions.map(action => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "quick-action-btn";
            const label = document.createElement("span");
            label.textContent = action.label;
            button.append(dashIcon(action.icon), label);
            button.addEventListener("click", () => {
                showDashboardPage(action.page);
                if (action.run) action.run();
            });
            return button;
        }));
        document.getElementById("quickActionsSection").classList.toggle("hidden", !actions.length);
    }

    function dashCard({ label, value, icon, page, badge, badgeTone, sub }) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "dash-card card-interactive";
        const header = document.createElement("div");
        header.className = "dash-card-header";
        const title = document.createElement("span");
        title.className = "dash-card-label";
        title.textContent = label;
        header.append(title, dashIcon(icon));
        const stat = document.createElement("div");
        stat.className = "dash-card-stat";
        stat.textContent = value;
        const footer = document.createElement("div");
        footer.className = "stat-trend-row";
        if (badge) {
            const pill = document.createElement("span");
            pill.className = "stat-badge " + (badgeTone || "green-badge");
            pill.textContent = badge;
            footer.append(pill);
        }
        if (sub) {
            const note = document.createElement("span");
            note.className = "trend-sub";
            note.textContent = sub;
            footer.append(note);
        }
        card.append(header, stat, footer);
        card.addEventListener("click", () => showDashboardPage(page));
        return card;
    }

    const plural = (count, word) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

    function dashboardCards(data) {
        const cards = [];
        if (data.sales) {
            const s = data.sales;
            cards.push(
                dashCard({ label: "Total Revenue", value: formatMoney(s.revenue), icon: "money", page: "sales",
                    sub: plural(s.count, "active sale") }),
                dashCard({ label: "Outstanding Balance", value: formatMoney(s.outstanding), icon: "clock", page: "sales",
                    badge: s.overdue ? `${s.overdue} overdue` : "Nothing overdue",
                    badgeTone: s.overdue ? "red-badge" : "green-badge",
                    sub: plural(s.open, "unpaid transaction") }),
                dashCard({ label: "Sales This Month", value: formatMoney(s.month_revenue), icon: "calendar", page: "sales",
                    sub: plural(s.month_count, "sale") })
            );
        }
        if (data.customers) {
            cards.push(dashCard({ label: "Active Customers", value: data.customers.active.toLocaleString("en-US"),
                icon: "user", page: "customers", badge: `${data.customers.inactive} inactive`, badgeTone: "muted-badge" }));
        }
        if (data.products) {
            cards.push(dashCard({ label: "Active Products", value: data.products.active.toLocaleString("en-US"),
                icon: "box", page: "products", badge: `${data.products.inactive} inactive`, badgeTone: "muted-badge" }));
        }
        if (data.hr) {
            cards.push(dashCard({ label: "Active Employees", value: data.hr.employees.toLocaleString("en-US"),
                icon: "badge", page: "hr", sub: plural(data.hr.departments, "department") }));
        }
        if (canViewPage("reports")) {
            const available = Object.keys(REPORTS).filter(canOpenReport).length;
            if (available) {
                cards.push(dashCard({ label: "Reports", value: String(available), icon: "chart", page: "reports",
                    sub: available === 1 ? "report available" : "reports available" }));
            }
        }
        return cards;
    }

    function setDashboardMessage(text, retry) {
        const grid = document.getElementById("dashCards");
        const message = document.createElement("div");
        message.className = "dash-message";
        message.textContent = text;
        if (retry) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "user-action-btn";
            button.textContent = "Try again";
            button.addEventListener("click", loadDashboardSummary);
            message.append(" ", button);
        }
        grid.replaceChildren(message);
    }

    async function loadDashboardSummary() {
        if (!dashboardReady) return;
        renderQuickActions();
        const hasModules = currentUserModules.size > 0;
        document.getElementById("dashEmpty").classList.toggle("hidden", hasModules);
        if (!hasModules) {
            renderDashboardCharts(null);
            return document.getElementById("dashCards").replaceChildren();
        }

        const requestId = ++dashboardRequest;
        if (!document.getElementById("dashCards").children.length) setDashboardMessage("Loading...");
        try {
            const response = await fetch(API + "/dashboard/summary", { headers: customerHeaders() });
            const data = await response.json().catch(() => ({}));
            if (requestId !== dashboardRequest) return;
            if (!response.ok) return setDashboardMessage(data.error || "Unable to load the dashboard.", true);
            renderDashboardCharts(data);
            const cards = dashboardCards(data);
            if (!cards.length) return setDashboardMessage("Nothing to show yet.");
            document.getElementById("dashCards").replaceChildren(...cards);
        } catch (error) {
            if (requestId !== dashboardRequest) return;
            console.error("Dashboard error:", error);
            setDashboardMessage("Unable to connect to the server.", true);
        }
    }

    // ---------------------------------------------------------------------
    // Dashboard charts (plain HTML/CSS bars, no chart library).
    // One blue for every bar; only "Overdue" uses the critical red, and every
    // bar is named, so color never carries meaning alone.
    // ---------------------------------------------------------------------
    const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const compactMoney = new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1
    });
    let revenueYear = null;      // year shown in the monthly revenue chart
    let lastDashboardData = null;

    const chartTooltip = () => document.getElementById("chartTooltip");

    // Shows the shared tooltip beside a mark: value first (strong), label second
    function showChartTooltip(target, value, label) {
        const tip = chartTooltip();
        const strong = document.createElement("strong");
        strong.textContent = value;
        const note = document.createElement("span");
        note.textContent = label;
        tip.replaceChildren(strong, note);
        tip.classList.remove("hidden");
        const rect = target.getBoundingClientRect();
        const tipRect = tip.getBoundingClientRect();
        const left = Math.min(Math.max(rect.left + rect.width / 2 - tipRect.width / 2, 8), window.innerWidth - tipRect.width - 8);
        const top = rect.top - tipRect.height - 8 < 8 ? rect.bottom + 8 : rect.top - tipRect.height - 8;
        tip.style.left = left + "px";
        tip.style.top = top + "px";
    }

    function hideChartTooltip() {
        chartTooltip().classList.add("hidden");
    }

    function withTooltip(element, value, label) {
        const show = () => showChartTooltip(element, value, label);
        element.addEventListener("pointerenter", show);
        element.addEventListener("focus", show);
        element.addEventListener("pointerleave", hideChartTooltip);
        element.addEventListener("blur", hideChartTooltip);
        element.setAttribute("aria-label", `${label}: ${value}`);
    }

    function chartPanel(title, subtitle, wide) {
        const panel = document.createElement("article");
        panel.className = "chart-panel" + (wide ? " wide" : "");
        const header = document.createElement("div");
        header.className = "chart-panel-header";
        const titles = document.createElement("div");
        const h3 = document.createElement("h3");
        h3.textContent = title;
        const sub = document.createElement("p");
        sub.textContent = subtitle;
        titles.append(h3, sub);
        header.append(titles);
        panel.append(header);
        return { panel, header };
    }

    // A "nice" axis top (1, 2, 2.5 or 5 x 10^n) and its tick step, about 4 ticks
    function niceScale(max) {
        if (max <= 0) return { top: 1, step: 0.25 };
        const rough = max / 4;
        const power = Math.pow(10, Math.floor(Math.log10(rough)));
        const step = [1, 2, 2.5, 5, 10].map(m => m * power).find(s => s >= rough);
        return { top: Math.ceil(max / step) * step, step };
    }

    // Horizontal bars: name on the left, value at the bar's end
    function horizontalBars(items, { valueText, tooltipText, tone }) {
        const list = document.createElement("div");
        list.className = "hbar-chart";
        const max = Math.max(...items.map(item => item.value), 0);
        items.forEach(item => {
            const row = document.createElement("div");
            row.className = "hbar-row";
            const name = document.createElement("span");
            name.className = "hbar-label";
            name.textContent = item.label;
            name.title = item.label;
            const track = document.createElement("div");
            track.className = "hbar-track";
            const bar = document.createElement("div");
            bar.className = "hbar-bar" + (tone && tone(item) ? " " + tone(item) : "");
            // Room is kept at the end for the value label; every bar scales against the same width
            bar.style.width = max > 0 && item.value > 0 ? `calc((100% - 64px) * ${Math.max(item.value / max, 0.015)})` : "0";
            bar.tabIndex = 0;
            withTooltip(bar, valueText(item), tooltipText ? tooltipText(item) : item.label);
            const value = document.createElement("span");
            value.className = "hbar-value";
            value.textContent = valueText(item);
            track.append(bar, value);
            row.append(name, track);
            list.append(row);
        });
        return list;
    }

    function revenueChart(byMonth) {
        const years = [...new Set(byMonth.map(entry => entry.month.slice(0, 4)))].sort();
        if (!years.includes(revenueYear)) revenueYear = years[years.length - 1];
        const { panel, header } = chartPanel("Revenue by Month", "Total of active sales per month", true);

        const select = document.createElement("select");
        select.className = "chart-select";
        select.setAttribute("aria-label", "Year");
        years.slice().reverse().forEach(year => select.append(new Option(year, year)));
        select.value = revenueYear;
        select.addEventListener("change", () => {
            revenueYear = select.value;
            hideChartTooltip();
            renderDashboardCharts(lastDashboardData);
        });
        header.append(select);

        const byKey = new Map(byMonth.map(entry => [entry.month, entry]));
        const months = MONTH_NAMES.map((name, index) => {
            const key = `${revenueYear}-${String(index + 1).padStart(2, "0")}`;
            const entry = byKey.get(key);
            return { name, revenue: entry ? entry.revenue : 0, count: entry ? entry.count : 0 };
        });
        const yearTotal = months.reduce((sum, month) => sum + month.revenue, 0);
        const { top, step } = niceScale(Math.max(...months.map(month => month.revenue)));
        const peak = months.reduce((best, month) => month.revenue > best.revenue ? month : best, months[0]);

        const chart = document.createElement("div");
        chart.className = "vbar-chart";
        const axis = document.createElement("div");
        axis.className = "vbar-axis";
        const plot = document.createElement("div");
        plot.className = "vbar-plot";
        for (let tick = 0; tick <= top + step / 2; tick += step) {
            const pct = tick / top * 100;
            const label = document.createElement("span");
            label.className = "vbar-tick";
            label.style.bottom = pct + "%";
            label.textContent = compactMoney.format(tick);
            axis.append(label);
            const line = document.createElement("div");
            line.className = "vbar-grid" + (tick === 0 ? " base" : "");
            line.style.bottom = pct + "%";
            plot.append(line);
        }
        const columns = document.createElement("div");
        columns.className = "vbar-columns";
        months.forEach(month => {
            const column = document.createElement("div");
            column.className = "vbar-column";
            const bar = document.createElement("div");
            bar.className = "vbar-bar";
            bar.style.height = month.revenue > 0 ? Math.max(month.revenue / top * 100, 1) + "%" : "0";
            bar.tabIndex = 0;
            withTooltip(bar, formatMoney(month.revenue),
                `${month.name} ${revenueYear} · ${month.count} ${month.count === 1 ? "sale" : "sales"}`);
            if (month === peak && month.revenue > 0) {
                const label = document.createElement("span");
                label.className = "vbar-peak";
                label.textContent = compactMoney.format(month.revenue);
                bar.append(label);
            }
            const name = document.createElement("span");
            name.className = "vbar-month";
            name.textContent = month.name;
            column.append(bar, name);
            columns.append(column);
        });
        plot.append(columns);
        chart.append(axis, plot);

        const total = document.createElement("p");
        total.className = "chart-footnote";
        total.textContent = `${revenueYear} total: ${formatMoney(yearTotal)}`;

        // Table view: every value without hovering
        const details = document.createElement("details");
        details.className = "chart-table";
        const summary = document.createElement("summary");
        summary.textContent = "View as table";
        const table = document.createElement("table");
        const head = table.createTHead().insertRow();
        ["Month", "Sales", "Revenue"].forEach(text => {
            const th = document.createElement("th");
            th.textContent = text;
            head.append(th);
        });
        const body = table.createTBody();
        months.forEach(month => {
            const row = body.insertRow();
            [`${month.name} ${revenueYear}`, String(month.count), formatMoney(month.revenue)]
                .forEach(text => { row.insertCell().textContent = text; });
        });
        details.append(summary, table);

        panel.append(chart, total, details);
        return panel;
    }

    function paymentStatusChart(byStatus) {
        const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);
        const { panel } = chartPanel("Payment Status", `${total} active ${total === 1 ? "sale" : "sales"}`);
        const items = ["paid", "overdue", "partial", "unpaid", "overpaid"].map(status => ({
            key: status, label: PAYMENT_LABELS[status], value: byStatus[status] || 0
        }));
        panel.append(horizontalBars(items, {
            valueText: item => item.value.toLocaleString("en-US"),
            tooltipText: item => `${item.label} · ${total ? Math.round(item.value / total * 100) : 0}% of sales`,
            tone: item => item.key === "overdue" ? "critical" : ""
        }));
        return panel;
    }

    function topProductsChart(products) {
        const { panel } = chartPanel("Top Products", "By revenue from active sales");
        if (!products.length) {
            panel.append(Object.assign(document.createElement("p"), { className: "chart-empty", textContent: "No sales yet." }));
            return panel;
        }
        panel.append(horizontalBars(products.map(product => ({
            label: product.description, value: product.revenue, quantity: product.quantity, code: product.prodcode
        })), {
            valueText: item => compactMoney.format(item.value),
            tooltipText: item => `${item.label} (${item.code}) · ${item.quantity.toLocaleString("en-US")} sold · ${formatMoney(item.value)}`
        }));
        return panel;
    }

    function departmentChart(departments) {
        const total = departments.reduce((sum, dept) => sum + dept.count, 0);
        const { panel } = chartPanel("Employees by Department", `${total} active ${total === 1 ? "employee" : "employees"}`);
        if (!departments.length) {
            panel.append(Object.assign(document.createElement("p"), { className: "chart-empty", textContent: "No active employees." }));
            return panel;
        }
        panel.append(horizontalBars(departments.map(dept => ({ label: dept.deptname, value: dept.count })), {
            valueText: item => item.value.toLocaleString("en-US"),
            tooltipText: item => `${item.label} · ${total ? Math.round(item.value / total * 100) : 0}% of employees`
        }));
        return panel;
    }

    function renderDashboardCharts(data) {
        lastDashboardData = data;
        hideChartTooltip();
        const panels = [];
        if (data && data.sales) {
            if (data.sales.by_month && data.sales.by_month.length) panels.push(revenueChart(data.sales.by_month));
            if (data.sales.by_status) panels.push(paymentStatusChart(data.sales.by_status));
            if (data.sales.top_products) panels.push(topProductsChart(data.sales.top_products));
        }
        if (data && data.hr_departments) panels.push(departmentChart(data.hr_departments));
        document.getElementById("dashCharts").replaceChildren(...panels);
        document.getElementById("dashChartsSection").classList.toggle("hidden", !panels.length);
    }

    // The tooltip is fixed-positioned, so drop it when the page scrolls or resizes
    document.querySelector(".dash-content").addEventListener("scroll", hideChartTooltip, { passive: true });
    window.addEventListener("resize", hideChartTooltip);

    // Called once the user's modules and rights are loaded (login, refresh, rights change)
    function refreshDashboardHome() {
        dashboardReady = true;
        if (!document.getElementById("dashboardHome").classList.contains("hidden")) loadDashboardSummary();
    }

    function clearDashboardHome() {
        dashboardReady = false;
        dashboardRequest += 1;
        document.getElementById("quickActions").replaceChildren();
        document.getElementById("quickActionsSection").classList.add("hidden");
        document.getElementById("dashCards").replaceChildren();
        document.getElementById("dashEmpty").classList.add("hidden");
        document.getElementById("dashCharts").replaceChildren();
        document.getElementById("dashChartsSection").classList.add("hidden");
        hideChartTooltip();
        lastDashboardData = null;
        revenueYear = null;
    }

    // GOOGLE SIGN-IN RETURN
    // After Google sign-in, Supabase redirects back with #access_token=...&refresh_token=...
    // (or #error=...). The server checks the account (pending/blocked/etc.) before we
    // store the session. Returns true if the URL held a Google sign-in result.
    async function finishGoogleSignIn() {
        const params = new URLSearchParams(window.location.hash.slice(1));
        if (!params.has("access_token") && !params.has("error")) return false;
        history.replaceState(null, "", window.location.pathname + window.location.search); // hide tokens from the URL

        const msg = document.getElementById("signInMessage");
        const showError = text => {
            openModal(signInScreen);
            msg.textContent = text;
            msg.className = "form-message error";
        };

        if (params.has("error")) {
            showError(params.get("error_description") || "Google sign-in was cancelled or failed.");
            return true;
        }

        try {
            const r = await post("/auth/google/session", {
                access_token: params.get("access_token"),
                refresh_token: params.get("refresh_token")
            });
            if (!r.ok) {
                clearSession();
                showError(r.data.error || "Google sign-in failed.");
                return true;
            }
            saveSession(r.data);
            if (r.data.must_change_password) { showFirstLoginPassword(); return true; }
            await navigateToDashboard(displayName(r.data.user), r.data.user.role, r.data.user);
        } catch (err) {
            console.error("Google sign-in error:", err);
            showError("Unable to connect to the server.");
        }
        return true;
    }

    // SESSION RESTORE (runs on page load)
    // If a token already exists in sessionStorage (e.g. page refresh),
    // fetch the user and skip the login screen. Invalid session -> cleared.
    (async function restoreSession() {
        if (await finishGoogleSignIn()) return;
        if (!sessionStorage.getItem("access_token")) return;
        try {
            const me = await fetchMe();
            if (!me) { clearSession(); return; }
            if (me.must_change_password) { showFirstLoginPassword(); return; }
            await navigateToDashboard(displayName(me), me.role, me);
        } catch (err) {
            console.error("Session restore failed:", err);
        }
    })();
});