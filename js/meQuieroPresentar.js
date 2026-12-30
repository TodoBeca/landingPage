// El botón "Mandame un recordatorio" de la página de cada beca
async function mostrarPostular(beca, cumple) {
  const caja = document.getElementById("postular");
  const [titulo, texto, boton, listas] = ["postular-titulo", "postular-texto", "postular-boton", "postular-lista"].map((id) => document.getElementById(id));
  if (!sigueAbierta(beca)) return;
  const cierre = (beca.fechaFinAplicacion || "").slice(0, 10);
  const faltan = cierre ? postulaciones.dias(cierre) : null;

  // Solo se prometen los avisos que todavía pueden llegar
  function cuando() {
    if (faltan === null) return "No tiene fecha de cierre fija. La guardamos en tu lista para que no la pierdas.";
    const quedan = [[30, "un mes"], [14, "dos semanas"], [3, "tres días"]].filter(([d]) => faltan > d).map(([, t]) => t);
    if (!quedan.length) return `${postulaciones.enPalabras(faltan)}. Revisá que no te falte ningún papel.`;
    return `Te escribimos ${new Intl.ListFormat("es").format(quedan)} antes de que cierre, para que llegues a tiempo.`;
  }

  // Sin fecha, o con el cierre encima, ya no sale ningún recordatorio: solo se guarda
  boton.textContent = faltan !== null && faltan > 3 ? "Mandame un recordatorio" : "Guardar en mi lista";

  function pintar(anotada) {
    caja.classList.toggle("postular-si", anotada);
    titulo.textContent = anotada ? "¡Listo! Ya está en tus postulaciones" : "¿Te vas a presentar a esta?";
    texto.textContent = cuando();
    boton.hidden = anotada;
    listas.hidden = !anotada;
    caja.hidden = false;
  }
  const fallo = (error) => {
    if (error.estado === 401) return (window.location.href = "/login.html");
    texto.textContent = error.codigo === "maximo" ? "Ya tenés 40 becas en tu lista. Sacá alguna para sumar esta." : "No pudimos guardarlo. Probá de nuevo en un minuto.";
  };

  boton.onclick = async () => {
    if (!postulaciones.conSesion()) {
      postulaciones.recordar(beca);
      window.location.href = "/register.html";
      return;
    }
    boton.disabled = true;
    try {
      await postulaciones.anotar(beca._id);
      pintar(true);
      document.getElementById("postular-ver").focus({ preventScroll: true });
    } catch (error) {
      fallo(error);
    }
    boton.disabled = false;
  };
  document.getElementById("postular-quitar").onclick = async () => {
    try {
      await postulaciones.quitar(beca._id);
      pintar(false);
      if (cumple === "no") caja.hidden = true;
    } catch (error) {
      fallo(error);
    }
  };

  let anotada = false;
  if (postulaciones.conSesion()) {
    await postulaciones.cumplirPendiente();
    anotada = await postulaciones.traer().then((l) => l.some((p) => p.beca === beca._id), () => false);
  }
  // A quien no cumple los requisitos no lo empujamos a presentarse
  if (anotada || cumple !== "no") pintar(anotada);
}
