(function () {
  Nav.render({ base: "", active: "home" });

  const form = document.getElementById("search-form");
  const checkin = document.getElementById("s-checkin");
  const checkout = document.getElementById("s-checkout");

  // Sensible defaults so the date pickers aren't empty, and keep checkout > checkin.
  const today = new Date();
  const inDefault = new Date(today); inDefault.setDate(inDefault.getDate() + 7);
  const outDefault = new Date(today); outDefault.setDate(outDefault.getDate() + 10);
  checkin.value = inDefault.toISOString().slice(0, 10);
  checkout.value = outDefault.toISOString().slice(0, 10);
  checkin.min = Utils.todayISO();
  checkout.min = checkin.value;

  checkin.addEventListener("change", () => {
    checkout.min = checkin.value;
    if (checkout.value < checkin.value) checkout.value = checkin.value;
  });

  // Pre-fill from a previous search, if any.
  const prev = Utils.store.get(window.APP_CONFIG.STORAGE.SEARCH);
  if (prev) {
    document.getElementById("s-city").value = prev.city || "";
    if (prev.checkInDate) checkin.value = prev.checkInDate;
    if (prev.checkOutDate) checkout.value = prev.checkOutDate;
    if (prev.guests) document.getElementById("s-guests").value = prev.guests;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      city: document.getElementById("s-city").value.trim(),
      checkInDate: checkin.value,
      checkOutDate: checkout.value,
      guests: Number(document.getElementById("s-guests").value)
    };

    if (!payload.city) { Utils.toast("Enter a city to search.", "error"); return; }
    if (Utils.nightsBetween(payload.checkInDate, payload.checkOutDate) <= 0) {
      Utils.toast("Check-out must be after check-in.", "error");
      return;
    }

    Utils.store.set(window.APP_CONFIG.STORAGE.SEARCH, payload);

    const btn = document.getElementById("search-submit");
    btn.disabled = true;
    btn.textContent = "Searching…";
    try {
      // Warm the results so hotels.html can render instantly from cache,
      // but hotels.html will re-fetch on its own too — this is just a nicety.
      await Api.hotel.search(payload);
      window.location.href = "hotels.html";
    } catch (err) {
      Utils.toast(err.message || "Search failed.", "error");
      btn.disabled = false;
      btn.textContent = "Search hotels";
    }
  });
})();
