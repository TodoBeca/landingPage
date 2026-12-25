// Cuenta la beca como un relato que invita, a partir de los datos cargados.
// Lo que se dice de la beca sale siempre de sus datos; lo de cada país es general.
const COMO_ES = {
  Alemania: "Vas a encontrarte con una tradición científica enorme, ciudades llenas de estudiantes y un país desde el que es fácil recorrer Europa.",
  "Arabia Saudita": "Es una oportunidad de estudiar con equipos internacionales en un país que está invirtiendo fuerte en conocimiento.",
  Argentina: "Vas a vivir la universidad en un país con una vida cultural intensa, de charlas largas, librerías y mucha calle.",
  Australia: "Allá la universidad se vive puertas afuera: campus abiertos, compañeros de todo el mundo y la playa o la naturaleza cerca.",
  Austria: "Vas a estudiar en el corazón de Europa, entre historia, música y montañas.",
  Bélgica: "Vas a estar en el centro de la vida europea, con varias capitales a un viaje corto en tren.",
  Brasil: "Es una forma de crecer afuera sin sentirte lejos: otro idioma, otra energía y una comunidad científica enorme.",
  Brunei: "Es un destino poco común, de esos que cambian la mirada y distinguen cualquier currículum.",
  Canadá: "Vas a encontrar aulas muy diversas, una convivencia amable y paisajes que no se olvidan.",
  Chile: "Vas a estudiar cerca de casa y, a la vez, en un ambiente nuevo, entre la cordillera y el mar.",
  China: "Vas a vivir de cerca un país donde la tecnología avanza a toda velocidad y una cultura milenaria sigue presente en lo cotidiano.",
  "Corea del Sur": "Vas a vivir en un país donde la innovación y la tradición conviven en la misma cuadra.",
  Dinamarca: "Vas a conocer una forma de estudiar más horizontal, con mucho trabajo en equipo y la bicicleta como parte del día.",
  Egipto: "Vas a estudiar en un cruce de culturas con miles de años de historia alrededor.",
  "Emiratos Árabes Unidos": "Vas a compartir el aula con personas de todo el mundo en una sociedad que mira al futuro.",
  Eslovaquia: "Vas a vivir en el centro de Europa, en ciudades tranquilas y con historia en cada esquina.",
  España: "Vas a estudiar en tu idioma, con una vida universitaria muy activa y Europa al alcance de la mano.",
  "Estados Unidos": "La vida de campus, los laboratorios, las bibliotecas y compañeros de todas partes son una experiencia en sí misma.",
  Finlandia: "Vas a conocer un sistema educativo que confía en sus estudiantes, rodeado de bosques, lagos e inviernos inolvidables.",
  Francia: "Vas a estudiar en un país donde las ideas, el arte y la buena mesa son parte de todos los días.",
  Hungría: "Vas a vivir en una Europa distinta, con una vida estudiantil muy internacional y Budapest como referencia.",
  India: "Vas a sumergirte en una cultura inmensa y en un país que respira tecnología y diversidad.",
  Indonesia: "Vas a vivir en un país de miles de islas, con una hospitalidad que deja huella.",
  Irlanda: "Vas a practicar inglés todos los días en un país chico, cálido y con una vida estudiantil muy animada.",
  Israel: "Vas a formar parte de un ambiente científico muy activo, donde investigar y emprender van de la mano.",
  Italia: "Vas a estudiar en un país donde la universidad tiene siglos y la belleza está en cualquier plaza.",
  Japón: "Vas a vivir en un país donde la precisión, la calma y la innovación se encuentran todos los días.",
  Kenia: "Vas a investigar en un país vibrante, con una naturaleza única y problemas reales por resolver.",
  Letonia: "Vas a descubrir el Báltico, un rincón de Europa todavía poco conocido y lleno de encanto.",
  Lituania: "Vas a descubrir el Báltico, un rincón de Europa todavía poco conocido y lleno de encanto.",
  México: "Vas a vivir en un país con una cultura inmensa y universidades llenas de vida.",
  Noruega: "Vas a estudiar rodeado de naturaleza, en una sociedad que valora el equilibrio y la confianza.",
  "Nueva Zelanda": "Vas a estudiar en un lugar tranquilo y amable, con montañas, mar y aire libre a un paso del aula.",
  "Países Bajos": "Vas a encontrar clases participativas, un ambiente muy internacional y ciudades hechas para moverse en bicicleta.",
  Panamá: "Vas a estar en un punto de encuentro de las Américas, conectado con toda la región.",
  Qatar: "Vas a compartir el aula con personas de muchos países en un ambiente que apuesta al conocimiento.",
  "Reino Unido": "Debate en clase, bibliotecas con historia y compañeros de todo el mundo: así se vive la universidad británica.",
  "República Checa": "Vas a vivir en el corazón de Europa, entre ciudades de cuento y una vida estudiantil muy activa.",
  Rumania: "Vas a conocer una Europa auténtica, de ciudades vivas, montañas y gente cálida.",
  Singapur: "Vas a vivir en una ciudad donde se cruza toda Asia: ordenada, moderna y muy diversa.",
  Sudáfrica: "Vas a estudiar en un país de una diversidad enorme, con paisajes y una historia que conmueven.",
  Suecia: "Vas a conocer una forma de estudiar basada en la confianza, la creatividad y el trabajo en equipo.",
  Suiza: "Vas a estudiar entre montañas y lagos, en un país donde se cruzan varios idiomas y mucha ciencia.",
  Tailandia: "Vas a vivir en un país de sabores, templos y una calidez que hace fácil sentirse en casa.",
  Taiwan: "Vas a encontrar mucha tecnología, gente muy amable y una vida cotidiana segura y llena de sabores.",
  Turquía: "Vas a vivir entre Europa y Asia, en un país donde cada ciudad guarda varias historias.",
  Túnez: "Vas a estudiar frente al Mediterráneo, en un cruce de culturas árabe, africana y europea.",
  Uruguay: "Vas a estudiar en un país tranquilo y cercano, donde la vida va a otro ritmo.",
};

