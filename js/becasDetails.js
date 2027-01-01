let becaActual = null; // la usa asesoramiento.js para completar el formulario

function estaLogueado() {
  return (
    localStorage.getItem("token") !== null ||
    sessionStorage.getItem("token") !== null
  );
}

function obtenerDescripcionDificultad(dificultad) {
  const textos = ["Muy baja", "Baja", "Media", "Alta", "Muy alta"];
  const texto = textos[dificultad - 1];
  return texto ? { texto, iconos: nivelCompetencia(dificultad) } : { texto: "", iconos: "" };
}

function mostrarErrorBeca(mensaje) {
  document.getElementById("beca-nombre").textContent = mensaje;
}

// Que Google no guarde páginas de becas que no existen
function noIndexar() {
  const meta = document.createElement("meta");
  meta.name = "robots";
  meta.content = "noindex";
  document.head.appendChild(meta);
}

async function pedirJson(url) {
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Error en la petición: ${response.status}`);
  return response.json();
}

const pedirBeca = (id) => pedirJson(`${CONFIG.API_URL_GET_BECA_ID}/${id}`);

// todobeca.com/nombre-de-la-beca. Si hay varias con el mismo nombre (distintas
// ediciones), se muestra la que cierra más tarde.
async function pedirBecaPorNombre(slug) {
  const halladas = await pedirJson(`${CONFIG.API_URL_GET_BECA_SLUG}/${slug}`);
  if (!halladas?.length) return null;
  const becas = await Promise.all(halladas.slice(-4).map((b) => pedirBeca(b._id)));
  return becas
    .filter(Boolean)
    .sort((a, b) =>
      (b.fechaFinAplicacion || "9999").localeCompare(a.fechaFinAplicacion || "9999")
    )[0];
}

function mostrarBeca(beca) {
  becaActual = beca;
  medicion.beca(beca._id);
  document.title = `${beca.nombreBeca} | TodoBeca®`;
  document.getElementById("beca-nombre").textContent = beca.nombreBeca;
  document.getElementById("beca-imagen").innerHTML = portadaBeca(beca);
  mostrarPostular(beca, mostrarAyudaBeca(beca));
  mostrarFicha(beca, estaLogueado());
  document.getElementById("ficha-cuerpo").hidden = false;
}

document.addEventListener("DOMContentLoaded", async function () {
  const slug = window.location.pathname.slice(1);
  // El id viene del listado, o queda guardado en el historial al recargar
  const becaId =
    new URLSearchParams(window.location.search).get("id") ||
    window.history.state?.becaId ||
    document.querySelector('meta[name="beca-id"]')?.content; // lo pone api/compartir.js
  const porNombre = /^[a-z0-9-]+$/.test(slug);

  document.getElementById("beca-nombre").textContent = "Cargando la beca…";
  try {
    let beca = null;
    if (becaId) beca = await pedirBeca(becaId);
    else if (porNombre) beca = await pedirBecaPorNombre(slug);

    if (!beca) {
      noIndexar();
      return mostrarErrorBeca("No encontramos esta beca");
    }
    mostrarBeca(beca);
    if (beca.slug) {
      window.history.replaceState({ becaId: beca._id }, "", `/${beca.slug}`);
    }
  } catch (error) {
    console.error("Error al cargar los detalles de la beca:", error);
    mostrarErrorBeca("No pudimos cargar esta beca. Probá de nuevo en un rato.");
  }
});
