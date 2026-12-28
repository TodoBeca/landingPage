// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", ayuda: "En qué puede ayudar", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

// Lugares por cubrir: qué mentor va en cada uno, sin nombre hasta confirmarlo.
// Cada mentor confirmado ocupa el lugar de una ficha, hasta completar cuatro.
const FICHAS_MODELO = [
  { icono: "fa-graduation-cap", area: "Maestrías en Europa", perfil: "Alguien que haya hecho su maestría con beca.", ayuda: "Carta de motivación y elección del programa" },
  { icono: "fa-flask", area: "Doctorado e investigación", perfil: "Alguien con beca doctoral o de investigación.", ayuda: "Proyecto y contacto con directores" },
  { icono: "fa-earth-americas", area: "Estados Unidos y Reino Unido", perfil: "Alguien que haya pasado por esos procesos de selección.", ayuda: "Ensayos y entrevistas" },
  { icono: "fa-plane-departure", area: "Intercambios y estancias", perfil: "Alguien que haya estudiado afuera por un período corto.", ayuda: "Trámites y vida en destino" },
];

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
  const crear = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
  const libres = FICHAS_MODELO.slice(Math.min(mentores.length, FICHAS_MODELO.length)).map(({ icono, area, perfil, ayuda }) => {
    const ficha = crear("article", "mentor-modelo");
    const cara = crear("div", "persona-letras");
    cara.setAttribute("aria-hidden", "true");
    cara.append(crear("i", `fa-solid ${icono}`));
    const temas = crear("p", "mentor-ayuda");
    temas.append(crear("strong", "", "Te va a ayudar con"), ayuda);
    ficha.append(cara, crear("h3", "", area), crear("p", "", perfil), temas, crear("small", "", "Mentor por confirmar"));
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
