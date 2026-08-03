(function () {
  Auth.requireAuth("index.html");
  Nav.render({ base: "", active: "booking-history" });

  const stub = document.getElementById("details-stub");
  const heading = document.getElementById("details-heading");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    window.location.href = "booking-history.html";
    return;
  }

  function render(b) {

    heading.textContent = `Booking #${b.bookingId}`;

    const cancellable = ["PENDING", "CONFIRMED", "APPROVED"]
      .includes((b.status || "").toUpperCase());

    stub.innerHTML = `
      <div class="stub-section stub-hotel">
        <h3>${Utils.escapeHTML(b.hotelName || "Hotel")}</h3>
        <div class="hc-city">
          ${Utils.escapeHTML(b.roomType || "")}
          ${b.roomNumber ? "· No. " + Utils.escapeHTML(String(b.roomNumber)) : ""}
        </div>
      </div>

      <div class="stub-perforation"></div>

      <div class="stub-section">

        <div class="stub-row">
          <span class="label">Status</span>
          <span class="value">
            <span class="badge ${Utils.badgeClass(b.status)}">
              ${Utils.escapeHTML(b.status || "PENDING")}
            </span>
          </span>
        </div>

        <div class="stub-row">
          <span class="label">Check in</span>
          <span class="value mono">${Utils.formatDate(b.checkInDate)}</span>
        </div>

        <div class="stub-row">
          <span class="label">Check out</span>
          <span class="value mono">${Utils.formatDate(b.checkOutDate)}</span>
        </div>

        <div class="stub-row">
          <span class="label">Guests</span>
          <span class="value">
            ${Utils.escapeHTML(String(b.numberOfGuests ?? "—"))}
          </span>
        </div>

        <div class="stub-row">
          <span class="label">Amount</span>
          <span class="value mono">
            ${Utils.formatCurrency(b.totalAmount)}
          </span>
        </div>

      </div>

      ${cancellable ? `
      <div class="stub-perforation"></div>

      <div class="stub-section">
        <button class="btn btn-danger btn-block" id="cancel-btn">
          Cancel this booking
        </button>
      </div>
      ` : ""}
    `;

    const cancelBtn = document.getElementById("cancel-btn");

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () =>
        onCancel(b.bookingId)
      );
    }
  }

  async function onCancel(bookingId) {

    const ok = await Utils.confirmModal({
      title: "Cancel this booking?",
      message: "This can't be undone. The room will be released back into availability.",
      confirmLabel: "Cancel booking",
      danger: true
    });

    if (!ok) return;

    try {

      await Api.booking.cancel(bookingId);

      Utils.toast("Booking cancelled.", "success");

      load();

    } catch (err) {

      Utils.toast(
        err.message || "Couldn't cancel this booking.",
        "error"
      );

    }
  }

  async function load() {

    try {

      const b = await Api.booking.get(id);

      render(b);

    } catch (err) {

      stub.innerHTML = `
        <div class="stub-section">
          <h3>Couldn't load this booking</h3>
          <p>${Utils.escapeHTML(err.message)}</p>
        </div>
      `;
    }
  }

  load();

})();