(function () {
  Auth.requireAuth("index.html");
  Nav.render({ base: "", active: "hotels" });

  const K = window.APP_CONFIG.STORAGE;
  const stub = document.getElementById("summary-stub");

  const search = Utils.store.get(K.SEARCH);
  const hotel = Utils.store.get(K.SELECTED_HOTEL);
  const room = Utils.store.get(K.SELECTED_ROOM);

  if (!search || !hotel || !room) {
    Utils.toast("Select a room before reviewing your booking.", "info");
    window.location.href = "hotels.html";
    return;
  }

  const nights = Utils.nightsBetween(search.checkInDate, search.checkOutDate);
const total = nights * Number(room.price || 0);
  function render() {
    stub.innerHTML = `
      <div class="stub-section stub-hotel">
        <h3>${Utils.escapeHTML(hotel.hotelName)}</h3>
        <div class="hc-city">${Utils.escapeHTML(hotel.hotelCity || "")}</div>
      </div>
      <div class="stub-perforation"></div>
      <div class="stub-section">
        <div class="stub-row"><span class="label">Room</span><span class="value">${Utils.escapeHTML(room.roomType || "")} · No. ${Utils.escapeHTML(String(room.roomNumber ?? ""))}</span></div>
        <div class="stub-row"><span class="label">Check in</span><span class="value mono">${Utils.formatDate(search.checkInDate)}</span></div>
        <div class="stub-row"><span class="label">Check out</span><span class="value mono">${Utils.formatDate(search.checkOutDate)}</span></div>
        <div class="stub-row"><span class="label">Guests</span><span class="value">${Utils.escapeHTML(String(search.guests))}</span></div>
        <div class="stub-row"><span class="label">Nights</span><span class="value">${nights}</span></div>
        <div class="stub-row"><span class="label">Rate</span><span class="value mono">${Utils.formatCurrency(room.price)} / night</span></div>
      </div>
      <div class="stub-perforation"></div>
      <div class="stub-section">
        <div class="stub-total"><span class="label">Total due</span><span class="value">${Utils.formatCurrency(total)}</span></div>
        <div class="stub-actions">
          <a href="rooms.html" class="btn btn-ghost">Change room</a>
          <button class="btn btn-brass" id="confirm-booking">Confirm booking</button>
        </div>
      </div>`;

    document.getElementById("confirm-booking").addEventListener("click", onConfirm);
  }

  async function onConfirm() {
    const btn = document.getElementById("confirm-booking");
    btn.disabled = true;
    btn.textContent = "Confirming…";
    try {
      const booking = await Api.booking.create({
        roomId: room.roomId,
        checkInDate: search.checkInDate,
        checkOutDate: search.checkOutDate,
numberOfGuests: search.guests      });
      Utils.store.set(K.ACTIVE_BOOKING, { id: booking.bookingId, status: booking.status, amount: total });
      window.location.href = "payment.html";
    } catch (err) {
      Utils.toast(err.message || "Couldn't confirm the booking.", "error");
      btn.disabled = false;
      btn.textContent = "Confirm booking";
    }
  }

  render();
})();
