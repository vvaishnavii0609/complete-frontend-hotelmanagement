/**
 * NAV
 * Renders the shared site header + footer into #site-header / #site-footer.
 * Call Nav.render({ base: "" | "../", active: "home" }) from each page.
 * `base` lets pages inside /admin/ link back up to the customer-facing pages.
 */
const Nav = (() => {
  const markSVG = `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 28V13.5L16 5l10 8.5V28" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12 28v-9h8v9" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="16" cy="16.5" r="1.4" fill="currentColor"/>
  </svg>`;

  function render({ base = "", active = "" } = {}) {
    renderHeader(base, active);
    renderFooter(base);
    wireToggle();
  }

  function renderHeader(base, active) {
    const host = document.getElementById("site-header");
    if (!host) return;
    const loggedIn = Auth.isLoggedIn();
    const admin = Auth.isAdmin();

    const links = admin
      ? [
          { href: `${base}admin/admin-dashboard.html`, key: "admin", label: "Dashboard" },
          { href: `${base}admin/manage-hotels.html`, key: "manage-hotels", label: "Hotels" },
          { href: `${base}admin/manage-rooms.html`, key: "manage-rooms", label: "Rooms" },
          { href: `${base}admin/manage-bookings.html`, key: "manage-bookings", label: "Bookings" }
        ]
      : [
          { href: `${base}home.html`, key: "home", label: "Home" },
          { href: `${base}hotels.html`, key: "hotels", label: "Hotels" },
          ...(loggedIn ? [{ href: `${base}booking-history.html`, key: "booking-history", label: "My Bookings" }] : [])
        ];

    host.innerHTML = `
      <div class="container">
        <a href="${base}home.html" class="brand">${markSVG}<span>Harborview</span></a>
        <nav class="nav-links" aria-label="Primary">
          ${links.map(l => `<a href="${l.href}" class="${l.key === active ? "active" : ""}">${l.label}</a>`).join("")}
        </nav>
        <div class="nav-right">
          ${loggedIn ? `
            <div class="nav-user">
              <span class="pill-avatar">${Utils.initials(Auth.getName())}</span>
              <span>${Utils.escapeHTML(Auth.getName())}</span>
            </div>
            <button class="btn btn-ghost-light btn-sm" id="nav-logout">Sign out</button>
          ` : `
            <a href="${base}index.html" class="btn btn-ghost-light btn-sm">Sign in</a>
            <a href="${base}register.html" class="btn btn-brass btn-sm">Register</a>
          `}
          <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu" aria-expanded="false">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>`;

const logoutBtn = document.getElementById("nav-logout");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {

        if (admin) {
            Auth.logout({
                redirect: "../index.html"
            });
        } else {
            Auth.logout({
                redirect: "index.html"
            });
        }

    });
}
  }

  function renderFooter(base) {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = `
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            <a href="${base}home.html" class="brand" style="margin-bottom:12px;">${markSVG}<span>Harborview</span></a>
            <p>A calmer way to book a room with a view — search, compare and reserve stays across the coast, all in one place.</p>
          </div>
          <div class="footer-cols">
            <div class="footer-col">
              <h4>Explore</h4>
              <a href="${base}home.html">Search stays</a>
              <a href="${base}hotels.html">All hotels</a>
              <a href="${base}booking-history.html">My bookings</a>
            </div>
            <div class="footer-col">
              <h4>Account</h4>
              <a href="${base}index.html">Sign in</a>
              <a href="${base}register.html">Create account</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Harborview Stays</span>
          <span>Built for the Hotel Management System backend</span>
        </div>
      </div>`;
  }

  function wireToggle() {
    const toggle = document.getElementById("nav-toggle");
    const header = document.querySelector(".site-header");
    if (!toggle || !header) return;
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  return { render };
})();
