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

  const conPerfil = `Y si querés que tu postulación se destaque, trabajamos con vos el CV, la carta y la entrevista, paso a paso.`;
  const nivel = ["", "", "", "Tiene competencia alta", "Tiene competencia muy alta"][beca.dificultad - 1];

  const [icono, titulo, texto] = {
    si: [
      "fa-check",
      "Cumplís los requisitos. Ahora hay que destacarse.",
      `${nivel ? `${nivel}, y cumplir es solo el punto de partida: la diferencia` : "Cumplir es el punto de partida. La diferencia"} la hacen el CV, la carta y la entrevista. Ahí es donde te acompañamos: sabemos qué buscan las convocatorias y preparamos la tuya con vos, paso a paso.`,
    ],
    no: [
      "fa-xmark",
      "Hoy no cumplís los requisitos, pero hay más opciones",
      `No coincide por ${lista}. Hay cientos de becas abiertas y buscamos con vos las que sí van con tu perfil, para que pongas el esfuerzo donde de verdad tenés chances.`,
    ],
    falta: [
      "fa-user-pen",
      "¿Cumplís los requisitos?",
      `<a href="/profile.html">Completá tu perfil</a> y te lo decimos. ${conPerfil}`,
    ],
    sinCuenta: [
      "fa-user-pen",
      "¿Cumplís los requisitos?",
      `<a href="/register.html">Creá tu cuenta gratis</a> o <a href="/login.html">iniciá sesión</a> y te lo decimos. ${conPerfil}`,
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
