(function () {
  Auth.requireAuth("index.html");
  Nav.render({ base: "", active: "hotels" });

  const K = window.APP_CONFIG.STORAGE;
  const booking = Utils.store.get(K.ACTIVE_BOOKING);
  const hotel = Utils.store.get(K.SELECTED_HOTEL);
  const details = document.getElementById("success-details");

  if (!booking) {
    window.location.href = "home.html";
    return;
  }

  details.innerHTML = `
    <div class="stub-row"><span class="label">Booking ID</span><span class="value mono">#${Utils.escapeHTML(String(booking.id))}</span></div>
    <div class="stub-row"><span class="label">Hotel</span><span class="value">${Utils.escapeHTML(hotel?.hotelName || "—")}</span></div>
    <div class="stub-row"><span class="label">Amount paid</span><span class="value mono">${Utils.formatCurrency(booking.amount)}</span></div>
    <div class="stub-row"><span class="label">Payment status</span><span class="value"><span class="badge ${Utils.badgeClass(booking.paymentStatus || "SUCCESS")}">${Utils.escapeHTML(booking.paymentStatus || "SUCCESS")}</span></span></div>
  `;

  // Clear the in-progress flow state now that it's complete — the source of
  // truth for this booking is the backend from here on.
  Utils.store.remove(K.SELECTED_ROOM);
  Utils.store.remove(K.ACTIVE_BOOKING);
})();
