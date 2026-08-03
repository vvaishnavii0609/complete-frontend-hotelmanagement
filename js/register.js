(function () {
  Nav.render({ base: "", active: "" });

  if (Auth.isLoggedIn()) {
    window.location.href = Auth.isAdmin() ? "admin/admin-dashboard.html" : "home.html";
    return;
  }

  const form = document.getElementById("register-form");
  const submitBtn = document.getElementById("register-submit");
  const confirmField = document.getElementById("confirm").closest(".field");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const role = document.getElementById("role").value.trim();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;
    if (!name || !email || !password) {
        Utils.toast("All fields are required.", "error");
        return;
    }

    if (password !== confirm) {
      confirmField.classList.add("has-error");
      return;
    }
    confirmField.classList.remove("has-error");

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating account…";
    try {
      await Api.user.signup({ name, email, password, role });
      Utils.toast("Account created. Please sign in.", "success");
      window.location.href = "index.html";
    } catch (err) {
      Utils.toast(err.message || "Couldn't create account. Try a different email.", "error");
      submitBtn.disabled = false;
      submitBtn.textContent = "Create account";
    }
  });
})();
