// El corazón de cada tarjeta: guarda la beca en Favoritos
const corazones = (function () {
  let guardadas = new Set();
  const pintar = (boton, si) => {
    boton.setAttribute("aria-pressed", String(si));
    boton.title = si ? "Sacar de Favoritos" : "Guardar en Favoritos";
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
    if (conEnlace) cartel.append(" ", Object.assign(document.createElement("a"), { href: "/profile.html#mis-postulaciones", textContent: "Ver mis Favoritos" }));
    cartel.classList.add("se-ve");
    clearTimeout(reloj);
    reloj = setTimeout(() => cartel.classList.remove("se-ve"), 6000);
  }

  async function tocar(boton, beca) {
    // Sin cuenta: se guarda sola cuando la crea o entra
    if (!postulaciones.conSesion()) {
      postulaciones.recordar(beca, false);
      window.location.href = "/register.html";
      return;
    }
    const guardar = !guardadas.has(beca._id);
    boton.disabled = true;
    pintar(boton, guardar);
    try {
      await (guardar ? postulaciones.anotar(beca._id, false) : postulaciones.quitar(beca._id));
      guardadas[guardar ? "add" : "delete"](beca._id);
      document.dispatchEvent(new CustomEvent("favoritos"));
      decir(guardar ? "Guardada en tus Favoritos." : "La sacaste de tus Favoritos.", guardar);
    } catch (error) {
      pintar(boton, !guardar);
      if (error.estado === 401) return (window.location.href = "/login.html");
      decir(
        error.codigo === "maximo" ? "Ya tenés 40 becas en Favoritos. Sacá alguna para sumar esta."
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
    boton.setAttribute("aria-label", `Guardar en Favoritos: ${beca.nombreBeca}`);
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

  // La quitaron desde "Mis Favoritos"
  function soltar(id) {
    guardadas.delete(id);
    document.querySelectorAll(`.corazon[data-beca="${id}"]`).forEach((b) => pintar(b, false));
  }

  return { poner, soltar };
})();
