(function () {
  Auth.requireAdmin("../index.html");
  Nav.render({ base: "../", active: "manage-bookings" });

  const tbody = document.getElementById("bookings-tbody");
  document.getElementById("refresh-btn").addEventListener("click", load);

  function renderRows(bookings) {
    if (!bookings || bookings.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-soft);">No pending bookings right now.</td></tr>`;
      return;
    }
    tbody.innerHTML = bookings.map(b => `
      <tr data-row="${b.bookingId}">
        <td class="mono">#${Utils.escapeHTML(String(b.bookingId))}</td>
<td>${Utils.escapeHTML(String(b.userId))}</td>
        <td>${Utils.escapeHTML(b.hotelName || "—")}</td>
        <td>${Utils.escapeHTML(b.roomType || "")} ${b.roomNumber ? "· " + Utils.escapeHTML(String(b.roomNumber)) : ""}</td>
        <td class="mono">${Utils.formatDate(b.checkInDate)} — ${Utils.formatDate(b.checkOutDate)}</td>
        <td><span class="badge ${Utils.badgeClass(b.status)}">${Utils.escapeHTML(b.status || "PAYMENT_PENDING")}</span></td>
        <td>
          <div class="table-actions">
            <button class="btn btn-brass btn-sm" data-approve="${b.bookingId}">Approve</button>
            <button class="btn btn-danger btn-sm" data-reject="${b.bookingId}">Reject</button>
          </div>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-approve]").forEach(b => b.addEventListener("click", () => onAction("approve", b.dataset.approve)));
    tbody.querySelectorAll("[data-reject]").forEach(b => b.addEventListener("click", () => onAction("reject", b.dataset.reject)));
  }

  async function onAction(action, id) {
    const isApprove = action === "approve";
    const ok = await Utils.confirmModal({
      title: isApprove ? "Approve this booking?" : "Reject this booking?",
      message: isApprove
        ? "The guest will be notified their stay is confirmed."
        : "The guest will be notified their booking was rejected.",
      confirmLabel: isApprove ? "Approve" : "Reject",
      danger: !isApprove
    });
    if (!ok) return;
    try {
      if (isApprove) await Api.booking.approve(id);
      else await Api.booking.reject(id);
      Utils.toast(`Booking #${id} ${isApprove ? "approved" : "rejected"}.`, "success");
      load();
    } catch (err) {
      Utils.toast(err.message || "Couldn't update this booking.", "error");
    }
  }

  async function load() {
    tbody.innerHTML = `<tr><td colspan="7"><div class="loader-wrap"><div class="loader"></div></div></td></tr>`;
    try {
      const bookings = await Api.booking.pending();
      renderRows(bookings);
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="color:var(--ember);">Couldn't load pending bookings: ${Utils.escapeHTML(err.message)}</td></tr>`;
    }
  }

  load();
})();
