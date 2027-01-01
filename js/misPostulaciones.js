// "Mis Favoritos" en el perfil: las becas guardadas y, en cada una, si pidió el recordatorio
(async function () {
  const zona = document.getElementById("mis-postulaciones");
  if (!postulaciones.conSesion()) return;
  await postulaciones.cumplirPendiente();
  let fallo = false;
  let mias = await postulaciones.traer().catch(() => ((fallo = true), []));

  const crear = (etiqueta, props) => Object.assign(document.createElement(etiqueta), props);
  const fecha = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString("es-AR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

  function mostrar() {
    zona.hidden = false;
    perfilOrden.favoritos(mias.length);
    zona.querySelector("p").textContent = fallo
      ? "No pudimos cargarlas. Probá de nuevo en un minuto."
      : mias.length
      ? "Por fecha de cierre. Activá el recordatorio en las que quieras y te escribimos antes de que cierren."
      : "Todavía no guardaste ninguna. Tocá el corazón en las que te interesen.";
    const enlace = zona.querySelector(":scope > a");
    enlace.href = mias.length ? "/asesoramiento.html" : "/index.html#site-section";
    enlace.textContent = mias.length ? "¿Vemos juntos cómo venís?" : "Buscar becas";
    const cerrada = (p) => !!p.cierre && postulaciones.dias(p.cierre) < 0;
    const orden = [...mias].sort((a, b) => cerrada(a) - cerrada(b) || (a.cierre || "9").localeCompare(b.cierre || "9"));
    zona.querySelector(".filas").replaceChildren(
      ...orden.map((p) => {
        const fila = crear("div", { className: "fila" });
        const datos = crear("div");
        const nombre = crear("strong");
        nombre.append(crear("a", { href: p.slug ? `/${p.slug}` : `/templateBeca.html?id=${p.beca}`, textContent: p.nombre }));
        const n = p.cierre ? postulaciones.dias(p.cierre) : null;
        datos.append(nombre, !p.cierre ? "Sin fecha de cierre fija" : n < 0 ? `Cerró el ${fecha(p.cierre)}` : `Cierra el ${fecha(p.cierre)}`);
        fila.append(datos);
        if (n !== null && n >= 0) fila.append(crear("em", { className: `estado${n <= 14 ? " falta" : ""}`, textContent: postulaciones.enPalabras(n) }));
        if (postulaciones.avisamos({ fechaFinAplicacion: p.cierre })) {
          const campana = crear("button", { type: "button", className: "enlace campana", innerHTML: `<i class="fa-${p.avisar ? "solid" : "regular"} fa-bell" aria-hidden="true"></i>${p.avisar ? "Recordatorio activado" : "Recordármela"}` });
          campana.setAttribute("aria-pressed", String(p.avisar));
          campana.setAttribute("aria-label", `Recordatorio de ${p.nombre}`);
          campana.onclick = async () => {
            campana.disabled = true;
            try {
              p.avisar = (await postulaciones.anotar(p.beca, !p.avisar)).avisar;
              mostrar();
            } catch {
              campana.disabled = false;
              sesionPerfil.avisar("No pudimos cambiarlo. Probá de nuevo.", true);
            }
          };
          fila.append(campana);
        }
        const quitar = crear("button", { type: "button", className: "enlace", textContent: "Quitar" });
        quitar.setAttribute("aria-label", `Quitar ${p.nombre}`);
        quitar.onclick = async () => {
          quitar.disabled = true;
          try {
            await postulaciones.quitar(p.beca);
            mias = mias.filter((x) => x !== p);
            corazones.soltar(p.beca);
            mostrar();
          } catch {
            quitar.disabled = false;
            sesionPerfil.avisar("No pudimos quitarla. Probá de nuevo.", true);
          }
        };
        fila.append(quitar);
        return fila;
      })
    );
  }
  mostrar();
  // Guardó o sacó una con el corazón, en "Becas para vos"
  document.addEventListener("favoritos", async () => {
    mias = await postulaciones.traer().catch(() => mias);
    mostrar();
  });
  if (window.location.hash === "#mis-postulaciones") setTimeout(() => zona.scrollIntoView(), 600);
})();
