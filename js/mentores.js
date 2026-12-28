// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", ayuda: "En qué puede ayudar", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

// Personas de ejemplo, para ver cómo queda la sección. No existen: siempre van con el cartel "Perfil de ejemplo".
// Cada mentor confirmado ocupa el lugar de un ejemplo, hasta completar cuatro.
const EJEMPLOS = [
  { nombre: "Lucía Fernández", beca: "Maestría en Alemania", ayuda: "Se presentó dos veces antes de conseguir su beca. Ayuda con la carta de motivación.", foto: "/images/mentores/ejemplo-1.svg" },
  { nombre: "Martín Rojas", beca: "Doctorado en España", ayuda: "Hizo su doctorado con beca completa. Ayuda con el proyecto y el contacto con directores.", foto: "/images/mentores/ejemplo-2.svg" },
  { nombre: "Camila Santos", beca: "Maestría en Reino Unido", ayuda: "Pasó por tres entrevistas de selección. Ayuda a prepararlas.", foto: "/images/mentores/ejemplo-3.svg" },
  { nombre: "Diego Vargas", beca: "Intercambio en Japón", ayuda: "Estudió un semestre afuera durante su carrera. Ayuda con trámites y llegada.", foto: "/images/mentores/ejemplo-4.svg" },
].map((e) => ({ ...e, ejemplo: true }));

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
  const crear = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
  const todos = [...mentores, ...EJEMPLOS.slice(Math.min(mentores.length, EJEMPLOS.length))];
  lista.replaceChildren(
    ...todos.map(({ nombre, beca, ayuda, foto, ejemplo }) => {
      const tarjeta = document.createElement("article");
      let cara;
      if (foto) {
        cara = Object.assign(new Image(), { src: foto, alt: "" });
      } else {
        cara = crear("div", "", nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase());
        cara.setAttribute("aria-hidden", "true");
      }
      cara.className = "persona-letras";
      tarjeta.append(cara, crear("h3", "", nombre), crear("p", "cargo", beca), crear("p", "", ayuda));
      if (ejemplo) tarjeta.append(crear("small", "", "Perfil de ejemplo"));
      return tarjeta;
    })
  );
  document.getElementById("mentores").hidden = !todos.length;
}

mostrarMentores(MENTORES);
