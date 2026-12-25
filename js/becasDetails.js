async function fetchBecaDetails(becaId) {
  try {
    const response = await fetch(`${CONFIG.API_URL_GET_BECA_ID}/${becaId}`);
    if (!response.ok) {
      throw new Error(`Error en la petición: ${response.status}`);
    }

    const beca = await response.json();
    const dificultadInfo = obtenerDescripcionDificultad(beca.dificultad);

    // Formatear la fecha
    function formatearFecha(fecha) {
      if (!fecha) return "Fecha no disponible";

      const fechaObj = new Date(fecha);
      if (isNaN(fechaObj.getTime())) {
        return "Fecha no válida";
      }

      // Ajustar la fecha para evitar que se muestre un día antes
      fechaObj.setDate(fechaObj.getDate() + 1);

      const dia = String(fechaObj.getDate()).padStart(2, "0");
      const mes = String(fechaObj.getMonth() + 1).padStart(2, "0");
      const anio = fechaObj.getFullYear();

      return `${dia}/${mes}/${anio}`;
    }

    // Mostrar los detalles de la beca siempre
    document.getElementById("beca-nombre").textContent = beca.nombreBeca;

    document.getElementById("beca-imagen").innerHTML = portadaBeca(beca);

    const dificultadElement = document.getElementById("beca-dificultad");
    dificultadElement.innerHTML = `
      <div class="d-flex align-items-center ${dificultadInfo.clase}">
        <span class="difficulty-text">${dificultadInfo.texto}</span>
        <span class="difficulty-icons ml-2">${dificultadInfo.iconos}</span>
      </div>
    `;
    if (beca.destacada) {
      document.getElementById("beca-destacada").innerHTML = `
        <div class="d-flex align-items-center mb-3">
          <span class="badge bg-warning text-dark p-2">
           Beca Destacada
          </span>
        </div>
      `;
    }

    const paisesDestino =
      Array.isArray(beca.paisDestino) && beca.paisDestino.length > 0
        ? beca.paisDestino.join(", ")
        : "No hay países disponibles";

    const regionesDestino =
      Array.isArray(beca.regionDestino) && beca.regionDestino.length > 0
        ? beca.regionDestino.join(", ")
        : "No hay regiones disponibles";

    document.getElementById("beca-pais-destino").textContent = paisesDestino;

    document.getElementById("beca-area-estudio").textContent = beca.areaEstudio;
    document.getElementById("beca-fecha-limite").textContent = formatearFecha(
      beca.fechaFinAplicacion
    );
    document.getElementById("beca-fecha-inicio-programa").textContent =
      formatearFecha(beca.fechaInicioPrograma);
    const paisesAplicantes =
      Array.isArray(beca.paisPostulante) && beca.paisPostulante.length > 0
        ? beca.paisPostulante.join(", ")
        : "No hay países disponibles";

    document.getElementById("beca-paises-aplicantes").textContent =
      paisesAplicantes;

    // Mostrar los detalles de la beca solo logeado

    document.getElementById("beca-entidad").textContent = beca.entidadBecaria;
    document.getElementById(
      "beca-nivel-minimo"
    ).textContent = `Título de ${beca.requisitos.nivelAcademicoMin}`;
    document.getElementById("beca-universidad-destino").textContent =
      beca.universidadDestino;
    document.getElementById("beca-tipo").textContent = beca.tipoBeca;
    const { duracionMinima, duracionMaxima, duracionUnidad } = beca.duracion;
    if (duracionMinima && duracionMaxima) {
      document.getElementById(
        "beca-duracion"
      ).textContent = `${duracionMinima} - ${duracionMaxima} ${duracionUnidad}`;
    } else if (duracionMinima) {
      document.getElementById(
        "beca-duracion"
      ).textContent = `${duracionMinima} ${duracionUnidad}`;
    } else if (duracionMaxima) {
      document.getElementById(
        "beca-duracion"
      ).textContent = `${duracionMaxima} ${duracionUnidad}`;
    } else {
      document.getElementById("beca-duracion").textContent =
        "Duración no disponible";
    }

    //Requerimientos
    document.getElementById(
      "beca-nivel-minimo-req"
    ).textContent = `Título de ${beca.requisitos.nivelAcademicoMin}`;
    document.getElementById("beca-edad-req").textContent = beca.requisitos
      .edadMax
      ? `${beca.requisitos.edadMax} años`
      : "No hay límite de edad";
    document.getElementById("beca-carta-req").textContent = beca.requisitos
      .cartaRecomendacion
      ? "Sí"
      : "No";
    document.getElementById("beca-avalProc-req").textContent = beca.requisitos
      .avalUnivProcedencia
      ? "Sí"
      : "No";
    document.getElementById("beca-avalDest-req").textContent = beca.requisitos
      .avalUnivDestino
      ? "Sí"
      : "No";
    document.getElementById("beca-promedio-req").textContent = beca.requisitos
      .promedioMin
      ? beca.requisitos.promedioMin
      : "No hay requerimientos de promedio mínimo";
    const examenesRequeridos =
      Array.isArray(beca.requisitos.examenesRequeridos) &&
      beca.requisitos.examenesRequeridos.length > 0
        ? beca.requisitos.examenesRequeridos.join(", ")
        : "No hay requerimiento de exámenes";
    document.getElementById("beca-examenes-req").textContent =
      examenesRequeridos;

    //Cobertura
    document.getElementById("beca-cobertura-matricula").textContent = beca
      .cobertura.matricula
      ? "Sí"
      : "No";
    document.getElementById("beca-cobertura-estipendio").textContent = beca
      .cobertura.estipendio
      ? "Sí"
      : "No";
    document.getElementById("beca-cobertura-pasajes").textContent = beca
      .cobertura.pasajes
      ? "Sí"
      : "No";
    document.getElementById("beca-cobertura-seguro").textContent = beca
      .cobertura.seguro
      ? "Sí"
      : "No";
    document.getElementById("beca-cobertura-alojamiento").textContent = beca
      .cobertura.alojamiento
      ? "Sí"
      : "No";

    const descripcion = `
    La beca ofrecida por ${
      beca.entidadBecaria
    } está dirigida a estudiantes que deseen realizar estudios en ${
      beca.universidadDestino
    }. 
    El área de estudio es ${beca.areaEstudio} y se ofrecen ${
      beca.cantCupos ? beca.cantCupos : "cupos ilimitados"
    } cupos disponibles. 
    ${
      beca.requisitos.edadMax
        ? "La edad máxima para aplicar es de " +
          beca.requisitos.edadMax +
          " años"
        : "No hay límite de edad"
    } y se requiere un nivel académico mínimo de ${
      beca.requisitos.nivelAcademicoMin
    }.`;

    document.getElementById("beca-descripcion").textContent = descripcion;

    const idiomasRequeridos =
      Array.isArray(beca.requisitos.idiomasRequeridos) &&
      beca.requisitos.idiomasRequeridos.length > 0
        ? beca.requisitos.idiomasRequeridos
            .map((idioma) => `${idioma.idioma} (${idioma.nivelIdioma})`)
            .join(", ")
        : "No hay requerimientos de idiomas";

    document.getElementById("beca-idiomas-req").textContent = idiomasRequeridos;

    // Enlace a la convocatoria: solo con sesión iniciada, como el resto del detalle
    const sitio = beca.informacionAdicional?.sitioWeb || "";
    if (estaLogueado() && /^https?:\/\//i.test(sitio)) {
      const enlace = document.getElementById("enlace-convocatoria");
      enlace.querySelector("a").href = sitio;
      enlace.hidden = false;
    }

    return beca;
  } catch (error) {
    console.error("Error en fetchBecaDetails:", error);
    document.getElementById("beca-details-section").innerHTML =
      "<p>Error al cargar los detalles de la beca.</p>";
    throw error;
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  const urlParams = new URLSearchParams(window.location.search);
  const becaId = urlParams.get("id");
  const pathname = window.location.pathname;
  const slug = pathname.split("/").pop();

  try {
    if (becaId) {
      const beca = await fetchBecaDetails(becaId);
      if (beca?.slug) {
        const baseUrl = window.location.origin;
        const newUrl = `${baseUrl}/${beca.slug}`;
        window.history.replaceState({}, "", newUrl);
      }
    } else {
      document.getElementById("beca-details-section").innerHTML =
        "<p>Beca no encontrada.</p>";
    }
  } catch (error) {
    console.error("Error al cargar los detalles de la beca:", error);
    document.getElementById("beca-details-section").innerHTML =
      "<p>Error al cargar los detalles de la beca.</p>";
  }
});

