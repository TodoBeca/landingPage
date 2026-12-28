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

  const conPerfil = `Y si vas en serio, buscamos con vos ese plus que no tiene el resto.`;
  const nivel = ["", "", "", "Tiene competencia alta", "Tiene competencia muy alta"][beca.dificultad - 1];

  const [icono, titulo, texto] = {
    si: [
      "fa-check",
      "Cumplís los requisitos. Ahora, a destacarse.",
      `${nivel ? `${nivel}. ` : ""}Buscamos con vos ese plus que te hace distinto y revisamos todo antes de que la mandes.`,
    ],
    no: [
      "fa-xmark",
      "Esta hoy no es para vos, pero hay otras",
      `No coincide por ${lista}. Hay cientos de becas abiertas y te ayudamos a encontrar dónde sí tenés chances.`,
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
  return estado;
}
