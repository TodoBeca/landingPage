// Redacta la ficha de una beca en lenguaje natural a partir de sus datos.
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
  "septiembre", "octubre", "noviembre", "diciembre",
];
const AMERICA_LATINA = [
  "Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Costa Rica", "Cuba",
  "Ecuador", "El Salvador", "Guatemala", "Honduras", "México", "Nicaragua",
  "Panamá", "Paraguay", "Perú", "República Dominicana", "Uruguay", "Venezuela",
];
const CARIBE = ["Jamaica", "Barbados", "Bahamas", "Trinidad y Tobago", "Haití"];

const unir = (lista, tipo = "conjunction") =>
  new Intl.ListFormat("es", { type: tipo }).format(lista);
const limpio = (texto) => (texto || "").replace(/\s+/g, " ").trim();
const sinDuplicar = (lista) => [...new Set([].concat(lista || []).filter(Boolean))];

// "2027-02-15" → partes, sin pasar por la zona horaria
function partesFecha(fecha) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha || "");
  return m ? { anio: +m[1], mes: +m[2], dia: +m[3] } : null;
}

function fechaLarga(fecha) {
  const f = partesFecha(fecha);
  return f ? `${f.dia} de ${MESES[f.mes - 1]} de ${f.anio}` : "";
}

function diasHasta(fecha) {
  const f = partesFecha(fecha);
  if (!f) return null;
  const hoy = new Date();
  return Math.round(
    (Date.UTC(f.anio, f.mes - 1, f.dia) -
      Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) /
      864e5
  );
}

function textoCierre(beca) {
  const dias = diasHasta(beca.fechaFinAplicacion);
  if (dias === null) return { valor: "Sin fecha fija", nota: "" };
  const valor = fechaLarga(beca.fechaFinAplicacion);
  if (dias < 0) return { valor, nota: "Convocatoria cerrada" };
  if (dias === 0) return { valor, nota: "Cierra hoy" };
  if (dias === 1) return { valor, nota: "Cierra mañana" };
  return { valor, nota: dias <= 60 ? `Faltan ${dias} días` : "" };
}

function textoInicio(beca) {
  const dias = diasHasta(beca.fechaInicioPrograma);
  if (dias === null || dias < 0) return ""; // sin dato o de otra edición
  const f = partesFecha(beca.fechaInicioPrograma);
  const mes = MESES[f.mes - 1];
  return `${mes[0].toUpperCase()}${mes.slice(1)} de ${f.anio}`;
}

function textoDuracion(duracion) {
  let { duracionMinima: min, duracionMaxima: max, duracionUnidad } = duracion || {};
  let unidad = limpio(duracionUnidad).toLowerCase();
  if ((!min && !max) || !unidad) return "";
  if (/^mes/.test(unidad) && [min, max].every((n) => !n || n % 12 === 0)) {
    min = min && min / 12;
    max = max && max / 12;
    unidad = "años";
  }
  const singular = { años: "año", meses: "mes", semanas: "semana", días: "día" };
  const con = (n) => `${String(n).replace(".", ",")} ${n === 1 ? singular[unidad] || unidad : unidad}`;
  if (min && max) return min === max ? con(max) : `De ${min} a ${con(max)}`;
  return max ? `Hasta ${con(max)}` : `Desde ${con(min)}`;
}

const CON_ARTICULO = {
  "Países Bajos": "los Países Bajos",
  "Reino Unido": "el Reino Unido",
  "República Checa": "la República Checa",
  "República Dominicana": "la República Dominicana",
  "Emiratos Árabes Unidos": "los Emiratos Árabes Unidos",
  Taiwan: "Taiwán",
};

function enQuePais(beca) {
  const paises = sinDuplicar(beca.paisDestino);
  if (!paises.length) return "en el exterior";
  if (paises.length > 3) return `en ${paises.length} países`;
  return `en ${unir(paises.map((p) => CON_ARTICULO[p] || p))}`;
}

