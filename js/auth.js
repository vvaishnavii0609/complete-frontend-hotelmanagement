/**
 * AUTH
 * Session/token management and simple route guards used across pages.
 */
const Auth = (() => {
  const K = window.APP_CONFIG.STORAGE;

  function getToken() { return localStorage.getItem(K.TOKEN); }
  function getName() { return localStorage.getItem(K.NAME) || "Guest"; }
  function getRole() { return localStorage.getItem(K.ROLE) || null; }
  function isLoggedIn() { return !!getToken(); }
  function isAdmin() { return getRole() === "ADMIN"; }

  function saveSession({ token, name, role }) {
    localStorage.setItem(K.TOKEN, token);
    localStorage.setItem(K.NAME, name || "Guest");
    localStorage.setItem(K.ROLE, role || "USER");
  }

function logout({ redirect = "index.html", silent = false } = {}) {

    localStorage.removeItem(K.TOKEN);
    localStorage.removeItem(K.NAME);
    localStorage.removeItem(K.ROLE);

    if (!silent)
        Utils.toast("You've been signed out.", "info");

    if (redirect) {
        window.location.href = redirect;
    }
}
  /** Call at the top of pages that require a signed-in user. */
  function requireAuth(redirectTo = "index.html") {
    if (!isLoggedIn()) {
      sessionStorage.setItem("hbRedirectAfterLogin", window.location.pathname.split("/").pop());
      window.location.href = redirectTo;
    }
  }

  /** Call at the top of admin-only pages. */
  function requireAdmin(redirectTo = "index.html") {
    if (!isLoggedIn() || !isAdmin()) {
      window.location.href = redirectTo;
    }
  }

  function popRedirectTarget() {
    const t = sessionStorage.getItem("hbRedirectAfterLogin");
    sessionStorage.removeItem("hbRedirectAfterLogin");
    return t;
  }

  return { getToken, getName, getRole, isLoggedIn, isAdmin, saveSession, logout, requireAuth, requireAdmin, popRedirectTarget };
})();
