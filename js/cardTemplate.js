const isLoggedIn = estaLogueado();

function isMobileDevice() {
  return window.innerWidth <= 992; // más preciso que screen.width para layouts
}

function obtenerDescripcionDificultad(dificultad) {
  if (!dificultad) return "No especificado";

  const niveles = {
    1: { texto: "Muy baja", iconos: nivelCompetencia(1) },
    2: { texto: "Baja", iconos: nivelCompetencia(2) },
    3: { texto: "Media", iconos: nivelCompetencia(3) },
    4: { texto: "Alta", iconos: nivelCompetencia(4) },
    5: { texto: "Muy alta", iconos: nivelCompetencia(5) },
  };

  return niveles[dificultad] || { texto: "No especificado", iconos: "" };
}

// 🎯 Tarjeta para escritorio
function renderCardDesktop(beca, ReqMeet) {
  const dificultadInfo = obtenerDescripcionDificultad(beca.dificultad);

  return `
<a href="/templateBeca.html?id=${
    beca._id
  }" class="d-block text-decoration-none text-dark">
  <div class="cardBeca">
    <div class="card-inner">
      <div class="card-front">
        <div class="card-content">
          ${portadaBeca(beca)}
          <div class="row justify-content-between align-items-end px-3">
            <span class="cardBeca-badge">Cierre: ${
              formatearFecha(beca.fechaFinAplicacion) || "No disponible"
            }</span>
            ${
              beca.destacada ? '<span class="cardBeca-destacada">⭐</span>' : ""
            }
          </div>
          <p class="card-country text-secondary">${
            [].concat(beca.regionDestino).length > 1
              ? "Varias regiones"
              : [].concat(beca.regionDestino)[0] || ""
          }</p>
          <h6 class="card-title text-primary font-weight-bold" title="${beca.nombreBeca.replace(/"/g, "&quot;")}">${
            beca.nombreBeca
          }</h6>
          <p class="card-type text-secondary m-0 mt-2 font-weight-bold">${
            beca.tipoBeca || "No especificado"
          }</p>
          <p class="card-difficulty m-0 mt-2">
            <span class="difficulty-icons">${dificultadInfo.iconos}</span>
            <span class="difficulty-text">Competencia ${
              dificultadInfo.texto
            }</span>
          </p>
        </div>
      </div>
      <div class="card-back">
        <div class="card-content">
          ${
            isLoggedIn
              ? avisoRequisitos(ReqMeet)
              : `<p class="card-info font-weight-light text-primary m-0">
                  <a href="login.html">Iniciá sesión para saber si cumplís los requisitos.</a>
                 </p>`
          }
        </div>
      </div>
    </div>
  </div>
</a>
  `;
}

// Aviso de si la persona cumple los requisitos, según su perfil
function avisoRequisitos(ReqMeet) {
  if (ReqMeet === true) {
    return `<p class="requisito requisito-si"><i class="fa-solid fa-check"></i>Cumplís los requisitos</p>`;
  }
  if (ReqMeet === false) {
    return `<p class="requisito requisito-no"><i class="fa-solid fa-xmark"></i>No cumplís los requisitos</p>`;
  }
  return `<p class="requisito requisito-falta"><i class="fa-solid fa-user-pen"></i>Completá tu perfil para saber si cumplís</p>`;
}

// 📱 Tarjeta simplificada para mobile
function renderCardMobile(beca, ReqMeet) {
  return `
<a href="/templateBeca.html?id=${
    beca._id
  }" class="d-block text-decoration-none text-dark">
  <div class="cardBecaMobile shadow-sm bg-white rounded">
    ${portadaBeca(beca)}
    <h6 class="card-title text-primary font-weight-bold m-0">${
      beca.nombreBeca
    }</h6>
    <p class="card-type text-secondary m-0">${
      beca.tipoBeca || "No especificado"
    }</p>
    <p class="text-muted m-0" style="font-size: 0.85rem;">Cierre: ${
      formatearFecha(beca.fechaFinAplicacion) || "No disponible"
    }</p>
    ${isLoggedIn ? avisoRequisitos(ReqMeet) : ""}
  </div>
</a>
  `;
}

// 🌐 Decide qué tipo de tarjeta renderizar
const cardBeca = (beca, ReqMeet) => {
  if (isMobileDevice()) {
    return renderCardMobile(beca, ReqMeet);
  } else {
    return renderCardDesktop(beca, ReqMeet);
  }
};
