(function () {
  Auth.requireAdmin("../index.html");
  Nav.render({ base: "../", active: "manage-rooms" });

  const tbody = document.getElementById("rooms-tbody");
  const form = document.getElementById("room-form");
  const formTitle = document.getElementById("form-title");
  const submitBtn = document.getElementById("room-submit");
  const cancelEditBtn = document.getElementById("room-cancel-edit");
  const idField = document.getElementById("room-id");
  const hotelSelect = document.getElementById("room-hotel");

  let hotelsById = {};

  function resetForm() {
    form.reset();
    idField.value = "";
    formTitle.textContent = "Add a room";
    submitBtn.textContent = "Add room";
    cancelEditBtn.style.display = "none";
  }

  function startEdit(r) {
    idField.value = r.id;
    hotelSelect.value = r.hotelId ?? "";
    document.getElementById("room-number").value = r.roomNumber || "";
    document.getElementById("room-type").value = r.roomType || "STANDARD";
    document.getElementById("room-capacity").value = r.capacity ?? "";
    document.getElementById("room-price").value = r.pricePerNight ?? "";
    formTitle.textContent = `Editing room ${r.roomNumber}`;
    submitBtn.textContent = "Save changes";
    cancelEditBtn.style.display = "inline-flex";
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderRows(rooms) {
    if (!rooms || rooms.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-soft);">No rooms yet — add your first one above.</td></tr>`;
      return;
    }
    tbody.innerHTML = rooms.map(r => `
      <tr>
        <td class="mono">${Utils.escapeHTML(hotelsById[r.hotelId]?.name || ("#" + (r.hotelId ?? "—")))}</td>
        <td>${Utils.escapeHTML(String(r.roomNumber ?? ""))}</td>
        <td>${Utils.escapeHTML(r.roomType || "")}</td>
        <td>${r.capacity ?? "—"}</td>
        <td class="mono">${Utils.formatCurrency(r.pricePerNight)}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${r.id}">Edit</button>
            <button class="btn btn-danger btn-sm" data-delete="${r.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");

    const byId = Object.fromEntries(rooms.map(r => [String(r.id), r]));
    tbody.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => startEdit(byId[b.dataset.edit])));
    tbody.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => onDelete(b.dataset.delete)));
  }

  async function onDelete(id) {
    const ok = await Utils.confirmModal({
      title: "Delete this room?",
      message: "This room will no longer be bookable. This can't be undone.",
      confirmLabel: "Delete",
      danger: true
    });
    if (!ok) return;
    try {
      await Api.room.remove(id);
      Utils.toast("Room deleted.", "success");
      loadRooms();
    } catch (err) {
      Utils.toast(err.message || "Couldn't delete this room.", "error");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      hotelId: Number(hotelSelect.value),
      roomNumber: document.getElementById("room-number").value.trim(),
      roomType: document.getElementById("room-type").value,
      capacity: Number(document.getElementById("room-capacity").value),
      pricePerNight: Number(document.getElementById("room-price").value)
    };
    submitBtn.disabled = true;
    try {
      if (idField.value) {
        await Api.room.update(idField.value, payload);
        Utils.toast("Room updated.", "success");
      } else {
        await Api.room.create(payload);
        Utils.toast("Room added.", "success");
      }
      resetForm();
      loadRooms();
    } catch (err) {
      Utils.toast(err.message || "Couldn't save this room.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });

  cancelEditBtn.addEventListener("click", resetForm);

  async function loadHotelsForSelect() {
    try {
      const hotels = await Api.hotel.list();
      hotelsById = Object.fromEntries(hotels.map(h => [h.id, h]));
      hotelSelect.innerHTML = hotels.map(h => `<option value="${h.id}">${Utils.escapeHTML(h.name)} — ${Utils.escapeHTML(h.city || "")}</option>`).join("")
        || `<option value="">No hotels yet</option>`;
    } catch (err) {
      hotelSelect.innerHTML = `<option value="">Couldn't load hotels</option>`;
    }
  }

  async function loadRooms() {
    try {
      const rooms = await Api.room.list();
      renderRows(rooms);
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--ember);">Couldn't load rooms: ${Utils.escapeHTML(err.message)}</td></tr>`;
    }
  }

  (async function init() {
    await loadHotelsForSelect();
    await loadRooms();
  })();
})();
