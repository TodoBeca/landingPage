// Llega desde el mail: confirma el correo, inicia la sesión y lleva al perfil
(async function () {
  const $ = (id) => document.getElementById(id);
  const token = new URLSearchParams(location.search).get("token");

  function mostrar(icono, titulo, texto, boton) {
    $("confirmar-icono").className = `${icono} cuenta-icono`;
    $("confirmar-titulo").textContent = titulo;
    $("confirmar-texto").textContent = texto;
    if (!boton) return;
    $("confirmar-boton").textContent = boton.texto;
    $("confirmar-boton").href = boton.url;
    $("confirmar-boton").hidden = false;
  }

  const espera = setTimeout(() => ($("confirmar-texto").textContent = "Un momento más, ya casi está."), 5000);
  try {
    const r = await enviarDatos(CONFIG.API_URL_CONFIRMAR, { token: token || "" });
    clearTimeout(espera);
    if (r.ok) {
      const usuario = guardarSesion(r.datos.token, r.datos.user, true);
      sessionStorage.removeItem("emailPendiente");
      history.replaceState(null, "", "/confirmar.html");
      actualizarUI();
      mostrar(
        "fa-solid fa-check",
        `¡Listo, ${usuario.personalData.firstName}!`,
        "Tu cuenta ya está activa. Subí tu CV, completamos tu perfil y te decimos qué becas podés pedir.",
        { texto: "Completar mi perfil", url: "/completar.html" }
      );
    } else if (r.estado === 400) {
      mostrar(
        "fa-solid fa-link-slash",
        "Este enlace ya no sirve",
        "Puede que ya lo hayas usado. Probá iniciar sesión: si falta confirmar tu correo, te ofrecemos mandarte otro.",
        { texto: "Iniciar sesión", url: "/login.html" }
      );
    } else throw new Error();
  } catch {
    clearTimeout(espera);
    mostrar("fa-solid fa-triangle-exclamation", "No pudimos confirmar tu correo", "Puede ser un problema de conexión. Probá de nuevo.", {
      texto: "Probar de nuevo",
      url: location.href,
    });
  }
})();
