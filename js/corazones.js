// El corazón de cada tarjeta: guarda la beca en el perfil y pide el recordatorio (es lo mismo)
const corazones = (function () {
  let guardadas = new Set();
  const pintar = (boton, si) => {
    boton.setAttribute("aria-pressed", String(si));
    boton.title = si ? "Sacar de mis guardadas" : "Guardar";
    boton.firstChild.className = `fa-${si ? "solid" : "regular"} fa-heart`;
  };

  let cartel, reloj;
  function decir(texto, conEnlace) {
    if (!cartel) {
      cartel = document.createElement("div");
      cartel.className = "cartel-guardada";
      cartel.setAttribute("role", "status");
      document.body.append(cartel);
    }
    cartel.textContent = texto;
    if (conEnlace) cartel.append(" ", Object.assign(document.createElement("a"), { href: "/profile.html#mis-postulaciones", textContent: "Ver mis guardadas" }));
    cartel.classList.add("se-ve");
    clearTimeout(reloj);
    reloj = setTimeout(() => cartel.classList.remove("se-ve"), 6000);
  }

  async function tocar(boton, beca) {
    // Sin cuenta: se guarda sola cuando la crea o entra
    if (!postulaciones.conSesion()) {
      postulaciones.recordar(beca);
      window.location.href = "/register.html";
      return;
    }
    const guardar = !guardadas.has(beca._id);
    boton.disabled = true;
    pintar(boton, guardar);
    try {
      await (guardar ? postulaciones.anotar(beca._id) : postulaciones.quitar(beca._id));
      guardadas[guardar ? "add" : "delete"](beca._id);
      decir(!guardar ? "La sacaste de tus guardadas." : postulaciones.avisamos(beca) ? "Guardada. Te avisamos antes de que cierre." : "Guardada en tu perfil.", guardar);
    } catch (error) {
      pintar(boton, !guardar);
      if (error.estado === 401) return (window.location.href = "/login.html");
      decir(
        error.codigo === "maximo" ? "Ya tenés 40 becas guardadas. Sacá alguna para sumar esta."
        : error.codigo === "cerrada" ? "Esta beca ya cerró."
        : "No pudimos hacerlo. Probá de nuevo en un minuto.",
        error.codigo === "maximo"
      );
    } finally {
      boton.disabled = false;
    }
  }

  function poner(tarjeta, beca) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "corazon";
    boton.dataset.beca = beca._id;
    boton.setAttribute("aria-label", `Guardar ${beca.nombreBeca}`);
    boton.append(document.createElement("i"));
    boton.firstChild.setAttribute("aria-hidden", "true");
    pintar(boton, guardadas.has(beca._id));
    boton.onclick = () => tocar(boton, beca);
    tarjeta.classList.add("con-corazon");
    tarjeta.append(boton);
  }

  (async function () {
    if (!postulaciones.conSesion()) return;
    await postulaciones.cumplirPendiente();
    const mias = await postulaciones.traer().catch(() => []);
    mias.forEach((p) => guardadas.add(p.beca));
    document.querySelectorAll(".corazon").forEach((b) => pintar(b, guardadas.has(b.dataset.beca)));
  })();

  return { poner };
})();
