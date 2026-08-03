(function () {
  Auth.requireAuth("index.html");
  Nav.render({ base: "", active: "hotels" });

  const K = window.APP_CONFIG.STORAGE;
  const stub = document.getElementById("payment-stub");
  const booking = Utils.store.get(K.ACTIVE_BOOKING);
  const hotel = Utils.store.get(K.SELECTED_HOTEL);
  const room = Utils.store.get(K.SELECTED_ROOM);

  if (!booking || !booking.id) {
    Utils.toast("No booking to pay for yet.", "info");
    window.location.href = "hotels.html";
    return;
  }

  document.getElementById("booking-id-eyebrow").textContent = "#" + booking.id;

  const methods = [
    { key: "UPI", label: "UPI", icon: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 12h16M4 12l5-5M4 12l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { key: "CARD", label: "Card", icon: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3 10h18" stroke="currentColor" stroke-width="1.6"/></svg>' },
    { key: "NET_BANKING", label: "Net Banking", icon: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 10l9-6 9 6M5 10v9M19 10v9M9 10v9M15 10v9M3 19h18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
  ];

  let selectedMethod = "UPI";

  function render() {
    stub.innerHTML = `
      <div class="stub-section">
        <div class="stub-row"><span class="label">Hotel</span><span class="value">${Utils.escapeHTML(hotel?.hotelName || "—")}</span></div>
        <div class="stub-row"><span class="label">Room</span><span class="value">${Utils.escapeHTML(room?.roomType || "")} · No. ${Utils.escapeHTML(String(room?.roomNumber ?? ""))}</span></div>
        <div class="stub-row"><span class="label">Booking status</span><span class="value"><span class="badge ${Utils.badgeClass(booking.status)}">${Utils.escapeHTML(booking.status || "PENDING")}</span></span></div>
      </div>
      <div class="stub-perforation"></div>
      <div class="stub-section">
        <label style="display:block;font-size:0.82rem;font-weight:700;color:var(--ink);margin-bottom:10px;">Pay with</label>
        <div class="pay-methods" id="pay-methods">
          ${methods.map(m => `
            <div class="pay-method ${m.key === selectedMethod ? "selected" : ""}" data-method="${m.key}">
              ${m.icon}${m.label}
            </div>`).join("")}
        </div>
      </div>
      <div class="stub-perforation"></div>
      <div class="stub-section">
        <div class="stub-total"><span class="label">Amount to pay</span><span class="value">${Utils.formatCurrency(booking.amount)}</span></div>
        <div class="stub-actions">
          <button class="btn btn-brass btn-block" id="pay-now">Pay ${Utils.formatCurrency(booking.amount)}</button>
        </div>
      </div>`;

    stub.querySelectorAll("[data-method]").forEach(el => {
      el.addEventListener("click", () => {
        selectedMethod = el.dataset.method;
        stub.querySelectorAll("[data-method]").forEach(x => x.classList.toggle("selected", x === el));
      });
    });
    document.getElementById("pay-now").addEventListener("click", onPay);
  }

async function onPay() {
    const btn = document.getElementById("pay-now");
    btn.disabled = true;
    btn.textContent = "Processing…";

    try {
        const payment = await Api.payment.pay({
            bookingId: booking.id,
            paymentMethod: selectedMethod
        });

        Utils.store.set(K.ACTIVE_BOOKING, {
            ...booking,
            paymentId: payment.paymentId,
            paymentStatus: payment.paymentStatus,
            amount: payment.amount
        });

        window.location.href = "payment-success.html";

    } catch (err) {
        Utils.toast(err.message || "Payment failed. Please try again.", "error");
        btn.disabled = false;
        btn.textContent = `Pay ${Utils.formatCurrency(booking.amount)}`;
    }
}
  render();
})();
