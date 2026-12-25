// Filtro "¿Qué querés estudiar?": en lugar de descartar, ordena por cercanía.
// 1 = del área elegida · 2 = de un área cercana (nunca en grado) · 3 = abierta a distintas áreas · 0 = no va
const AREAS_ABIERTAS = [
  "Abierto",
  "Proyectos multidisciplinarios",
  "Intercambios o movilidad académica sin restricción disciplinaria",
];

// Áreas cargadas con dos nombres
const MISMA_AREA = { Negocios: "Economía y Negocios" };

// Cada relación vale en los dos sentidos: alcanza con anotarla una vez
const CERCANAS = {
  Salud: ["Medicina", "Psicología", "Biología"],
  Medicina: ["Biología", "Psicología"],
  Biología: ["Química", "Ciencias Ambientales"],
  Química: ["Física", "Ciencias Ambientales"],
  Física: ["Astronomía", "Matemáticas", "Ingeniería"],
  Astronomía: ["Matemáticas"],
  Informática: ["Tecnología", "Ingeniería", "Matemáticas"],
  Ingeniería: ["Tecnología", "Construcción", "Ciencias Ambientales", "Mecánica", "Electrónica", "Electricidad", "Automatización", "Robótica", "Diseño industrial"],
  Tecnología: ["Electrónica", "Automatización", "Robótica"],
  Mecánica: ["Robótica", "Automatización"],
  Electrónica: ["Electricidad", "Robótica", "Automatización"],
  "Economía y Negocios": ["Relaciones Internacionales", "Matemáticas"],
  "Relaciones Internacionales": ["Ciencias Políticas", "Derecho"],
  "Ciencias Políticas": ["Derecho", "Ciencias Sociales"],
  "Ciencias Sociales": ["Sociología", "Antropología", "Historia", "Psicología", "Educación", "Comunicación"],
  Sociología: ["Antropología", "Ciencias Políticas"],
  Educación: ["Psicología", "Idiomas"],
  Historia: ["Antropología", "Arte", "Filosofía", "Literatura"],
  Arte: ["Comunicación", "Diseño industrial", "Literatura"],
  Literatura: ["Filosofía", "Idiomas"],
};

const areaUnica = (area) => MISMA_AREA[area] || area;

function sonCercanas(a, b) {
  return !!(CERCANAS[a]?.includes(b) || CERCANAS[b]?.includes(a));
}

function cercaniaArea(beca, elegidas) {
  const area = areaUnica(beca.areaEstudio);
  const buscadas = elegidas.map(areaUnica);
  if (buscadas.includes(area)) return 1;
  // Quien elige "Abierto" busca solo esas
  if (buscadas.every((a) => AREAS_ABIERTAS.includes(a))) return 0;
  if (AREAS_ABIERTAS.includes(area)) return 3;
  if (beca.tipoBeca !== "Grado" && buscadas.some((a) => sonCercanas(a, area))) return 2;
  return 0;
}

// Título de cada grupo de tarjetas. "todas" son las becas del grupo, no solo las de la página.
function tituloGrupoArea(nivel, todas, elegidas) {
  const lista = (nombres) =>
    new Intl.ListFormat("es", { type: "conjunction" }).format(nombres);
  const texto = {
    1: [lista([...new Set(elegidas.map(areaUnica))]), ""],
    2: ["Áreas cercanas", lista([...new Set(todas.map((b) => areaUnica(b.areaEstudio)))].sort((a, b) => a.localeCompare(b)))],
    3: ["Abiertas a distintas áreas", "Confirmá que la universidad ofrezca tu especialidad."],
  }[nivel];
  const div = document.createElement("div");
  div.className = "grupo-area";
  div.innerHTML = "<h4></h4><p></p>";
  div.firstChild.textContent = `${texto[0]} (${todas.length})`;
  div.lastChild.textContent = texto[1];
  return div;
}
