(function () {
  Nav.render({ base: "", active: "" });

  // Already signed in? Skip straight past the login form.
  if (Auth.isLoggedIn()) {
    window.location.href = Auth.isAdmin() ? "admin/admin-dashboard.html" : "home.html";
    return;
  }

  const form = document.getElementById("login-form");
  const submitBtn = document.getElementById("login-submit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in…";
    try {
      const res = await Api.user.login(email, password);
      Auth.saveSession({ token: res.token, name: res.name, role: res.role });
      Utils.toast(`Welcome back, ${res.name || "there"}.`, "success");

      const redirectTo = Auth.popRedirectTarget();
      if (res.role === "ADMIN") {
        window.location.href = "admin/admin-dashboard.html";
      } else if (redirectTo) {
        window.location.href = redirectTo;
      } else {
        window.location.href = "home.html";
      }
    } catch (err) {
      Utils.toast(err.message || "Sign in failed. Check your details and try again.", "error");
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign in";
    }
  });
})();
