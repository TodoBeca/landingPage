// Mentores que se ven en "Quiénes somos". Solo personas reales y con su permiso.
// Para sumar a alguien, agregar un renglón así (la foto es opcional):
// { nombre: "Nombre y apellido", beca: "Beca, país y año", cv: "Profesión, estudios y trabajo actual", foto: "images/mentores/nombre.jpg" },
const MENTORES = [];

function mostrarMentores(mentores) {
  const lista = document.getElementById("mentores-lista");
  const crear = (etiqueta, clase, texto) => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto || "" });
  lista.replaceChildren(
    ...mentores.map(({ nombre, beca, cv, foto }) => {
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
      return tarjeta;
    })
  );
  lista.hidden = !mentores.length;
}

mostrarMentores(MENTORES);