function obtenerDescripcionDificultad(dificultad) {
  if (!dificultad || dificultad < 1 || dificultad > 5) {
    return {
      texto: "No especificado",
      iconos: "",
      clase: "difficulty-unknown",
    };
  }

  const niveles = [
    { texto: "Muy baja", iconos: nivelCompetencia(1), clase: "difficulty-very-easy" },
    { texto: "Baja", iconos: nivelCompetencia(2), clase: "difficulty-easy" },
    { texto: "Media", iconos: nivelCompetencia(3), clase: "difficulty-medium" },
    { texto: "Alta", iconos: nivelCompetencia(4), clase: "difficulty-hard" },
    { texto: "Muy alta", iconos: nivelCompetencia(5), clase: "difficulty-very-hard" },
  ];

  return niveles[dificultad - 1];
}

function estaLogueado() {
  return (
    localStorage.getItem("token") || sessionStorage.getItem("token") !== null
  );
}

const leyendaResumen = document.getElementById("leyenda-resumen");
const resumenDiv = document.getElementById("resumen");
if (estaLogueado()) {
  resumenDiv.classList.remove("fuera-de-foco");
  resumenDiv.classList.add("normal");
  leyendaResumen.style.display = "none";
} else {
  resumenDiv.classList.remove("normal");
  resumenDiv.classList.add("fuera-de-foco");
  leyendaResumen.style.display = "block";
}

