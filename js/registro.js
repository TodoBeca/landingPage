// Crear cuenta, y después "Revisá tu correo"
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $("form-registro");
  const valor = (id) => $(id).value.trim();

  const REGLAS = {
    firstName: () => (valor("firstName").length < 2 ? "Escribí tu nombre." : ""),
    lastName: () => (valor("lastName").length < 2 ? "Escribí tu apellido." : ""),
    email: () => (emailValido(valor("email")) ? "" : "Revisá el correo: parece incompleto."),
    password: () => ($("password").value.length < 8 ? "Tiene que tener al menos 8 caracteres." : ""),
    terms: () => ($("terms").checked ? "" : "Para crear la cuenta tenés que aceptar los términos."),
  };

  // Mientras escribe, solo se corrige lo que ya estaba marcado
  Object.keys(REGLAS).forEach((campo) =>
    $(campo).addEventListener("input", () => {
      if ($(`error-${campo}`).textContent) ponerError(campo, REGLAS[campo]());
    })
  );

  function mostrarRevisar(email, enviado = true) {
    sessionStorage.setItem("emailPendiente", email);
    $("revisar-texto").replaceChildren(
      enviado ? "Te mandamos un enlace a " : "Tu cuenta está creada, pero no pudimos mandar el correo a ",
      Object.assign(document.createElement("strong"), { textContent: email }),
      enviado ? ". Abrilo para activar tu cuenta y empezar." : ". Probá de nuevo con el botón."
    );
    $("registro").hidden = true;
    $("revisar").hidden = false;
    window.scrollTo(0, 0);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    ponerError("general");
    const mal = Object.keys(REGLAS).filter((campo) => !ponerError(campo, REGLAS[campo]()));
    if (mal.length) return $(mal[0]).focus();

    const firstName = valor("firstName");
    const lastName = valor("lastName");
    const email = valor("email");
    await conBoton(form.querySelector("[type=submit]"), "Creando tu cuenta…", async () => {
      try {
        const r = await enviarDatos(CONFIG.API_URL_POST_USUARIO, {
          firstName,
          lastName,
          email,
          password: $("password").value,
          personalData: { firstName, lastName },
        });
        if (r.ok) return mostrarRevisar(email, r.datos.mailEnviado !== false);
        if (r.datos.codigo === "sin_confirmar") {
          mostrarRevisar(email);
          $("revisar-estado").textContent = "Ya habías creado esta cuenta: solo falta confirmar el correo.";
          return;
        }
        if (/ya se encuentra registrado/.test(r.datos.msg)) {
          ponerError("email", "Ya hay una cuenta con este correo. Iniciá sesión o recuperá tu contraseña.");
          return $("email").focus();
        }
        ponerError("general", r.datos.msg || "No pudimos crear la cuenta. Probá de nuevo.");
      } catch {
        ponerError("general", "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.");
      }
    });
  });

  $("reenviar").addEventListener("click", () => {
    const estado = $("revisar-estado");
    const boton = $("reenviar");
    estado.textContent = "";
    conBoton(boton, "Enviando…", async () => {
      try {
        const r = await enviarDatos(CONFIG.API_URL_RESEND_VERIFICATION, {
          email: sessionStorage.getItem("emailPendiente"),
        });
        estado.textContent = r.ok
          ? "Listo, te lo mandamos de nuevo. Usá el enlace del último correo."
          : /ya está verificado/.test(r.datos.msg)
          ? "Tu correo ya está confirmado: podés iniciar sesión."
          : "No pudimos enviarlo. Probá de nuevo en unos minutos.";
      } catch {
        estado.textContent = "No pudimos conectarnos. Probá de nuevo.";
      }
    });
  });

  // Llega desde "Iniciar sesión" con la cuenta sin confirmar
  const pendiente = sessionStorage.getItem("emailPendiente");
  if (new URLSearchParams(location.search).has("revisar") && pendiente) {
    mostrarRevisar(pendiente);
    $("revisar-texto").append(" Si no lo encontrás, pedí otro.");
  }
})();
