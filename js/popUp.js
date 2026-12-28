function estaLogueado() {
  const usuario =
    JSON.parse(localStorage.getItem("usuario")) ||
    JSON.parse(sessionStorage.getItem("usuario"));
  return usuario || null;
}

// Verifica si el usuario tiene la información completa
function informacionCompleta(usuario) {
  if (
    !usuario ||
    !usuario.personalData ||
    !usuario.personalData.birthDate ||
    !usuario.personalData.nationality ||
    !Array.isArray(usuario.academicData) ||
    usuario.academicData.length === 0 ||
    !Array.isArray(usuario.languages) ||
    usuario.languages.length === 0
  ) {
    return false;
  }

  const academicoInvalido = usuario.academicData.some((item) => !item.degree);
  return !academicoInvalido;
}

// Invita a completar el perfil. Si la persona lo cierra, no vuelve a aparecer por una semana.
const SEMANA = 7 * 24 * 60 * 60 * 1000;

function cerradoHacePoco() {
  try {
    return Date.now() - Number(localStorage.getItem("cartelPerfil") || 0) < SEMANA;
  } catch {
    return false;
  }
}

function mostrarCartelPerfil() {
  const cartel = document.createElement("dialog");
  cartel.className = "cartel-perfil";
  cartel.setAttribute("aria-labelledby", "cartel-perfil-titulo");
  cartel.innerHTML = `
    <button type="button" class="cartel-cerrar" data-cerrar aria-label="Cerrar"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    <h2 id="cartel-perfil-titulo">¿Qué becas podés pedir?</h2>
    <p>Subí tu CV y te decimos la verdad: en cuáles cumplís y en cuáles no. Son dos minutos.</p>
    <div class="cartel-ejemplo" aria-hidden="true">
      <div><span>Maestría en Alemania</span><b class="si"><i class="fa-solid fa-check"></i>Cumplís los requisitos</b></div>
      <div><span>Doctorado en Japón</span><b class="no"><i class="fa-solid fa-xmark"></i>No cumplís los requisitos</b></div>
    </div>
    <a href="/completar.html" class="servicio-boton" autofocus>Completar mi perfil</a>
    <button type="button" class="cartel-despues" data-cerrar>Ahora no</button>`;
  cartel.addEventListener("click", (e) => {
    if (e.target === cartel || e.target.closest("[data-cerrar]")) cartel.close();
  });
  cartel.addEventListener("close", () => {
    try {
      localStorage.setItem("cartelPerfil", Date.now());
    } catch {}
    cartel.remove();
  });
  document.body.appendChild(cartel);
  cartel.showModal();
}

document.addEventListener("DOMContentLoaded", () => {
  const usuario = estaLogueado();
  if (usuario && !informacionCompleta(usuario) && !cerradoHacePoco()) mostrarCartelPerfil();
});
