(function () {
  var form = document.getElementById("loginForm");
  var errorEl = document.getElementById("loginError");
  var btn = document.getElementById("loginBtn");

  function showError(msg) {
    errorEl.textContent = msg || "";
    errorEl.style.display = msg ? "block" : "none";
  }

  async function redirectIfLoggedIn() {
    if (!window.sb) return;
    var res = await window.sb.auth.getSession();
    if (res.data && res.data.session) {
      window.location.replace("/vendeur/");
    }
  }

  redirectIfLoggedIn();

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    showError("");
    if (!window.sb) {
      showError("Configuration Supabase manquante. Vérifiez les variables d'environnement.");
      return;
    }
    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;
    if (!email || !password) {
      showError("Veuillez saisir votre e-mail et votre mot de passe.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Connexion...";
    var result = await window.sb.auth.signInWithPassword({ email: email, password: password });
    if (result.error) {
      showError("E-mail ou mot de passe incorrect.");
      btn.disabled = false;
      btn.textContent = "Se connecter";
      return;
    }
    window.location.replace("/vendeur/");
  });
})();
