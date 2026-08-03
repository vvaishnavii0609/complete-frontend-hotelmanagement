(function () {
  Auth.requireAuth("index.html");
  Nav.render({ base: "", active: "booking-history" });

  const listEl = document.getElementById("bookings-list");

  function renderList(bookings) {

    if (!bookings || bookings.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3" y="7" width="18" height="13" rx="2"
              stroke="currentColor" stroke-width="1.4"/>
            <path d="M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2"
              stroke="currentColor" stroke-width="1.4"/>
          </svg>

          <h3>No bookings yet</h3>
          <p>Once you book a stay, it'll show up here.</p>

          <a href="home.html" class="btn btn-brass btn-sm">
            Find a hotel
          </a>
        </div>`;
      return;
    }

    listEl.innerHTML = bookings.map(b => `
      <div class="booking-list-item" data-id="${b.bookingId}">

        <div class="bli-main">
          <h3>
            ${Utils.escapeHTML(
              b.hotelName || ("Booking #" + b.bookingId)
            )}
          </h3>

          <div class="bli-meta">
            #${Utils.escapeHTML(String(b.bookingId))}
            •
            ${Utils.formatDate(b.checkInDate)}
            —
            ${Utils.formatDate(b.checkOutDate)}
            •
            ${Utils.formatCurrency(b.totalAmount)}
          </div>
        </div>

        <div class="bli-actions">

          <span class="badge ${Utils.badgeClass(b.status)}">
            ${Utils.escapeHTML(b.status || "PAYMENT_PENDING")}
          </span>

          <a href="booking-details.html?id=${b.bookingId}"
             class="btn btn-ghost btn-sm">
             View details
          </a>

          ${
            ["PAYMENT_PENDING", "PAID", "CONFIRMED"]
              .includes((b.status || "").toUpperCase())
              ? `
                <button
                  class="btn btn-danger btn-sm"
                  data-cancel="${b.bookingId}">
                  Cancel
                </button>
              `
              : ""
          }

        </div>

      </div>
    `).join("");

    listEl.querySelectorAll("[data-cancel]").forEach(btn => {
      btn.addEventListener("click", () =>
        onCancel(btn.dataset.cancel, btn)
      );
    });
  }

  async function onCancel(id, btn) {

    const ok = await Utils.confirmModal({
      title: "Cancel this booking?",
      message: "This can't be undone. The room will be released back into availability.",
      confirmLabel: "Cancel booking",
      danger: true
    });

    if (!ok) return;

    btn.disabled = true;
    btn.textContent = "Cancelling...";

    try {

      await Api.booking.cancel(id);

      Utils.toast("Booking cancelled.", "success");

      load();

    } catch (err) {

      Utils.toast(
        err.message || "Couldn't cancel this booking.",
        "error"
      );

      btn.disabled = false;
      btn.textContent = "Cancel";
    }
  }

  async function load() {

    Utils.setLoading(listEl, true);

    try {

      const bookings = await Api.booking.mine();

      renderList(bookings);

    } catch (err) {

      listEl.innerHTML = `
        <div class="empty-state">
          <h3>Couldn't load your bookings</h3>
          <p>${Utils.escapeHTML(err.message)}</p>
        </div>`;
    }
  }

  load();

})();