// Siempre la misma variante para la misma beca
const variante = (beca, opciones) =>
  opciones[[...String(beca._id || beca.nombreBeca)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) % opciones.length];

const esErasmusMundus = (beca) =>
  /erasmus mundus/i.test(`${beca.nombreBeca} ${beca.entidadBecaria}`);

const conDe = (texto) => `de ${texto}`.replace(/^de el /, "del ");
const investiga = (beca) => /investigaci|octorado/i.test(beca.tipoBeca);

// tuya: lo que la persona va a hacer; gerundio: para "te imaginás…"
const PLAN = {
  Grado: ["hacer tu carrera", "haciendo tu carrera"],
  Maestría: ["hacer tu maestría", "haciendo tu maestría"],
  Posgrado: ["hacer tu posgrado", "haciendo tu posgrado"],
  Doctorado: ["hacer tu doctorado", "haciendo tu doctorado"],
  Posdoctorado: ["hacer tu posdoctorado", "haciendo tu posdoctorado"],
  "Estancia de investigación": ["hacer una estancia de investigación", "investigando"],
  "Fondos para investigación": ["llevar adelante tu investigación", "llevando adelante tu investigación"],
};

function apertura(beca, completo) {
  const [hacer, haciendo] = PLAN[beca.tipoBeca] || ["estudiar", "estudiando"];
  const donde = completo ? dondeSeEstudia(beca) : enQuePais(beca);
  const area = limpio(beca.areaEstudio);
  const abierta = !area || /^abiert/i.test(area);
  const foco = abierta ? "" : /multidisciplin/i.test(area) ? ", con un proyecto que cruce disciplinas" : `, con foco en ${area.toLowerCase()}`;

  return variante(beca, [
    `¿Te imaginás ${haciendo} ${donde}${foco}? Esta beca puede ser el comienzo.`,
    `Esta beca te abre la puerta para ${hacer} ${donde}${foco}.`,
    `Si alguna vez pensaste en ${hacer} ${donde}${foco}, esta es una oportunidad concreta.`,
  ]);
}

function comoSeVive(beca) {
  if (esErasmusMundus(beca)) {
    return "Los programas Erasmus Mundus se cursan en más de un país, así que vas a conocer distintas universidades, hacer amigos de todo el mundo y vivir Europa desde adentro.";
  }
  const paises = sinDuplicar(beca.paisDestino);
  if (paises.length === 1) return COMO_ES[paises[0]] || "";
  return paises.length > 1 ? "Es una propuesta con más de un destino, ideal si querés ampliar el mapa y sumar miradas distintas." : "";
}

