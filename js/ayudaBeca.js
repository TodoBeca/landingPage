// Franja de la página de una beca: dice si la persona cumple los requisitos
// (según su perfil) y ofrece el asesoramiento.
function mostrarAyudaBeca(beca) {
  const usuario =
    JSON.parse(localStorage.getItem("usuario")) ||
    JSON.parse(sessionStorage.getItem("usuario"));
  const { estado, motivos } = usuario
    ? evaluarRequisitos(usuario, beca)
    : { estado: "sinCuenta", motivos: [] };
  const lista = new Intl.ListFormat("es").format(motivos);

  const [icono, titulo, texto] = {
    si: [
      "fa-check",
      "Cumplís los requisitos",
      "Te ayudamos a postularte. La primera reunión es gratis.",
    ],
    no: [
      "fa-xmark",
      "Hoy no cumplís los requisitos",
      `Por ${lista}. Te ayudamos a buscar otra.`,
    ],
    falta: [
      "fa-user-pen",
      "¿Cumplís los requisitos?",
      `<a href="/profile.html">Completá tu perfil</a> y te lo decimos.`,
    ],
    sinCuenta: [
      "fa-user-pen",
      "¿Cumplís los requisitos?",
      `<a href="/register.html">Creá tu cuenta gratis</a> o <a href="/login.html">iniciá sesión</a> y te lo decimos.`,
    ],
  }[estado];

  const franja = document.getElementById("ayuda-beca");
  franja.className = `ayuda-beca ayuda-${estado}`;
  document.getElementById("ayuda-icono").className = `fa-solid ${icono}`;
  document.getElementById("ayuda-titulo").textContent = titulo;
  const parrafo = document.getElementById("ayuda-texto");
  if (estado === "no") parrafo.textContent = texto;
  else parrafo.innerHTML = texto;
  franja.hidden = false;
}
