// "Guardar en Favoritos" y "Mandame un recordatorio", en la página de cada beca
async function mostrarPostular(beca, cumple) {
  const $ = (id) => document.getElementById(`postular${id}`);
  const [caja, titulo, texto, favorita, recordar] = ["", "-titulo", "-texto", "-favorita", "-recordar"].map($);
  if (!sigueAbierta(beca)) return;
  const cierre = (beca.fechaFinAplicacion || "").slice(0, 10);
  const faltan = cierre ? postulaciones.dias(cierre) : null;
  const hayAvisos = postulaciones.avisamos(beca);
  let estado = null; // null: sin guardar · { avisar }: guardada, con o sin recordatorio

  // Solo se prometen los avisos que todavía pueden llegar
  function avisos() {
    const quedan = [[30, "un mes"], [14, "dos semanas"], [3, "tres días"]].filter(([d]) => faltan > d).map(([, t]) => t);
    const cuantos = ["un recordatorio", "dos recordatorios", "tres recordatorios"][quedan.length - 1];
    return `${cuantos} por correo: ${new Intl.ListFormat("es").format(quedan)} antes de que cierre.`;
  }
  function explicar() {
    if (faltan === null) return "No tiene fecha de cierre fija. Guardala para no perderla de vista.";
    if (!hayAvisos) return `${postulaciones.enPalabras(faltan)}. Revisá que no te falte ningún papel.`;
    if (estado?.avisar) return `Te vamos a mandar ${avisos()}`;
    return `${estado ? "Si querés, también" : "Guardala en Favoritos y, si querés que te la recordemos,"} te mandamos ${avisos()}`;
  }

  function marcar(boton, si, icono, textos) {
    boton.setAttribute("aria-pressed", String(si));
    boton.querySelector("i").className = `fa-${si ? "solid" : "regular"} ${icono}`;
    boton.querySelector("span").textContent = textos[si ? 1 : 0];
  }
  function pintar() {
    titulo.textContent = estado?.avisar && hayAvisos ? "¡Listo! Te la vamos a recordar" : estado ? "¡Listo! Está en tus Favoritos" : cumple === "no" ? "Guardala para más adelante" : "¿Te interesa presentarte a esta?";
    texto.textContent = explicar();
    marcar(favorita, !!estado, "fa-heart", ["Guardar en Favoritos", "En Favoritos"]);
    marcar(recordar, !!estado?.avisar, "fa-bell", ["Mandame un recordatorio", "Recordatorio activado"]);
    recordar.hidden = !hayAvisos;
    $("-ver").hidden = !estado;
    caja.hidden = false;
  }

  async function cambiar(accion, avisar) {
    if (!postulaciones.conSesion()) {
      postulaciones.recordar(beca, avisar);
      window.location.href = "/register.html";
      return;
    }
    favorita.disabled = recordar.disabled = true;
    try {
      const guardada = await accion();
      estado = guardada.beca ? { avisar: guardada.avisar } : null;
      pintar();
    } catch (error) {
      if (error.estado === 401) return (window.location.href = "/login.html");
      texto.textContent = error.codigo === "maximo" ? "Ya tenés 40 becas en Favoritos. Sacá alguna para sumar esta." : "No pudimos hacerlo. Probá de nuevo en un minuto.";
    } finally {
      favorita.disabled = recordar.disabled = false;
    }
  }
  // Sacarla de Favoritos también corta los recordatorios; cortar el recordatorio la deja guardada
  favorita.onclick = () => cambiar(() => (estado ? postulaciones.quitar(beca._id) : postulaciones.anotar(beca._id, false)), false);
  recordar.onclick = () => cambiar(() => postulaciones.anotar(beca._id, !estado?.avisar), true);

  if (postulaciones.conSesion()) {
    await postulaciones.cumplirPendiente();
    estado = await postulaciones.traer().then((l) => l.find((p) => p.beca === beca._id) || null, () => null);
  }
  pintar();
}
