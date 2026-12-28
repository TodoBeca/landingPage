// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", ayuda: "En qué puede ayudar", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

// Fichas modelo: ocupan los lugares libres hasta completar tres. No representan a nadie.
const FICHAS_MODELO = [
  { area: "Becas de posgrado", texto: "Para maestrías y doctorados en el exterior." },
  { area: "Becas de investigación", texto: "Para estancias, proyectos y financiamiento científico." },
  { area: "Movilidad internacional", texto: "Para intercambios y programas cortos." },
];

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
  const crear = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
  const libres = FICHAS_MODELO.slice(Math.min(mentores.length, FICHAS_MODELO.length)).map(({ area, texto }) => {
    const ficha = crear("article", "mentor-modelo");
    const cara = crear("div", "persona-letras");
    cara.setAttribute("aria-hidden", "true");
    cara.append(crear("i", "fa-solid fa-user"));
    ficha.append(cara, crear("h3", "", area), crear("p", "", texto), crear("small", "", "Próximamente"));
    return ficha;
  });
  lista.replaceChildren(
    ...mentores.map(({ nombre, beca, ayuda, foto }) => {
      const tarjeta = document.createElement("article");
      let cara;
      if (foto) {
        cara = Object.assign(new Image(), { src: foto, alt: "" });
      } else {
        const letras = nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
        cara = Object.assign(document.createElement("div"), { textContent: letras });
        cara.setAttribute("aria-hidden", "true");
      }
      cara.className = "persona-letras";
      tarjeta.append(cara, crear("h3", "", nombre), crear("p", "cargo", beca), crear("p", "", ayuda));
      return tarjeta;
    }),
    ...libres
  );
  document.getElementById("mentores").hidden = !lista.children.length;
}

mostrarMentores(MENTORES);