// Cuando son muchas universidades se nombran aparte
const listaDeSedes = (sede) => sede.split(",").length > 4 || sede.length > 130;

function dondeSeEstudia(beca) {
  const paises = sinDuplicar(beca.paisDestino);
  let sede = limpio(beca.universidadDestino)
    .replace(/\s*\((ver|consultar)[^)]*\)/i, "")
    .replace(/\.$/, "");
  if (!sede || /^(cualquiera|varias|varios|a elección|a definir|abierto)$/i.test(sede)) {
    return enQuePais(beca);
  }
  if (/^la que elija/i.test(sede)) return "en la universidad que elijas";
  if (/donde esté estudiando/i.test(sede)) return `en la universidad donde estés estudiando, ${enQuePais(beca)}`;
  if (listaDeSedes(sede)) return `en varias universidades de ${paises.length > 1 ? `${paises.length} países` : CON_ARTICULO[paises[0]] || paises[0]}`;

  const lugar =
    paises.length === 1 ? (paises[0] === "Taiwan" ? "Taiwán" : paises[0]) : `${paises.length} países`;
  if (/^(cualquier|todas? las|todos los|universidades |institución |instituciones )/i.test(sede)) {
    sede = sede.replace(/^\S/, (l) => l.toLowerCase()).replace(/Universidad/g, "universidad").replace(/Programa/g, "programa").replace(/Institución/g, "institución").replace(/ (Indias|Europea)\b/g, (t) => t.toLowerCase());
    if (/^institución/.test(sede)) sede = `una ${sede}`;
    // "universidades turcas que…" ya dice el país
    return /^universidades (que )?particip/.test(sede) ? `en ${sede}, ${enQuePais(beca)}` : `en ${sede}`;
  }
  if (/^consorcio/i.test(sede)) return paises.length > 1 ? `con el ${sede}, en ${lugar}` : `con el ${sede}, ${enQuePais(beca)}`;
  if (/^(universidad|academia) /i.test(sede)) sede = `la ${sede}`;
  if (/^(instituto|programa) /i.test(sede)) sede = `el ${sede}`;
  const yaLoDice = paises.length === 1 && sede.toLowerCase().includes(lugar.toLowerCase());
  return yaLoDice || !paises.length || /\)/.test(sede) && paises.length > 1 ? `en ${sede}` : `en ${sede}, ${enQuePais(beca)}`;
}

