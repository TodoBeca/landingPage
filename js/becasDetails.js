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

async function fetchBecaDetails(becaId) {
  const response = await fetch(`${CONFIG.API_URL_GET_BECA_ID}/${becaId}`);
  if (!response.ok) throw new Error(`Error en la petición: ${response.status}`);

  const beca = await response.json();
  becaActual = beca;

  document.getElementById("beca-nombre").textContent = beca.nombreBeca;
  document.getElementById("beca-imagen").innerHTML = portadaBeca(beca);
  mostrarAyudaBeca(beca);
  mostrarFicha(beca, estaLogueado());
  document.getElementById("ficha-cuerpo").hidden = false;
  return beca;
}

document.addEventListener("DOMContentLoaded", async function () {
  const becaId = new URLSearchParams(window.location.search).get("id");
  if (!becaId) return mostrarErrorBeca("No encontramos esta beca");

  try {
    const beca = await fetchBecaDetails(becaId);
    if (beca?.slug) {
      window.history.replaceState({}, "", `${window.location.origin}/${beca.slug}`);
    }
  } catch (error) {
    console.error("Error al cargar los detalles de la beca:", error);
    mostrarErrorBeca("No pudimos cargar esta beca. Probá de nuevo en un rato.");
  }
});
