(function () {
  Nav.render({ base: "", active: "hotels" });

  const K = window.APP_CONFIG.STORAGE;
  const listEl = document.getElementById("rooms-list");

  const search = Utils.store.get(K.SEARCH);
  const hotel = Utils.store.get(K.SELECTED_HOTEL);

  if (!search || !hotel || !hotel.hotelId) {
    window.location.href = "hotels.html";
    return;
  }

  document.getElementById("hotel-city").textContent = hotel.hotelCity || "Hotel";
  document.getElementById("hotel-name").textContent = hotel.hotelName || "Choose a room";
  const nights = Utils.nightsBetween(search.checkInDate, search.checkOutDate);
  document.getElementById("stay-sub").textContent =
    `${Utils.formatDate(search.checkInDate)} — ${Utils.formatDate(search.checkOutDate)} · ${nights} night${nights === 1 ? "" : "s"} · ${search.guests} guest${search.guests === 1 ? "" : "s"}`;

  function roomIcon() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="3" y="10" width="18" height="9" rx="1.4" stroke="currentColor" stroke-width="1.5"/><path d="M3 14h18" stroke="currentColor" stroke-width="1.5"/><path d="M6 10V7a2 2 0 012-2h8a2 2 0 012 2v3" stroke="currentColor" stroke-width="1.5"/></svg>`;
  }

  function renderRooms(rooms) {
    if (!rooms || rooms.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2" stroke="currentColor" stroke-width="1.4"/></svg>
          <h3>No rooms available for these dates</h3>
          <p>Try adjusting your check-in or check-out dates.</p>
          <a href="home.html" class="btn btn-brass btn-sm">Change dates</a>
        </div>`;
      return;
    }

    listEl.innerHTML = rooms.map(r => `
      <article class="room-card">
        <span class="room-type-tag">${Utils.escapeHTML(r.roomType || "ROOM")}</span>
        <h3>Room ${Utils.escapeHTML(r.roomNumber ?? "")}</h3>
        <div class="room-meta">
          <span>${roomIcon()}</span>
          <span>Sleeps <strong>${Utils.escapeHTML(String(r.capacity ?? "—"))}</strong></span>
        </div>
        <div class="room-price">${Utils.formatCurrency(r.pricePerNight)}<span> / night</span></div>
        <button class="btn btn-ink btn-block" data-select-room='${JSON.stringify({
          roomId: r.id, roomNumber: r.roomNumber, roomType: r.roomType, price:r.pricePerNight, capacity: r.capacity
        }).replace(/'/g, "&#39;")}'>Select room</button>
      </article>
    `).join("");

    listEl.querySelectorAll("[data-select-room]").forEach(btn => {
      btn.addEventListener("click", () => onSelectRoom(JSON.parse(btn.getAttribute("data-select-room"))));
    });
  }

  function onSelectRoom(room) {
    Utils.store.set(K.SELECTED_ROOM, room);
    // Book Now workflow: token missing -> sign in first; token present -> straight to summary.
    if (!Auth.isLoggedIn()) {
      sessionStorage.setItem("hbRedirectAfterLogin", "booking-summary.html");
      Utils.toast("Sign in to continue booking.", "info");
      window.location.href = "index.html";
    } else {
      window.location.href = "booking-summary.html";
    }
  }

  async function load() {
    try {
      const rooms = await Api.room.byHotel(hotel.hotelId, {
        guests: search.guests,
        checkInDate: search.checkInDate,
        checkOutDate: search.checkOutDate
      });
      renderRooms(rooms);
    } catch (err) {
      listEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>Couldn't load rooms</h3>
          <p>${Utils.escapeHTML(err.message)}</p>
        </div>`;
    }
  }

  load();
})();
