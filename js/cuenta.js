// Compartido por crear cuenta, iniciar sesión y confirmar el correo

// Guarda la sesión. Con "recordar" sigue abierta al cerrar el navegador.
function guardarSesion(token, datos, recordar) {
  const { password, resetToken, resetTokenExpiration, verificationToken, ...usuario } = datos;
  usuario.perfilIncompleto =
    !usuario.personalData?.birthDate ||
    !usuario.personalData?.nationality ||
    !usuario.academicData?.length ||
    !usuario.languages?.length;
  localStorage.removeItem("usuario");
  localStorage.removeItem("token");
  const almacen = recordar ? localStorage : sessionStorage;
  almacen.setItem("token", token);
  almacen.setItem("usuario", JSON.stringify(usuario));
  return usuario;
}

// Muestra (o borra) el mensaje debajo de un campo
function ponerError(campo, texto = "") {
  const lugar = document.getElementById(`error-${campo}`);
  lugar.textContent = texto;
  lugar.closest(".dato")?.classList.toggle("mal", !!texto);
  document.getElementById(campo)?.setAttribute("aria-invalid", String(!!texto));
  return !texto;
}

const emailValido = (email) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);

async function enviarDatos(url, datos) {
  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  return { ok: respuesta.ok, estado: respuesta.status, datos: await respuesta.json().catch(() => ({})) };
}

// Si el servidor tarda (puede estar arrancando), avisa que sigue en eso
async function conBoton(boton, texto, tarea) {
  const antes = boton.textContent;
  boton.disabled = true;
  boton.textContent = texto;
  const reloj = setTimeout(() => (boton.textContent = "Un momento más…"), 6000);
  try {
    return await tarea();
  } finally {
    clearTimeout(reloj);
    boton.disabled = false;
    boton.textContent = antes;
  }
}

document.querySelectorAll(".ver-clave").forEach((boton) =>
  boton.addEventListener("click", () => {
    const input = boton.parentElement.querySelector("input");
    const ver = input.type === "password";
    input.type = ver ? "text" : "password";
    boton.querySelector("i").className = `fa-regular fa-eye${ver ? "-slash" : ""}`;
    boton.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
  })
);
