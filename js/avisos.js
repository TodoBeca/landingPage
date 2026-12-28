// Llega desde el pie del mail de becas nuevas
(function () {
  const $ = (id) => document.getElementById(id);
  const token = new URLSearchParams(location.search).get("token") || "";
  const boton = $("avisos-boton");
  boton.addEventListener("click", () =>
    conBoton(boton, "Un momento…", async () => {
      const r = await enviarDatos(CONFIG.API_URL_BAJA_AVISOS, { token }).catch(() => ({ estado: 0 }));
      if (r.ok) {
        $("avisos-icono").className = "fa-solid fa-check cuenta-icono";
        $("avisos-titulo").textContent = "Listo, no te escribimos más";
        $("avisos-texto").textContent = "Si cambiás de idea, lo volvés a activar en tu perfil.";
        boton.hidden = true;
      } else if (r.estado === 400) {
        $("avisos-titulo").textContent = "Este enlace no sirve";
        $("avisos-texto").textContent = "Entrá a tu perfil y destildá los avisos en “Qué buscás”.";
        boton.hidden = true;
      } else $("avisos-texto").textContent = "No pudimos hacerlo en este momento. Probá de nuevo en un minuto.";
    })
  );
})();
