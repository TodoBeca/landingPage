// Informes de países: la grilla con todos y la ficha de cada uno (?pais=alemania).
(function () {
  const $ = (id) => document.getElementById(id);
  const crear = (etiqueta, clase, texto) => {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  };
  const icono = (nombre) => {
    const i = crear("i", `fa-solid ${nombre}`);
    i.setAttribute("aria-hidden", "true");
    return i;
  };
  const normalizar = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const miles = (n) => Math.round(n).toLocaleString("es-AR");
  const DE_A = 12;
  const TITULO = document.title;

  let paises = [];
  let vistos = DE_A;
  let region = "";

  // ---------- La silueta, con las mismas formas del mapa de la portada ----------

  const caja = (anillo) => {
    const x = anillo.map((c) => c[0]), y = anillo.map((c) => c[1]);
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  };
  function silueta(geometria, clase) {
    if (!geometria) return null;
    const partes = (geometria.type === "Polygon" ? [geometria.coordinates] : geometria.coordinates)
      .map((p) => ({ anillo: p[0], b: caja(p[0]) }))
      .map((p) => ({ ...p, area: (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]) }))
      .sort((a, b) => b.area - a.area);
    if (partes[0].anillo.length < 10) return null; // países muy chicos: el dibujo es un triángulo
    // Se suman las partes cercanas a la principal. Los territorios lejanos (Guayana Francesa,
    // Hawái, Canarias) achicarían todo lo demás.
    const cerca = [partes[0]];
    let t = partes[0].b;
    let resto = partes.slice(1);
    const esEEUU = t[0] < -120 && t[0] > -128 && t[2] > -70; // sin Alaska
    for (let sumo = true; sumo; ) {
      sumo = false;
      const lado = Math.max(t[2] - t[0], t[3] - t[1]);
      resto = resto.filter((p) => {
        const { b } = p;
        const hueco = Math.max(b[0] - t[2], t[0] - b[2], b[1] - t[3], t[1] - b[3], 0);
        if (hueco > lado * (p.area > partes[0].area * 0.08 ? 0.5 : 0.1) || (esEEUU && b[2] < -128)) return true;
        cerca.push(p);
        t = [Math.min(t[0], b[0]), Math.min(t[1], b[1]), Math.max(t[2], b[2]), Math.max(t[3], b[3])];
        sumo = true;
        return false;
      });
    }
    const k = Math.cos((((t[1] + t[3]) / 2) * Math.PI) / 180);
    const ancho = (t[2] - t[0]) * k, alto = t[3] - t[1];
    const e = 100 / Math.max(ancho, alto);
    const d = cerca
      .map(({ anillo }) => `M${anillo.map(([x, y]) => `${((x - t[0]) * k * e).toFixed(1)} ${((t[3] - y) * e).toFixed(1)}`).join("L")}Z`)
      .join("");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${(ancho * e).toFixed(1)} ${(alto * e).toFixed(1)}`);
    svg.setAttribute("class", clase);
    svg.setAttribute("aria-hidden", "true");
    const camino = document.createElementNS("http://www.w3.org/2000/svg", "path");
    camino.setAttribute("d", d);
    svg.append(camino);
    return svg;
  }

  // ---------- Cuánto cuesta vivir ----------

  // "500 - 1.200 USD (en el campus)" → [500, 1200]. Si no es un monto mensual en dólares, null.
  function rango(texto) {
    const t = String(texto || "");
    const monto = t.split("(")[0];
    if (/^\s*(gratis|gratuit)/i.test(monto)) return [0, 0];
    if (/por (viaje|d[ií]a|semana|año|semestre|boleto)|anual|\/\s*(viaje|d[ií]a|semana|año|semestre)/i.test(t)) return null;
    if (/[€£¥]|EUR|GBP/.test(monto) && !/USD|US\$/.test(monto)) return null;
    const n = (monto.match(/\d[\d.,]*/g) || []).map((x) => parseFloat(x.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", ".")));
    if (!n.length || n.some((x) => !Number.isFinite(x) || x > 8000)) return null;
    const [desde, hasta = desde] = n;
    return hasta >= desde ? [desde, hasta] : null;
  }
  const PARTES = [
    ["residencia_universitaria_usd", "Residencia universitaria", "fa-bed"],
    ["supermercado_mensual_usd", "Supermercado", "fa-basket-shopping"],
    ["transporte_publico_usd", "Transporte", "fa-bus"],
  ];
  function costo(info) {
    const c = info.costo_vida_mensual_usd || {};
    const partes = PARTES.map(([campo, nombre, ico]) => ({ nombre, ico, texto: c[campo], rango: rango(c[campo]) }));
    const completo = partes.every((p) => p.rango);
    return { partes, total: completo ? [0, 1].map((i) => partes.reduce((s, p) => s + p.rango[i], 0)) : null };
  }
  const entre = ([a, b]) => (a === b ? miles(a) : `${miles(a)} a ${miles(b)}`);

  // ---------- La grilla ----------

  const direccion = (p) => `/Informes.html?pais=${encodeURIComponent(p.slug)}`;
  const cuantas = (n) => (n === 1 ? "1 beca abierta" : `${n} becas abiertas`);

  function tarjeta(p) {
    const a = crear("a", "pais");
    a.href = direccion(p);
    const marco = crear("span", "pais-forma");
    marco.append(silueta(p.forma, "silueta") || icono("fa-earth-americas"));
    const texto = crear("span", "pais-texto");
    texto.append(crear("strong", "", p.nombre));
    if (p.becas.length) texto.append(crear("span", "pais-becas", cuantas(p.becas.length)));
    if (p.costo.total) texto.append(crear("span", "", `Vivir: desde USD ${miles(p.costo.total[0])} por mes`));
    a.append(marco, texto);
    a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      history.pushState(null, "", a.href);
      mostrar();
    });
    return a;
  }

  const ORDENES = {
    becas: (a, b) => b.becas.length - a.becas.length || a.nombre.localeCompare(b.nombre, "es"),
    costo: (a, b) => (a.costo.total?.[0] ?? 1e9) - (b.costo.total?.[0] ?? 1e9) || a.nombre.localeCompare(b.nombre, "es"),
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
  };
  function elegidos() {
    const t = normalizar($("buscar-pais").value);
    return paises
      .filter((p) => (!region || p.region === region) && (!t || ` ${normalizar(p.nombre)}`.includes(` ${t}`)))
      .sort(ORDENES[$("orden-paises").value]);
  }
  function pintarGrilla() {
    const lista = elegidos();
    $("paises").replaceChildren(...lista.slice(0, vistos).map(tarjeta));
    $("sin-paises").hidden = !!lista.length;
    $("mas-paises").hidden = lista.length <= vistos;
    $("mas-paises").textContent = `Ver los ${lista.length} países`;
    document.querySelectorAll("#regiones button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.region === region)));
  }
  function prepararGrilla() {
    const regiones = [...new Set(paises.map((p) => p.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    $("regiones").replaceChildren(
      ...["", ...regiones].map((r) => {
        const b = crear("button", "", r || "Todas");
        b.type = "button";
        b.dataset.region = r;
        b.onclick = () => {
          region = r;
          vistos = DE_A;
          pintarGrilla();
        };
        return b;
      })
    );
    $("buscar-pais").addEventListener("input", () => {
      vistos = DE_A;
      pintarGrilla();
    });
    $("buscar-pais").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && $("buscar-pais").value.trim()) $("paises").firstElementChild?.click();
    });
    $("orden-paises").addEventListener("change", pintarGrilla);
    $("mas-paises").addEventListener("click", () => {
      vistos = Infinity;
      pintarGrilla();
    });
    pintarGrilla();
  }

  // ---------- La ficha ----------

  // Un bloque con los datos que haya. Lo que falta no se muestra.
  function bloque(titulo, ico, datos) {
    const s = crear("section", "bloque");
    const h = crear("h2");
    h.append(icono(ico), titulo);
    const dl = crear("dl");
    datos.forEach(([nombre, valor]) => {
      if (!valor || (Array.isArray(valor) && !valor.length)) return;
      const dd = crear("dd");
      if (Array.isArray(valor)) {
        const ul = crear("ul");
        ul.append(...valor.map((v) => crear("li", "", v)));
        dd.append(ul);
      } else dd.textContent = valor;
      const fila = crear("div");
      fila.append(crear("dt", "", nombre), dd);
      dl.append(fila);
    });
    s.append(h, dl);
    return dl.children.length ? s : null;
  }

  function bloqueCosto(p, info) {
    const s = crear("section", "bloque bloque-costo");
    const h = crear("h2");
    h.append(icono("fa-wallet"), "Cuánto cuesta vivir");
    s.append(h);
    if (p.costo.total) {
      const total = crear("p", "costo-total");
      total.append(crear("strong", "", `USD ${entre(p.costo.total)}`), " por mes, aproximadamente");
      s.append(total);
    }
    const tope = Math.max(1, ...p.costo.partes.map((x) => x.rango?.[1] || 0));
    p.costo.partes.forEach((x) => {
      if (!x.texto) return;
      const fila = crear("div", "gasto");
      const nombre = crear("span", "gasto-nombre");
      nombre.append(icono(x.ico), x.nombre);
      const nota = /\(([^)]+)\)/.exec(x.texto)?.[1];
      fila.append(nombre, crear("b", "", x.rango ? `USD ${entre(x.rango)}` : x.texto));
      if (x.rango) {
        const barra = crear("span", "gasto-barra");
        const i = crear("i");
        i.style.width = `${Math.max(3, (x.rango[1] / tope) * 100)}%`;
        barra.append(i);
        fila.append(barra);
        if (nota) fila.append(crear("small", "", nota.charAt(0).toUpperCase() + nota.slice(1)));
      }
      s.append(fila);
    });
    const c = info.costo_vida_mensual_usd || {};
    const resto = bloque("", "fa-wallet", [["Seguro médico", c.seguro_medico_obligatorio], ["Moneda", [c.moneda, c.tipo_cambio_usd].filter(Boolean).join(" · ")]]);
    if (resto) s.append(resto.lastChild);
    return s;
  }

  function bloqueUniversidades(rankings) {
    const juntas = new Map();
    (rankings || []).forEach((r) => {
      const corto = /QS/i.test(r.nombreRanking) ? "QS" : /times|THE/i.test(r.nombreRanking) ? "THE" : r.nombreRanking;
      (r.universidades || []).forEach((u) => {
        const fila = juntas.get(u.nombre) || { nombre: u.nombre, mejor: Infinity, en: [] };
        fila.en.push([corto, u.posicion]);
        fila.mejor = Math.min(fila.mejor, u.posicion);
        juntas.set(u.nombre, fila);
      });
    });
    if (!juntas.size) return null;
    const s = crear("section", "bloque bloque-unis");
    const h = crear("h2");
    h.append(icono("fa-building-columns"), "Universidades en los rankings mundiales");
    const ul = crear("ul", "unis");
    [...juntas.values()].sort((a, b) => a.mejor - b.mejor).forEach((u) => {
      const li = crear("li");
      const puestos = crear("span");
      puestos.append(...u.en.map(([r, n]) => crear("em", "", `${r} ${n}°`)));
      li.append(crear("strong", "", u.nombre), puestos);
      ul.append(li);
    });
    s.append(h, ul);
    if ([...juntas.values()].some((u) => u.en.some(([r]) => r === "QS" || r === "THE")))
      s.append(crear("p", "aclara", "QS: QS World University Rankings. THE: Times Higher Education."));
    return s;
  }

  function verBecas(p) {
    try {
      sessionStorage.setItem("paisSeleccionado", p.nombre);
    } catch {}
    window.location.href = "/index.html#site-section";
  }

  function ficha(p) {
    const info = p.info;
    const g = info.ficha_general_pais || {};
    const edu = info.sistema_educacion || {};
    const visa = info.visa_y_requisitos_migratorios || {};
    const vida = info.clima_y_estilo_vida || {};
    const n = p.becas.length;
    // La fecha de los datos viene al final de la descripción
    const fecha = /Datos actualizados:\s*([^.]+)\.?/i.exec(edu.descripcion_general || "");
    const descripcion = (edu.descripcion_general || "").replace(fecha?.[0] || "\0", "").trim();
    const internacionales = String(info.comunidad_estudiantil_internacional?.porcentaje_estudiantes_internacionales || "").trim();

    const f = $("ficha-pais");
    const volver = crear("a", "volver");
    volver.href = "/Informes.html";
    volver.append(icono("fa-arrow-left"), "Todos los países");
    volver.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      history.pushState(null, "", "/Informes.html");
      mostrar();
    };

    const tapa = crear("header", "tapa");
    const t = crear("div");
    const h1 = crear("h1", "", p.nombre);
    h1.tabIndex = -1;
    t.append(crear("p", "tapa-region", `Estudiar en ${g.region || p.nombre}`), h1);
    const datos = crear("ul", "tapa-datos");
    [["fa-location-dot", g.capital], ["fa-language", g.idiomas_oficiales?.join(", ")], ["fa-users", g.poblacion_total && (/\d\s*$/.test(g.poblacion_total) ? `${g.poblacion_total} habitantes` : /mill/i.test(g.poblacion_total) ? `${g.poblacion_total} de habitantes` : g.poblacion_total)]].forEach(([ico, v]) => {
      if (!v) return;
      const li = crear("li");
      li.append(icono(ico), v);
      datos.append(li);
    });
    t.append(datos);
    if (n) {
      const boton = crear("button", "tapa-boton", n === 1 ? "Ver la beca abierta" : `Ver las ${n} becas abiertas`);
      boton.type = "button";
      boton.onclick = () => verBecas(p);
      t.append(boton);
    }
    tapa.append(t);
    const forma = silueta(p.forma, "silueta");
    if (forma) tapa.append(forma);

    const claves = crear("ul", "claves");
    [
      [p.costo.total && `USD ${miles(p.costo.total[0])}`, "por mes, desde"],
      [/^\d+([.,]\d+)?$/.test(internacionales) && `${internacionales}%`, "de estudiantes internacionales"],
      [vida.nivel_seguridad && vida.nivel_seguridad.length < 22 && vida.nivel_seguridad, "nivel de seguridad"],
    ].forEach(([v, k]) => {
      if (!v) return;
      const li = crear("li");
      li.append(crear("strong", "", v), k);
      claves.append(li);
    });

    const bloques = crear("div", "bloques");
    bloques.append(
      ...[
        bloqueCosto(p, info),
        bloque("Visa y trabajo", "fa-passport", [["Qué visa", visa.tipo_visa_estudiante], ["¿Podés trabajar?", visa.trabajo_con_visa_estudiante], ["Qué te piden", visa.documentacion_necesaria]]),
        bloque("Cómo se estudia", "fa-graduation-cap", [["Sistema", descripcion], ["En qué idioma", edu.idiomas_instruccion?.join(", ")], ["Calendario", edu.calendario_academico]]),
        bloque("La vida allá", "fa-mountain-sun", [["Clima", vida.clima_promedio_ciudades], ["Para hacer", vida.oferta_cultural_recreativa], ["Seguridad", vida.nivel_seguridad], ["Enchufes", vida.enchufes_y_voltaje]]),
        bloqueUniversidades(info.universidades_mejor_rankeadas),
      ].filter(Boolean)
    );

    const partes = [volver, tapa];
    if (claves.children.length) partes.push(claves);
    partes.push(bloques);

    if (n) {
      const s = crear("section", "cierran");
      s.append(crear("h2", "", n === 1 ? "La beca abierta" : "Las que cierran antes"));
      [...p.becas].sort((a, b) => (a.fechaFinAplicacion || "9").localeCompare(b.fechaFinAplicacion || "9")).slice(0, 3).forEach((b) => {
        const a = crear("a", "fila-beca");
        a.href = b.slug ? `/${b.slug}` : `/templateBeca.html?id=${encodeURIComponent(b._id)}`;
        const cierre = b.fechaFinAplicacion?.slice(0, 10).split("-").reverse().join("/");
        const x = crear("span");
        x.append(crear("strong", "", b.nombreBeca), crear("small", "", [b.tipoBeca, cierre ? `Cierra el ${cierre}` : "Sin fecha de cierre fija"].filter(Boolean).join(" · ")));
        a.append(x, icono("fa-chevron-right"));
        s.append(a);
      });
      partes.push(s);
    }
    const ayuda = crear("section", "ayuda-pais");
    const q = crear("div");
    q.append(crear("h2", "", `¿Te ves estudiando en ${p.nombre}?`), crear("p", "", "Contanos qué querés estudiar y vemos juntos por dónde empezar."));
    const pedir = crear("a", "servicio-boton", "Quiero asesoramiento");
    pedir.href = "/asesoramiento.html";
    ayuda.append(q, pedir);
    partes.push(ayuda, crear("p", "aclara", `${fecha ? `Datos de ${fecha[1].trim()}. ` : ""}Los montos son aproximados. Antes de decidir, confirmá la visa en el consulado.`));
    f.replaceChildren(...partes);
    return h1;
  }

  // ---------- Qué se ve, según la dirección ----------

  let antes; // dónde estaba la grilla al abrir un país
  function mostrar(alEntrar) {
    const pedido = new URLSearchParams(location.search).get("pais");
    const p = pedido && paises.find((x) => x.slug === normalizar(pedido) || normalizar(x.nombre) === normalizar(pedido));
    if (p && !$("todos-los-paises").hidden) antes = window.scrollY;
    $("todos-los-paises").hidden = !!p;
    $("ficha-pais").hidden = !p;
    document.title = p ? `Estudiar en ${p.nombre}: costo de vida, visa y becas | TodoBeca®` : TITULO;
    if (p) {
      const h1 = ficha(p);
      window.scrollTo(0, 0);
      if (!alEntrar) h1.focus({ preventScroll: true });
    } else if (!alEntrar) window.scrollTo(0, antes || 0);
  }

  async function iniciar() {
    const pedir = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));
    const [lista, formas, becas] = await Promise.all([
      pedir("/api/paises").catch(() => pedir(CONFIG.API_URL_GET_PAISES)),
      pedir("/data/paises.json").catch(() => ({ features: [] })), // sin siluetas también sirve
      becasPromesa.catch(() => []),
    ]);
    const forma = new Map(formas.features.map((f) => [f.properties.n, f.geometry]));
    const abiertas = new Map();
    becas.filter(sigueAbierta).forEach((b) =>
      new Set([].concat(b.paisDestino || [])).forEach((n) => abiertas.set(n, [...(abiertas.get(n) || []), b]))
    );
    paises = lista.map((info) => ({
      info,
      nombre: info.nombre,
      slug: info.slug || normalizar(info.nombre).replace(/[^a-z0-9]+/g, "-"),
      region: info.ficha_general_pais?.region,
      forma: forma.get(info.nombre),
      becas: abiertas.get(info.nombre) || [],
      costo: costo(info),
    }));
    $("cantidad-paises").textContent = paises.length;
    prepararGrilla();
    $("cargando-paises").hidden = true;
    mostrar(true);
    window.addEventListener("popstate", () => mostrar());
  }

  iniciar().catch((error) => {
    console.error("Informes:", error);
    $("cargando-paises").textContent = "No pudimos traer los países. Probá de nuevo en un minuto.";
  });
})();
