(function () {
  Nav.render({ base: "", active: "hotels" });

  const K = window.APP_CONFIG.STORAGE;
  const listEl = document.getElementById("hotels-list");
  const headingEl = document.getElementById("results-heading");
  const subEl = document.getElementById("results-sub");

  const search = Utils.store.get(K.SEARCH);
  if (!search || !search.city) {
    window.location.href = "home.html";
    return;
  }

  headingEl.textContent = `Stays in ${search.city}`;
  const nights = Utils.nightsBetween(search.checkInDate, search.checkOutDate);
  subEl.textContent = `${Utils.formatDate(search.checkInDate)} — ${Utils.formatDate(search.checkOutDate)} · ${nights} night${nights === 1 ? "" : "s"} · ${search.guests} guest${search.guests === 1 ? "" : "s"}`;

  const buildingSVG = `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="18" width="40" height="70" rx="2" fill="none" stroke="#F2ECDD" stroke-width="1.6"/>
      <line x1="20" y1="88" x2="80" y2="88" stroke="#E3BE6E" stroke-width="1.6"/>
      ${[0,1,2,3].map(row => [0,1,2].map(col => `<rect x="${37 + col*10}" y="${28 + row*13}" width="6" height="8" fill="#E3BE6E" opacity="${(row+col)%3===0 ? 0.9 : 0.35}"/>`).join("")).join("")}
      <path d="M42 88V70a8 8 0 0116 0v18" fill="none" stroke="#F2ECDD" stroke-width="1.6"/>
    </svg>`;

  function starRow(rating) {
    const r = Math.round(Number(rating) || 0);
    let out = "";
    for (let i = 1; i <= 5; i++) out += i <= r ? "★" : `<span class="dim">★</span>`;
    return out;
  }

  function renderHotels(hotels) {
    if (!hotels || hotels.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <svg viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11z" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="10" r="2.4" stroke="currentColor" stroke-width="1.4"/></svg>
          <h3>No hotels found for ${Utils.escapeHTML(search.city)}</h3>
          <p>Try a different city or adjust your dates.</p>
          <a href="home.html" class="btn btn-brass btn-sm">Search again</a>
        </div>`;
      return;
    }

    listEl.innerHTML = hotels.map((h, i) => `
      <article class="hotel-card">
        <div class="hc-visual tone-${(i % 4) + 1}">${buildingSVG}</div>
        <div class="hc-body">
          <h3>${Utils.escapeHTML(h.name)}</h3>
          <div class="hc-city">${Utils.escapeHTML(h.city || search.city)}</div>
          <div class="hc-stars" aria-label="Rating ${h.rating || 0} out of 5">${starRow(h.rating)}</div>
          <button class="btn btn-brass btn-block" data-view-rooms="${h.id}" data-name="${Utils.escapeHTML(h.name)}" data-city="${Utils.escapeHTML(h.city || search.city)}">View rooms</button>
        </div>
      </article>
    `).join("");

    listEl.querySelectorAll("[data-view-rooms]").forEach(btn => {
      btn.addEventListener("click", () => {
        Utils.store.set(K.SELECTED_HOTEL, {
          hotelId: btn.dataset.viewRooms,
          hotelName: btn.dataset.name,
          hotelCity: btn.dataset.city
        });
        window.location.href = "rooms.html";
      });
    });
  }

  async function load() {
    try {
      const hotels = await Api.hotel.search(search);
      renderHotels(hotels);
    } catch (err) {
      listEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>Couldn't load hotels</h3>
          <p>${Utils.escapeHTML(err.message)}</p>
          <a href="home.html" class="btn btn-ghost btn-sm">Back to search</a>
        </div>`;
    }
  }

  load();
})();