const leyendaDescripcion = document.getElementById("leyenda-descripcion");
const descripcionDiv = document.getElementById("descripcion");
if (estaLogueado()) {
  descripcionDiv.classList.remove("fuera-de-foco");
  descripcionDiv.classList.add("normal");
  leyendaDescripcion.style.display = "none";
} else {
  descripcionDiv.classList.remove("normal");
  descripcionDiv.classList.add("fuera-de-foco");
  leyendaDescripcion.style.display = "block";
}

const leyendaRequisitos = document.getElementById("leyenda-requisitos");
const requisitosDiv = document.getElementById("requisitos");
if (estaLogueado()) {
  requisitosDiv.classList.remove("fuera-de-foco");
  requisitosDiv.classList.add("normal");
  leyendaRequisitos.style.display = "none";
} else {
  requisitosDiv.classList.remove("normal");
  requisitosDiv.classList.add("fuera-de-foco");
  leyendaRequisitos.style.display = "block";
}

const leyendaCobertura = document.getElementById("leyenda-cobertura");
const coberturaDiv = document.getElementById("cobertura");
if (estaLogueado()) {
  coberturaDiv.classList.remove("fuera-de-foco");
  coberturaDiv.classList.add("normal");
  leyendaCobertura.style.display = "none";
} else {
  coberturaDiv.classList.remove("normal");
  coberturaDiv.classList.add("fuera-de-foco");
  leyendaCobertura.style.display = "block";
}

function calcularDuracion(duracion) {
  const unidad = duracion.duracionUnidad || "años";
  const mesesPorAnio = 12;

  const convertirAMeses = (valor, unidad) => {
    if (unidad.toLowerCase().includes("año")) {
      return valor * mesesPorAnio;
    } else if (unidad.toLowerCase().includes("mes")) {
      return valor;
    } else {
      return valor;
    }
  };

  if (duracion.duracionMinima && duracion.duracionMaxima) {
    const minMeses = convertirAMeses(duracion.duracionMinima, unidad);
    const maxMeses = convertirAMeses(duracion.duracionMaxima, unidad);
    return `${minMeses} a ${maxMeses} meses`;
  } else if (duracion.duracionMinima) {
    const minMeses = convertirAMeses(duracion.duracionMinima, unidad);
    return `${minMeses} meses`;
  } else if (duracion.duracionMaxima) {
    const maxMeses = convertirAMeses(duracion.duracionMaxima, unidad);
    return `${maxMeses} meses`;
  } else {
    return "Duracion no disponible";
  }
}

function calcularInscripcion(fechaInicioAplicacion, fechaFinAplicacion) {
  if (fechaInicioAplicacion && fechaFinAplicacion === "Todo el año") {
    return "Todo el año";
  } else if (fechaInicioAplicacion && fechaFinAplicacion) {
    return `Del ${formatearFecha(fechaInicioAplicacion)} al ${formatearFecha(
      fechaFinAplicacion
    )}`;
  } else if (fechaInicioAplicacion) {
    return `Inicio: ${formatearFecha(fechaInicioAplicacion)}`;
  } else if (fechaFinAplicacion) {
    return `Hasta el ${formatearFecha(fechaFinAplicacion)}`;
  } else {
    return "Inscripción no disponible";
  }
}

function formatearFecha(fecha) {
  if (!fecha) return "Fecha no disponible";

  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}
