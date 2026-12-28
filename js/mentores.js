// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", cv: "Profesión, estudios y trabajo actual", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

// Personas de ejemplo, para ver cómo queda la sección. No existen: siempre van con el cartel "Perfil de ejemplo".
// Cada mentor confirmado ocupa el lugar de un ejemplo, hasta completar cuatro.
const EJEMPLOS = [
  { nombre: "Lucía Fernández", beca: "Maestría en Alemania", cv: "Ingeniera ambiental. Máster en Energías Renovables. Trabaja en una consultora en Berlín.", foto: "/images/mentores/ejemplo-1.svg" },
  { nombre: "Martín Rojas", beca: "Doctorado en España", cv: "Biólogo. Doctor en Biotecnología. Investigador y docente universitario.", foto: "/images/mentores/ejemplo-2.svg" },
  { nombre: "Camila Santos", beca: "Maestría en Reino Unido", cv: "Economista. Máster en Políticas Públicas. Trabajó en organismos internacionales.", foto: "/images/mentores/ejemplo-3.svg" },
  { nombre: "Diego Vargas", beca: "Intercambio en Japón", cv: "Arquitecto. Un semestre de grado en Tokio. Tiene su propio estudio.", foto: "/images/mentores/ejemplo-4.svg" },
].map((e) => ({ ...e, ejemplo: true }));

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
  const crear = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
  const todos = [...mentores, ...EJEMPLOS.slice(Math.min(mentores.length, EJEMPLOS.length))];
  lista.replaceChildren(
    ...todos.map(({ nombre, beca, cv, foto, ejemplo }) => {
      const tarjeta = document.createElement("article");
      let cara;
      if (foto) {
        cara = Object.assign(new Image(), { src: foto, alt: "" });
      } else {
        cara = crear("div", "", nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase());
        cara.setAttribute("aria-hidden", "true");
      }
      cara.className = "persona-letras";
      tarjeta.append(cara, crear("h3", "", nombre), crear("p", "cargo", beca), crear("p", "", cv));
      if (ejemplo) tarjeta.append(crear("small", "", "Perfil de ejemplo"));
      return tarjeta;
    })
  );
  document.getElementById("mentores").hidden = !todos.length;
}

mostrarMentores(MENTORES);
