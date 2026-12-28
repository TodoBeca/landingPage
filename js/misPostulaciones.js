// "Mis postulaciones" en el perfil: las becas a las que la persona se quiere presentar
(async function () {
  const zona = document.getElementById("mis-postulaciones");
  if (!postulaciones.conSesion()) return;
  await postulaciones.cumplirPendiente();
  let mias = await postulaciones.traer().catch(() => []);

  const crear = (etiqueta, props) => Object.assign(document.createElement(etiqueta), props);
  const fecha = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString("es-AR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

  function mostrar() {
    zona.hidden = !mias.length;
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
        const quitar = crear("button", { type: "button", className: "enlace", textContent: "Quitar" });
        quitar.setAttribute("aria-label", `Quitar ${p.nombre}`);
        quitar.onclick = async () => {
          quitar.disabled = true;
          try {
            await postulaciones.quitar(p.beca);
            mias = mias.filter((x) => x !== p);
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
  if (window.location.hash === "#mis-postulaciones" && mias.length) setTimeout(() => zona.scrollIntoView(), 600);
})();
