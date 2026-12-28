// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", ayuda: "En qué puede ayudar", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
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
      const linea = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
      tarjeta.append(cara, linea("h3", "", nombre), linea("p", "cargo", beca), linea("p", "", ayuda));
      return tarjeta;
    })
  );
  document.getElementById("mentores").hidden = !mentores.length;
}

mostrarMentores(MENTORES);
