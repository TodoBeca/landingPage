// asesoramiento.js - Maneja el flujo de asesoramiento entre páginas

document.addEventListener("DOMContentLoaded", function () {
  // Si estamos en la página de detalle de beca
  if (document.querySelector("#btn-asesoramiento, .btn-asesoramiento")) {
    configurarBotonAsesoramiento();
  }

  // Si estamos en la página principal (index.html)
  if (
    window.location.pathname.endsWith("index.html") ||
    window.location.pathname === "/"
  ) {
    cargarDatosBecaEnFormulario();
  }
});

function configurarBotonAsesoramiento() {
  const botones = document.querySelectorAll(
    "#btn-asesoramiento, .btn-asesoramiento"
  );

  botones.forEach((boton) => {
    boton.addEventListener("click", function (e) {
      e.preventDefault();

      // Obtener datos completos de la beca
      const becaData = obtenerDatosBeca();

      // Guardar datos en sessionStorage
      sessionStorage.setItem(
        "datosBecaAsesoramiento",
        JSON.stringify(becaData)
      );

      // Redirigir a la página de contacto
      window.location.href = "index.html#contact-section";
    });
  });
}

// Resto del código permanece igual...
function obtenerDatosBeca() {
  const beca = becaActual || {};
  return {
    nombre: beca.nombreBeca || "Beca no especificada",
    paisDestino: (beca.paisDestino || []).join(", ") || "País no especificado",
    regionDestino: "",
    fechaLimite: fechaLarga(beca.fechaFinAplicacion) || "Fecha no especificada",
    tipo: beca.tipoBeca || "Tipo no especificado",
    areaEstudio: beca.areaEstudio || "Área no especificada",
    entidad: beca.entidadBecaria || "",
    duracion: textoDuracion(beca.duracion) || "No especificada",
  };
}

function cargarDatosBecaEnFormulario() {
  // Verificar si estamos en la sección de contacto
  if (window.location.hash === "#contact-section") {
    const becaDataStr = sessionStorage.getItem("datosBecaAsesoramiento");

    if (becaDataStr) {
      const becaData = JSON.parse(becaDataStr);
      const messageTextarea = document.getElementById("message");

      if (messageTextarea) {
        // Crear mensaje estructurado
        const mensaje =
          `Solicito asesoramiento sobre la siguiente beca:\n\n` +
          `* Nombre: ${becaData.nombre}\n` +
          `* Entidad: ${becaData.entidad}\n` +
          `* Destino: ${becaData.paisDestino}${
            becaData.regionDestino ? ` (${becaData.regionDestino})` : ""
          }\n` +
          `* Fecha límite: ${becaData.fechaLimite}\n` +
          `* Tipo: ${becaData.tipo}\n` +
          `* Área de estudio: ${becaData.areaEstudio}\n` +
          `* Duración: ${becaData.duracion}\n\n` +
          `Por favor contáctenme para brindarme más información sobre los requisitos y el proceso de aplicación.`;

        messageTextarea.value = mensaje;
        const paraReunion = document.getElementById("agenda-mensaje");
        if (paraReunion) paraReunion.value = `Me interesa esta beca: ${becaData.nombre}`;

        // Limpiar los datos después de usarlos
        sessionStorage.removeItem("datosBecaAsesoramiento");

        // Scroll suave al formulario
        setTimeout(() => {
          const contactSection = document.getElementById("contact-section");
          if (contactSection) {
            contactSection.scrollIntoView({ behavior: "smooth" });
          }
        }, 300);
      }
    }
  }
}
