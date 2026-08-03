(function () {
  Auth.requireAdmin("../index.html");
  Nav.render({ base: "../", active: "manage-hotels" });

  const tbody = document.getElementById("hotels-tbody");
  const form = document.getElementById("hotel-form");
  const formTitle = document.getElementById("form-title");
  const submitBtn = document.getElementById("hotel-submit");
  const cancelEditBtn = document.getElementById("hotel-cancel-edit");
  const idField = document.getElementById("hotel-id");

  function resetForm() {
    form.reset();
    idField.value = "";
    formTitle.textContent = "Add a hotel";
    submitBtn.textContent = "Add hotel";
    cancelEditBtn.style.display = "none";
  }

  function startEdit(h) {
    idField.value = h.id;
    document.getElementById("hotel-name").value = h.name || "";
    document.getElementById("hotel-city").value = h.city || "";
    document.getElementById("hotel-rating").value = h.rating ?? "";
    document.getElementById("hotel-address").value = h.address || "";
    formTitle.textContent = `Editing "${h.name}"`;
    submitBtn.textContent = "Save changes";
    cancelEditBtn.style.display = "inline-flex";
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderRows(hotels) {
    if (!hotels || hotels.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-soft);">No hotels yet — add your first one above.</td></tr>`;
      return;
    }
    tbody.innerHTML = hotels.map(h => `
      <tr>
        <td><strong>${Utils.escapeHTML(h.name)}</strong></td>
        <td>${Utils.escapeHTML(h.city || "")}</td>
        <td class="mono">${h.rating ?? "—"}</td>
        <td>${Utils.escapeHTML(h.address || "—")}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${h.id}">Edit</button>
            <button class="btn btn-danger btn-sm" data-delete="${h.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");

    const byId = Object.fromEntries(hotels.map(h => [String(h.id), h]));
    tbody.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => startEdit(byId[b.dataset.edit])));
    tbody.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => onDelete(b.dataset.delete, byId[b.dataset.delete]?.name)));
  }

  async function onDelete(id, name) {
    const ok = await Utils.confirmModal({
      title: "Delete this hotel?",
      message: `"${name || "This hotel"}" and its listing will be removed. This can't be undone.`,
      confirmLabel: "Delete",
      danger: true
    });
    if (!ok) return;
    try {
      await Api.hotel.remove(id);
      Utils.toast("Hotel deleted.", "success");
      load();
    } catch (err) {
      Utils.toast(err.message || "Couldn't delete this hotel.", "error");
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById("hotel-name").value.trim(),
      city: document.getElementById("hotel-city").value.trim(),
      rating: document.getElementById("hotel-rating").value ? Number(document.getElementById("hotel-rating").value) : undefined,
      address: document.getElementById("hotel-address").value.trim()
    };
    submitBtn.disabled = true;
    try {
      if (idField.value) {
        await Api.hotel.update(idField.value, payload);
        Utils.toast("Hotel updated.", "success");
      } else {
        await Api.hotel.create(payload);
        Utils.toast("Hotel added.", "success");
      }
      resetForm();
      load();
    } catch (err) {
      Utils.toast(err.message || "Couldn't save this hotel.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  });

  cancelEditBtn.addEventListener("click", resetForm);

  async function load() {
    try {
      const hotels = await Api.hotel.list();
      renderRows(hotels);
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--ember);">Couldn't load hotels: ${Utils.escapeHTML(err.message)}</td></tr>`;
    }
  }

  load();
})();
