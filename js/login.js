// Iniciar sesión
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $("form-ingreso");

  // Se vuelve a la página del sitio donde estaba, salvo a las de la cuenta
  function paginaAnterior() {
    try {
      // Había tocado "Mandame un recordatorio": vuelve a esa beca
      const elegida = JSON.parse(localStorage.getItem("quieroPresentarme") || "null");
      if (elegida && Date.now() - elegida.cuando < 3 * 864e5 && /^\/[\w-]/.test(elegida.url)) return elegida.url;
      const anterior = new URL(document.referrer);
      if (
        anterior.origin === window.location.origin &&
        !/(login|register|recover|reset-password|confirmar)/.test(anterior.pathname)
      ) {
        return anterior.href;
      }
    } catch {} // sin página anterior
    return "/index.html";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    ponerError("general");
    const email = $("email").value.trim();
    const clave = $("password").value;
    const okEmail = ponerError("email", emailValido(email) ? "" : "Escribí tu correo completo.");
    const okClave = ponerError("password", clave ? "" : "Escribí tu contraseña.");
    if (!okEmail || !okClave) return (okEmail ? $("password") : $("email")).focus();

    await conBoton(form.querySelector("[type=submit]"), "Entrando…", async () => {
      try {
        const r = await enviarDatos(CONFIG.API_URL_POST_LOGIN, { userEmail: email, userPassword: clave });
        if (r.estado === 402) {
          sessionStorage.setItem("emailPendiente", email);
          window.location.href = "/register.html?revisar=1";
          return;
        }
        if (!r.ok) {
          const texto = r.estado === 401 ? "El correo o la contraseña no coinciden." : "No pudimos iniciar la sesión. Probá de nuevo.";
          return ponerError("general", texto);
        }
        const datos = await fetch(`${CONFIG.API_URL_GET_USER}?userEmail=${encodeURIComponent(email)}`, {
          headers: { Authorization: `Bearer ${r.datos.token}` },
        });
        if (!datos.ok) throw new Error();
        const usuario = guardarSesion(r.datos.token, await datos.json(), $("rememberMe").checked);
        window.location.href = usuario.perfilIncompleto ? "/completar.html" : paginaAnterior();
      } catch {
        ponerError("general", "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.");
      }
    });
  });
})();
