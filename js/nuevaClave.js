// Elegir la contraseña nueva. Llega desde el mail, con ?token=
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $("form-clave");
  const token = new URLSearchParams(location.search).get("token");
  const vencido = () => ponerError("general", "Este enlace ya no sirve. Pedí uno nuevo desde “¿Olvidaste tu contraseña?”, en iniciar sesión.");
  if (!token) vencido();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    ponerError("general");
    if (!token) return vencido();
    const clave = $("password").value;
    if (!ponerError("password", clave.length < 8 ? "Tiene que tener al menos 8 caracteres." : "")) return $("password").focus();
    await conBoton(form.querySelector("[type=submit]"), "Guardando…", async () => {
      try {
        const r = await fetch(CONFIG.API_URL_POST_PASSRESET, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, newPassword: clave }),
        });
        if (r.status === 400) return vencido();
        if (!r.ok) throw new Error();
        $("pedido").hidden = true;
        $("hecho").hidden = false;
      } catch {
        ponerError("general", "No pudimos guardar el cambio. Probá de nuevo.");
      }
    });
  });
})();