function quienLaOtorga(beca) {
  let entidad = limpio(beca.entidadBecaria).replace(/\.$/, "");
  if (!entidad) return "";
  if (entidad === limpio(beca.universidadDestino)) return "La otorga la misma institución.";
  if (/^(universidades|instituciones|centros) /i.test(entidad)) {
    return `La otorgan ${entidad[0].toLowerCase()}${entidad.slice(1)}.`;
  }
  entidad = entidad
    .replace(/^Erasmus Mundus \/ Consorcio/i, "Erasmus Mundus, a través del Consorcio")
    .replace(/^((?:Gobierno|Unión) [^—]*?) — (?=.*Council)/, "$1, a través del ")
    .replace(/^((?:Gobierno|Unión) [^—]*?) — /, "$1, a través de ");
  const articulo =
    /^(gobierno|ministerio|instituto|consejo|banco|consorcio|programa) /i.test(entidad) || /^[^,(]*council/i.test(entidad)
      ? "el "
      : /^(unión|embajada|fundación|universidad|organización|agencia|comisión|academia|asociación) /i.test(entidad)
      ? "la "
      : "";
  return `La otorga ${articulo}${entidad}.`;
}

const QUE_ES = {
  Grado: "una beca para hacer una carrera de grado",
  Maestría: "una beca para hacer una maestría",
  Posgrado: "una beca para hacer un posgrado",
  Doctorado: "una beca para hacer un doctorado",
  Posdoctorado: "una beca para hacer un posdoctorado",
  "Estancia de investigación": "una beca para hacer una estancia de investigación",
  "Fondos para investigación": "un fondo para investigar",
};

// completo: con sesión iniciada también dice dónde, quién la da y cuántos lugares hay
function presentacion(beca, completo) {
  const area = limpio(beca.areaEstudio);
  const donde = completo ? dondeSeEstudia(beca) : enQuePais(beca);
  const frases = [`Es ${QUE_ES[beca.tipoBeca] || "una beca para estudiar"} ${donde}.`];

  if (!area || /^abiert/i.test(area)) frases.push("Está abierta a distintas áreas de estudio.");
  else if (/multidisciplin/i.test(area)) frases.push("Es para proyectos multidisciplinarios.");
  else frases.push(`El área es ${area}.`);

  if (completo) {
    frases.push(quienLaOtorga(beca));
    if (beca.cantCupos === 1) frases.push("Hay un solo lugar.");
    else if (beca.cantCupos > 1) frases.push(`Hay ${beca.cantCupos} lugares.`);
  }
  return frases.filter(Boolean).join(" ");
}

function queCubre(beca) {
  const c = beca.cobertura || {};
  const items = [
    ["matricula", "Matrícula", "la matrícula"],
    ["estipendio", "Estipendio para tus gastos", "un estipendio"],
    ["alojamiento", "Alojamiento", "el alojamiento"],
    ["pasajes", "Pasajes", "los pasajes"],
    ["seguroMedico", "Seguro médico", "el seguro médico"],
  ];
  const si = items.filter(([k]) => c[k]).map(([, texto]) => texto);
  const no = items.filter(([k]) => !c[k]).map(([, , texto]) => texto);
  if (!si.length) return { items: [], nota: "Todavía no tenemos el detalle. Escribinos y lo averiguamos con vos." };
  return { items: si, nota: no.length ? `No figura que cubra ${unir(no, "disjunction").replace(/ (o|u) (?=[^,]*$)/, " ni ")}.` : "" };
}

function queNecesitas(beca) {
  const r = beca.requisitos || {};
  const items = [];
  const nivel = r.nivelAcademicoMin;
  if (nivel === "Secundario") items.push("Secundario completo");
  else if (nivel) items.push(`Título de ${nivel.toLowerCase()}`);

  const idiomas = (r.idiomasRequeridos || []).filter((i) => i.idioma);
  idiomas.forEach((i) => items.push(i.nivelIdioma ? `${i.idioma}, nivel ${i.nivelIdioma}` : i.idioma));
  if (!idiomas.length && r.idiomaCondicion) items.push("Acreditar un idioma");
  if (r.edadMax) items.push(`Tener hasta ${r.edadMax} años`);
  if (r.promedioMin) items.push(`Promedio de ${String(r.promedioMin).replace(".", ",")} o más`);
  if (r.cartaRecomendacion) items.push("Carta de recomendación");
  if (r.avalUnivProcedencia) items.push("Aval de tu universidad");
  if (r.avalUnivDestino) items.push("Aval de la universidad de destino");
  if (r.necesidadEconom) items.push("Demostrar necesidad económica");
  (r.examenesRequeridos || []).map(limpio).filter(Boolean).forEach((e) =>
    items.push(/^(examen|online)/i.test(e) ? e : `Examen: ${e}`)
  );

  const libre = [];
  if (!r.edadMax) libre.push("límite de edad");
  if (!r.promedioMin) libre.push("promedio mínimo");
  return { items, nota: libre.length ? `No figura ${libre.join(" ni ")}.` : "" };
}

function quienesPueden(beca) {
  const paises = sinDuplicar(beca.paisPostulante);
  if (!paises.length) return { texto: "No tenemos el detalle de los países.", paises: [] };
  if (AMERICA_LATINA.every((p) => paises.includes(p))) {
    const caribe = CARIBE.every((p) => paises.includes(p));
    return { texto: `Personas de toda América Latina${caribe ? " y el Caribe" : ""}.`, paises };
  }
  if (paises.length <= 6) return { texto: `Personas de ${unir(paises)}.`, paises: [] };
  return { texto: `Personas de ${paises.length} países.`, paises };
}

// Lista con tildes; si es larga, los países van en un desplegable
const lista = (items) => `<ul class="ficha-lista">${items.map(() => "<li></li>").join("")}</ul>`;
function ponerLista(destino, items) {
  destino.insertAdjacentHTML("beforeend", lista(items));
  destino.querySelectorAll(".ficha-lista:last-child li").forEach((li, i) => (li.textContent = items[i]));
}
function ponerNota(destino, texto) {
  if (!texto) return;
  const p = document.createElement("p");
  p.className = "ficha-nota";
  p.textContent = texto;
  destino.appendChild(p);
}
function ponerDesplegable(destino, titulo, items) {
  const d = document.createElement("details");
  d.innerHTML = "<summary></summary><p></p>";
  d.querySelector("summary").textContent = titulo;
  d.querySelector("p").textContent = items;
  destino.appendChild(d);
}

function mostrarFicha(beca, conSesion) {
  const porId = (id) => document.getElementById(id);
  const destinos = sinDuplicar(beca.paisDestino);

  porId("ficha-destacada").hidden = !beca.destacada;

  // Datos clave
  const cierre = textoCierre(beca);
  const duracion = conSesion ? textoDuracion(beca.duracion) : "";
  const nivel = obtenerDescripcionDificultad(beca.dificultad);
  const datos = [
    ["Cierre", cierre.valor, cierre.nota],
    ["Inicio", textoInicio(beca)],
    ["Duración", duracion],
    ["Competencia", nivel.texto, "", nivel.iconos],
  ].filter(([, valor]) => valor);
  const cuadro = porId("ficha-datos");
  cuadro.innerHTML = "";
  datos.forEach(([nombre, valor, nota, icono]) => {
    const div = document.createElement("div");
    div.innerHTML = `<dt></dt><dd>${icono || ""}<span class="valor"></span></dd>`;
    div.querySelector("dt").textContent = nombre;
    div.querySelector(".valor").textContent = valor;
    if (nota) {
      const small = document.createElement("small");
      small.textContent = nota;
      div.querySelector("dd").appendChild(small);
    }
    cuadro.appendChild(div);
  });

  // Presentación
  const intro = porId("ficha-intro");
  intro.innerHTML = "<p></p>";
  intro.querySelector("p").textContent = presentacion(beca, conSesion);
  if (destinos.length > 3) ponerDesplegable(intro, `Ver los ${destinos.length} países de destino`, unir(destinos));
  const sede = limpio(beca.universidadDestino);
  if (conSesion && listaDeSedes(sede)) ponerDesplegable(intro, "Ver las universidades", sede);

  // Quiénes pueden postularse
  const quienes = porId("ficha-quienes");
  const q = quienesPueden(beca);
  quienes.innerHTML = "<p></p>";
  quienes.querySelector("p").textContent = q.texto;
  if (q.paises.length) ponerDesplegable(quienes, `Ver los ${q.paises.length} países`, unir(q.paises));

  // Qué cubre y qué se necesita: solo con sesión iniciada
  porId("ficha-privada").classList.toggle("sin-sesion", !conSesion);
  porId("ficha-invitacion").hidden = conSesion;
  const cubre = porId("ficha-cubre");
  const necesita = porId("ficha-necesitas");
  cubre.innerHTML = necesita.innerHTML = "";
  if (conSesion) {
    const c = queCubre(beca);
    const n = queNecesitas(beca);
    if (c.items.length) ponerLista(cubre, c.items);
    ponerNota(cubre, c.nota);
    if (n.items.length) ponerLista(necesita, n.items);
    ponerNota(necesita, n.nota);
  } else {
    // Renglones de relleno, sin los datos reales
    cubre.innerHTML = necesita.innerHTML = `<div class="ficha-relleno">${"<span></span>".repeat(4)}</div>`;
  }
}
