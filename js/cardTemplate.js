const isLoggedIn = estaLogueado();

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

// Los dos datos que más se preguntan: si llega con el tiempo y qué paga la beca
function cuantoFalta(beca) {
  const cierre = (beca.fechaFinAplicacion || "").slice(0, 10);
  if (!cierre) return "Sin fecha de cierre fija";
  const dias = Math.round((Date.parse(cierre) - Date.parse(hoyArgentina())) / 864e5);
  return dias <= 0 ? "Cierra hoy" : dias === 1 ? "Cierra mañana" : `Faltan ${dias} días`;
}

function loQueCubre(beca) {
  const c = beca.cobertura || {};
  const texto =
    c.matricula && c.estipendio ? "Matrícula y gastos"
    : c.matricula ? "Cubre la matrícula"
    : c.estipendio ? "Cubre tus gastos"
    : c.alojamiento ? "Cubre el alojamiento"
    : c.pasajes ? "Cubre los pasajes"
    : "";
  return texto ? `<i class="fa-solid fa-circle-check" aria-hidden="true"></i>${texto}` : "Consultá qué cubre";
}

// Tarjeta de una beca, igual en computadora y celular
function cardBeca(beca, ReqMeet) {
  const dificultadInfo = obtenerDescripcionDificultad(beca.dificultad);

  return `
<a href="${beca.slug ? `/${beca.slug}` : `/templateBeca.html?id=${beca._id}`}" class="d-block text-decoration-none text-dark">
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
              beca.destacada ? '<span class="cardBeca-exclusiva">★ Exclusiva</span>' : ""
            }
          </div>
          <p class="card-country text-secondary">${cuantoFalta(beca)}</p>
          <h6 class="card-title text-primary font-weight-bold" title="${beca.nombreBeca.replace(/"/g, "&quot;")}">${
            beca.nombreBeca
          }</h6>
          <p class="card-type m-0 mt-2">${loQueCubre(beca)}</p>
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