function apoyo(beca) {
  const c = beca.cobertura || {};
  const parcial = /parcial|hasta (el |un )?\d+ ?%|descuento/i.test(beca.nombreBeca);
  const gastos = [
    c.matricula && "la matrícula",
    c.alojamiento && "el alojamiento",
    c.pasajes && "los pasajes",
    c.seguroMedico && "el seguro médico",
  ].filter(Boolean);

  const entidad = nombreEntidad(beca);
  const propia = entidad && limpio(beca.entidadBecaria) === limpio(beca.universidadDestino);
  const consorcio = /^consorcio/i.test(limpio(beca.universidadDestino));
  const respaldo = propia ? (consorcio ? "" : "Con el apoyo de la propia institución, ") : entidad ? `Con el respaldo ${conDe(entidad)}, ` : "";
  const empezar = (frase) => (respaldo ? respaldo + frase : frase.charAt(0).toUpperCase() + frase.slice(1));

  if (parcial) {
    return empezar("la beca paga una parte de los costos y hace que ese plan quede mucho más cerca.");
  }
  if (!gastos.length && !c.estipendio) {
    return respaldo ? `${respaldo}es una propuesta para mirar de cerca. Escribinos y averiguamos con vos qué cubre.` : "Escribinos y averiguamos con vos qué cubre.";
  }
  if (!gastos.length) {
    return empezar("recibís un estipendio para tus gastos, así podés poner la cabeza en lo que fuiste a hacer.");
  }
  if (!c.estipendio && gastos.length === 1) {
    return empezar(
      c.matricula
        ? "la beca te ayuda con la matrícula, uno de los gastos que más pesan a la hora de dar el paso."
        : `la beca cubre ${gastos[0]}, una ayuda que se nota desde el primer día.`
    );
  }
  const cubre = `la beca cubre ${unir(gastos)}${c.estipendio ? ", y además te da un estipendio para tus gastos" : ""}`;
  return empezar(gastos.length + (c.estipendio ? 1 : 0) >= 3 ? `${cubre}. Vos ocupate de ${investiga(beca) ? "investigar" : "estudiar"}.` : `${cubre}.`);
}

function tiempos(beca) {
  const duracion = textoDuracion(beca.duracion);
  const inicio = textoInicio(beca);
  const cuanto = duracion && (/^(De|Hasta|Desde)/.test(duracion) ? `dura ${duracion[0].toLowerCase()}${duracion.slice(1)}` : `dura ${duracion}`);
  const desde = inicio && `empieza en ${inicio.toLowerCase()}`;
  const frase = [cuanto, desde].filter(Boolean).join(" y ");
  return frase ? `El programa ${frase}.` : "";
}

function lugares(beca) {
  if (beca.cantCupos === 1) return "Hay un solo lugar, así que cada detalle de la postulación cuenta.";
  if (beca.cantCupos > 1) return `Hay ${beca.cantCupos} lugares, y uno puede ser el tuyo.`;
  return "";
}

function paraQuien(beca) {
  const r = beca.requisitos || {};
  const titulos = {
    Secundario: ["terminaste el secundario", "terminaron el secundario"],
    Grado: ["ya tenés tu título de grado", "ya tienen un título de grado"],
    Posgrado: ["ya tenés un posgrado", "ya tienen un posgrado"],
    Maestría: ["ya tenés una maestría", "ya tienen una maestría"],
    Doctorado: ["ya tenés un doctorado", "ya tienen un doctorado"],
  }[r.nivelAcademicoMin];
  if (!titulos) return "";
  const nombres = (r.idiomasRequeridos || [])
    .filter((i) => i.idioma)
    .map((i) => `${i.idioma.toLowerCase()}${i.nivelIdioma ? ` (${i.nivelIdioma})` : ""}`);
  const idioma = nombres.length ? unir(nombres) : "";
  return variante(beca, [
    `Si ${titulos[0]}${idioma ? ` y te manejás en ${idioma}` : ""}, ya tenés buena parte del camino hecho.`,
    `Está pensada para quienes ${titulos[1]}${idioma ? ` y se manejan en ${idioma}` : ""}.`,
  ]);
}

function cuando(beca) {
  const dias = diasHasta(beca.fechaFinAplicacion);
  if (dias === null) return "No tiene una fecha de cierre fija: cuanto antes empieces a prepararla, mejor.";
  const f = partesFecha(beca.fechaFinAplicacion);
  const fecha = `el ${f.dia} de ${MESES[f.mes - 1]}`;
  if (dias < 0) return "Esta edición ya cerró, pero podemos ayudarte a encontrar otra parecida.";
  if (dias <= 1) return `Cierra ${dias ? "mañana" : "hoy"}: si te interesa, es ahora.`;
  if (dias <= 30) return `Cierra ${fecha}, así que es momento de ponerse en marcha.`;
  if (dias <= 90) return `Cierra ${fecha}: estás a tiempo de preparar una buena postulación.`;
  return `La convocatoria cierra ${fecha} de ${f.anio}. Las postulaciones que se destacan se empiezan a preparar meses antes, y ese momento es ahora.`;
}

// Devuelve los párrafos. Sin sesión no se dice la institución, qué cubre ni qué pide.
function relatoBeca(beca, completo) {
  const primero = [apertura(beca, completo), comoSeVive(beca)];
  const segundo = completo
    ? [apoyo(beca), tiempos(beca), lugares(beca), paraQuien(beca), cuando(beca)]
    : [cuando(beca)];
  return [primero, segundo].map((p) => p.filter(Boolean).join(" "));
}
