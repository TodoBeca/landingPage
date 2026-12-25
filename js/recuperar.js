// Pedir el enlace para cambiar la contraseña
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $("form-clave");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    ponerError("general");
    const email = $("email").value.trim();
    if (!ponerError("email", emailValido(email) ? "" : "Escribí tu correo completo.")) return $("email").focus();
    await conBoton(form.querySelector("[type=submit]"), "Enviando…", async () => {
      try {
        const r = await enviarDatos(CONFIG.API_URL_POST_PASSRECOVER, { email });
        // No se aclara si la cuenta existe: eso no hay que contárselo a cualquiera
        if (!r.ok && r.estado !== 404) return ponerError("general", "No pudimos enviar el correo. Probá de nuevo en unos minutos.");
        $("hecho-texto").textContent = `Si hay una cuenta con ${email}, te llega un enlace para elegir una contraseña nueva. Sirve durante 30 minutos. Si no lo ves, buscalo en spam.`;
        $("pedido").hidden = true;
        $("hecho").hidden = false;
        window.scrollTo(0, 0);
      } catch {
        ponerError("general", "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.");
      }
    });
  });
})();
