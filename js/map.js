// Mapa de la home: pinta cada país según cuántas becas vigentes tiene.
// Las formas de los países están en data/paises.json (Natural Earth, dominio
// público); la propiedad "n" es el nombre del país igual que en la base.
(function () {
  const contenedor = document.getElementById("map");
  if (!contenedor || typeof L === "undefined") return;

  const NIVELES = [
    { desde: 40, color: "#050f45", texto: "40 o más" },
    { desde: 20, color: "#2b6f94", texto: "20 a 39" },
    { desde: 5, color: "#48b3ac", texto: "5 a 19" },
    { desde: 1, color: "#a5e3d6", texto: "1 a 4" },
  ];
  const SIN_BECAS = "#e4e7ec";
  const REGIONES = {
    Mundo: [[-54, -168], [72, 179]],
    Europa: [[35, -12], [66, 42]],
    "América Latina": [[-54, -115], [32, -34]],
    Asia: [[-9, 30], [54, 148]],
    África: [[-35, -20], [37, 52]],
    Oceanía: [[-47, 110], [-2, 180]],
  };
  // Países sin forma propia en el archivo
  const PUNTOS_EXTRA = {
    "Ciudad del Vaticano": [41.9, 12.45],
    "Estados Federados de Micronesia": [6.9, 158.2],
    Tuvalu: [-8.5, 179.2],
  };

  const tactil = window.matchMedia("(pointer: coarse)").matches;
  let mapa;
  let conteo = {}; // becas propias de cada país
  let europeas = {}; // programas para toda Europa, en los países que incluyen

  const color = (n) =>
    (NIVELES.find((nivel) => n >= nivel.desde) || { color: SIN_BECAS }).color;

  const etiqueta = (nombre) => {
    const n = conteo[nombre] || 0;
    const e = europeas[nombre] || 0;
    const propias = n ? `<br>${n} ${n === 1 ? "beca" : "becas"}` : "";
    return `<strong>${nombre}</strong>${propias}${e ? `<br>${n ? "y " : ""}${e} ${e === 1 ? "programa" : "programas"} para toda Europa` : ""}`;
  };

  function contarPorPais(becas, paisesDe) {
    const total = {};
    becas.forEach((beca) => paisesDe(beca).forEach((pais) => (total[pais] = (total[pais] || 0) + 1)));
    return total;
  }

  // Centro del país si es tan chico que no se vería ni se podría tocar
  function centroSiEsChico(feature) {
    const g = feature.geometry;
    const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    let mayor = null;
    poligonos.forEach((p) => {
      const lng = p[0].map((c) => c[0]);
      const lat = p[0].map((c) => c[1]);
      const caja = [Math.min(...lat), Math.min(...lng), Math.max(...lat), Math.max(...lng)];
      const lado = Math.max(caja[2] - caja[0], caja[3] - caja[1]);
      if (!mayor || lado > mayor.lado) mayor = { lado, caja };
    });
    if (!mayor || mayor.lado > 1.6) return null;
    const [s, o, n, e] = mayor.caja;
    return [(s + n) / 2, (o + e) / 2];
  }

  function interactivo(capa, nombre, estilo) {
    capa.bindTooltip(etiqueta(nombre), { sticky: true, direction: "top" });
    capa.on({
      mouseover: () => capa.setStyle({ color: "#ff7a45", weight: 2 }),
      mouseout: () => capa.setStyle(estilo),
      click: () => filtrarPorPaisDesdeMapa(nombre),
    });
  }

  function pintar(formas, puntos) {
    const ubicados = new Set();

    formas.eachLayer((capa) => {
      const nombre = capa.feature.properties.n;
      const n = conteo[nombre];
      if (!n && !europeas[nombre]) return;
      ubicados.add(nombre);
      const estilo = { fillColor: color(n), color: "#fff", weight: 0.7 };
      capa.setStyle({ ...estilo, interactive: true });
      interactivo(capa, nombre, estilo);
      const centro = centroSiEsChico(capa.feature);
      if (centro) agregarPunto(nombre, centro, puntos);
    });

    Object.keys(PUNTOS_EXTRA).forEach((nombre) => {
      if (!conteo[nombre] && !europeas[nombre]) return;
      ubicados.add(nombre);
      agregarPunto(nombre, PUNTOS_EXTRA[nombre], puntos);
    });

    const faltan = Object.keys(conteo).filter((p) => !ubicados.has(p));
    if (faltan.length) console.warn("Países sin lugar en el mapa:", faltan);
  }

  function agregarPunto(nombre, centro, puntos) {
    const estilo = { color: "#fff", weight: 1 };
    const punto = L.circleMarker(centro, {
      ...estilo,
      pane: "puntos",
      radius: 5,
      fillColor: color(conteo[nombre]),
      fillOpacity: 1,
    });
    interactivo(punto, nombre, estilo);
    punto.addTo(puntos);
  }

  function crearControles() {
    const leyenda = L.control({ position: "bottomleft" });
    leyenda.onAdd = () => {
      const div = L.DomUtil.create("div", "mapa-leyenda");
      div.innerHTML =
        "Menos becas" +
        [...NIVELES]
          .reverse()
          .map((n) => `<i style="background:${n.color}" title="${n.texto}"></i>`)
          .join("") +
        "Más becas";
      return div;
    };
    leyenda.addTo(mapa);

    const regiones = L.control({ position: "bottomright" });
    regiones.onAdd = () => {
      const div = L.DomUtil.create("div", "mapa-regiones");
      Object.keys(REGIONES).forEach((nombre) => {
        const boton = L.DomUtil.create("button", "", div);
        boton.type = "button";
        boton.textContent = nombre;
        boton.addEventListener("click", () => mapa.fitBounds(REGIONES[nombre]));
      });
      L.DomEvent.disableClickPropagation(div);
      return div;
    };
    L.control.zoom({ position: "bottomright" }).addTo(mapa);
    regiones.addTo(mapa);
  }

  async function iniciar() {
    const aviso = document.createElement("div");
    aviso.className = "mapa-aviso";
    aviso.textContent = "Buscando becas en cada país…";

    try {
      const respuesta = await fetch("data/paises.json");
      if (!respuesta.ok) throw new Error(`Mapa: ${respuesta.status}`);
      const geo = await respuesta.json();

      contenedor.innerHTML = "";
      mapa = L.map(contenedor, {
        scrollWheelZoom: false,
        zoomControl: false,
        zoomSnap: 0.25,
        minZoom: tactil ? 0 : 1,
        // Con un dedo se baja por la página; el mapa se mueve con dos
        dragging: !tactil,
        maxZoom: 7,
        maxBounds: [[-75, -200], [85, 200]],
        attributionControl: false,
      });
      mapa.fitBounds(REGIONES.Mundo);
      mapa.createPane("puntos").style.zIndex = 450;
      const formas = L.geoJSON(geo, {
        style: { fillColor: SIN_BECAS, fillOpacity: 1, color: "#fff", weight: 0.7 },
      }).addTo(mapa);
      const puntos = L.layerGroup().addTo(mapa);
      crearControles();
      contenedor.appendChild(aviso);

      const abiertas = (await becasPromesa).filter(sigueAbierta);
      conteo = contarPorPais(abiertas, paisesPropios);
      europeas = contarPorPais(abiertas.filter(esTodaEuropa), (b) => [...new Set(b.paisDestino.filter(Boolean))]);
      pintar(formas, puntos);
      aviso.remove();
    } catch (error) {
      console.error("Error en el mapa:", error);
      aviso.textContent = "No pudimos cargar el mapa. Podés buscar por país más abajo.";
      if (!aviso.isConnected) contenedor.replaceChildren(aviso);
    }
  }

  iniciar();
})();
