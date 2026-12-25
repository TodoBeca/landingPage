// Recuadro de la página de una beca: dice si la persona cumple los requisitos
// (según su perfil) y ofrece el asesoramiento.
function mostrarAyudaBeca(beca) {
  const usuario =
    JSON.parse(localStorage.getItem("usuario")) ||
    JSON.parse(sessionStorage.getItem("usuario"));
  const { estado, motivos } = usuario
    ? evaluarRequisitos(usuario, beca)
    : { estado: "sinCuenta", motivos: [] };

  const CASOS = {
    si: {
      icono: "fa-check",
      titulo: "Cumplís los requisitos",
      detalle: "Tu perfil coincide con la edad, la nacionalidad, el título y los idiomas que pide.",
      oferta: "Estás a un paso de postularte",
      texto: "Te ayudamos a armar el CV y la carta, y a preparar la entrevista para esta beca.",
    },
    no: {
      icono: "fa-xmark",
      titulo: "Hoy no cumplís todos los requisitos",
      detalle: "",
      oferta: "¿Te interesa igual? Hablemos",
      texto: "Vemos tu caso y buscamos con vos otras becas que vayan mejor con tu perfil.",
    },
    falta: {
      icono: "fa-user-pen",
      titulo: "Completá tu perfil y te decimos si cumplís",
      detalle: `Faltan datos personales, de estudios o de idiomas. <a href="/profile.html">Completar mi perfil</a>`,
      oferta: "¿Te interesa esta beca?",
      texto: "Te ayudamos con la postulación: CV, carta de motivación y entrevista.",
    },
    sinCuenta: {
      icono: "fa-circle-question",
      titulo: "¿Cumplís los requisitos?",
      detalle: `<a href="/register.html">Creá tu cuenta gratis</a> o <a href="/login.html">iniciá sesión</a> y te lo decimos.`,
      oferta: "¿Te interesa esta beca?",
      texto: "Te ayudamos con la postulación: CV, carta de motivación y entrevista.",
    },
  };
  const caso = CASOS[estado];

  const cuadro = document.getElementById("ayuda-estado");
  cuadro.className = `ayuda-estado ayuda-${estado}`;
  cuadro.innerHTML = `<i class="fa-solid ${caso.icono}" aria-hidden="true"></i><div><strong>${caso.titulo}</strong><p>${caso.detalle}</p></div>`;
  if (motivos.length) {
    const lista = document.createElement("ul");
    motivos.forEach((motivo) => {
      const item = document.createElement("li");
      item.textContent = motivo;
      lista.appendChild(item);
    });
    cuadro.querySelector("p").replaceWith(lista);
  }
  document.getElementById("ayuda-titulo").textContent = caso.oferta;
  document.getElementById("ayuda-texto").textContent = caso.texto;
  document.getElementById("ayuda-beca").hidden = false;
}
