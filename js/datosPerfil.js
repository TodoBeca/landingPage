// Compartido por el perfil y el recorrido para completarlo: sesión, guardado y avisos
const PAISES_PERFIL =
  "Albania|Alemania|Andorra|Antigua y Barbuda|Argentina|Armenia|Austria|Azerbaiyán|Bahamas|Barbados|Bélgica|Belice|Bielorrusia|Bolivia|Bosnia y Herzegovina|Brasil|Bulgaria|Canadá|Chile|Chipre|Ciudad del Vaticano|Colombia|Costa Rica|Croacia|Cuba|Dinamarca|Dominica|Ecuador|El Salvador|Eslovaquia|Eslovenia|España|Estados Unidos|Estonia|Finlandia|Francia|Georgia|Granada|Grecia|Guatemala|Guinea Ecuatorial|Haití|Honduras|Hungría|Irlanda|Islandia|Italia|Jamaica|Kazajistán|Kosovo|Letonia|Liechtenstein|Lituania|Luxemburgo|Macedonia del Norte|Malta|México|Moldavia|Mónaco|Montenegro|Nicaragua|Noruega|Países Bajos|Panamá|Paraguay|Perú|Polonia|Portugal|Reino Unido|República Checa|República Dominicana|Rumania|Rusia|San Cristóbal y Nieves|San Marino|San Vicente y las Granadinas|Santa Lucía|Santo Tomé y Príncipe|Serbia|Suecia|Suiza|Trinidad y Tobago|Turquía|Ucrania|Uruguay|Venezuela".split("|");
const MESES_PERFIL = "Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre".split("|");

const normalizar = (t) =>
  (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const paisDeLista = (t) => PAISES_PERFIL.find((p) => normalizar(p) === normalizar(t));
const numero = (v) => {
  const n = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
};

const sesionPerfil = (function () {
  const almacen = localStorage.getItem("usuario") ? localStorage : sessionStorage;
  const token = () => localStorage.getItem("token") || sessionStorage.getItem("token");
  let usuario = JSON.parse(almacen.getItem("usuario") || "null");

  function avisar(texto, mal) {
    const aviso = document.getElementById("perfil-aviso");
    aviso.textContent = texto;
    aviso.classList.toggle("mal", !!mal);
    aviso.hidden = false;
    clearTimeout(avisar.reloj);
    avisar.reloj = setTimeout(() => (aviso.hidden = true), mal ? 6000 : 2600);
  }

  function irAIngresar() {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem("usuario");
      s.removeItem("token");
    });
    window.location.href = "/login.html";
  }

  async function pedir(url, opciones) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
    });
    if (respuesta.status === 401) {
      avisar("Tu sesión venció. Volvé a iniciar sesión.", true);
      setTimeout(irAIngresar, 1800);
      throw new Error("sesion");
    }
    if (!respuesta.ok) {
      const error = new Error(`Error ${respuesta.status}`);
      error.codigo = (await respuesta.json().catch(() => ({}))).codigo;
      throw error;
    }
    return respuesta.json();
  }

  function recordar(datos) {
    const { password, resetToken, resetTokenExpiration, verificationToken, ...resto } = datos;
    usuario = { ...usuario, ...resto };
    usuario.perfilIncompleto =
      !usuario.personalData?.birthDate ||
      !usuario.personalData?.nationality ||
      !usuario.academicData?.length ||
      !usuario.languages?.length;
    almacen.setItem("usuario", JSON.stringify(usuario));
  }

  // Trae lo último del servidor. Devuelve false si la sesión venció.
  async function traer() {
    try {
      recordar(
        await pedir(`${CONFIG.API_URL_GET_USER}?userEmail=${encodeURIComponent(usuario.email)}&t=${Date.now()}`)
      );
    } catch (error) {
      if (error.message === "sesion") return false;
      avisar("No pudimos traer tus últimos datos. Puede que veas información vieja.", true);
    }
    return true;
  }

  async function guardar(cambios, callado) {
    try {
      recordar(
        await pedir(`${CONFIG.API_URL_UPDATE_USER}/${usuario._id}`, {
          method: "PUT",
          body: JSON.stringify({ ...cambios, userEmail: usuario.email }),
        })
      );
      if (!callado) avisar("Guardado");
      return true;
    } catch (error) {
      if (error.message !== "sesion") avisar("No pudimos guardar los cambios. Probá de nuevo.", true);
      return false;
    }
  }

  return {
    get usuario() {
      return usuario;
    },
    abierta: () => !!usuario && !!token(),
    avisar,
    irAIngresar,
    pedir,
    traer,
    guardar,
  };
})();
