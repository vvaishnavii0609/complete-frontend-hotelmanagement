/**
 * UTILS
 * Small, framework-free helpers shared by every page.
 */
const Utils = (() => {

  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
    remove(key) { localStorage.removeItem(key); }
  };

  function formatDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatCurrency(amount) {
    const n = Number(amount) || 0;
    return "₹" + n.toLocaleString("en-IN");
  }

  function nightsBetween(checkIn, checkOut) {
    const a = new Date(checkIn), b = new Date(checkOut);
    if (isNaN(a) || isNaN(b)) return 0;
    const diff = Math.round((b - a) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }

  function qs(params) {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
    );
    return new URLSearchParams(clean).toString();
  }

  function initials(name) {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map(p => p[0].toUpperCase()).join("");
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  // ---- Toast notifications ----
  function ensureToastRegion() {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      document.body.appendChild(region);
    }
    return region;
  }

  function toast(message, type = "info", duration = 3800) {
    const region = ensureToastRegion();
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.setAttribute("role", "status");
    el.textContent = message;
    region.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all .25s ease";
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  // ---- Simple confirm modal (replaces window.confirm for on-brand UX) ----
  function confirmModal({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false }) {
    return new Promise((resolve) => {
      const backdrop = document.createElement("div");
      backdrop.className = "modal-backdrop open";
      backdrop.innerHTML = `
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <h3 id="modal-title">${title}</h3>
          <p>${message}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" data-action="cancel">${cancelLabel}</button>
            <button class="btn ${danger ? "btn-danger" : "btn-brass"}" data-action="confirm">${confirmLabel}</button>
          </div>
        </div>`;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) { cleanup(false); }
      });
      backdrop.querySelector('[data-action="cancel"]').addEventListener("click", () => cleanup(false));
      backdrop.querySelector('[data-action="confirm"]').addEventListener("click", () => cleanup(true));
      function cleanup(result) {
        backdrop.remove();
        resolve(result);
      }
    });
  }

  function setLoading(container, isLoading, loaderHTML = '<div class="loader-wrap"><div class="loader"></div></div>') {
    if (!container) return;
    if (isLoading) {
      container.dataset.prevContent = container.innerHTML;
      container.innerHTML = loaderHTML;
    }
  }

  function badgeClass(status) {
    if (!status) return "badge-pending";
    const s = status.toString().toUpperCase();
    if (["CONFIRMED", "APPROVED", "SUCCESS"].includes(s)) return "badge-approved";
    if (["PENDING"].includes(s)) return "badge-pending";
    if (["CANCELLED", "REJECTED", "FAILED"].includes(s)) return "badge-cancelled";
    return "badge-pending";
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  return { store, formatDate, formatCurrency, nightsBetween, qs, initials, todayISO, toast, confirmModal, setLoading, badgeClass, escapeHTML };
})();
