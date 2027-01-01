// Cuenta visitas, sin cookies y sin saber quién es la persona: al servidor solo le llega
// "una visita desde Google" o "alguien abrió esta beca".
const medicion = (function () {
  const DESTINO = "https://backend-8vsm.onrender.com/medicion";
  let activa = !navigator.webdriver;
  try {
    // todobeca.com/?nocontar=1 deja de contar las visitas de este navegador (para el equipo)
    const pide = new URLSearchParams(location.search).get("nocontar");
    if (pide === "1") localStorage.setItem("noContar", "1");
    if (pide === "0") localStorage.removeItem("noContar");
    if (localStorage.getItem("noContar")) activa = false;
  } catch {}

  function mandar(evento, detalle) {
    if (!activa || !navigator.sendBeacon) return;
    navigator.sendBeacon(DESTINO, JSON.stringify({ evento, detalle }));
  }

  function origen() {
    const marca = new URLSearchParams(location.search).get("utm_source");
    const texto = (marca || document.referrer).toLowerCase();
    if (!texto) return "directo";
    if (/chatgpt|openai|perplexity|gemini\.google|claude\.ai|copilot/.test(texto)) return "ia";
    if (/^correo$|mail/.test(texto)) return "correo";
    for (const nombre of ["google", "instagram", "linkedin", "facebook", "whatsapp"]) if (texto.includes(nombre)) return nombre;
    if (/lnkd\.in/.test(texto)) return "linkedin";
    if (/wa\.me/.test(texto)) return "whatsapp";
    return !marca && texto.includes(location.host) ? "directo" : "otro";
  }

  // Una visita por día y por navegador
  try {
    const hoy = new Date().toDateString();
    if (localStorage.getItem("ultimaVisita") !== hoy) {
      mandar("visita", origen());
      localStorage.setItem("ultimaVisita", hoy);
    }
  } catch {}

  const PAGINAS = { "/": "inicio", "/index.html": "inicio", "/quienes-somos": "quienes-somos", "/Informes.html": "informes", "/FAQ.html": "faq", "/asesoramiento.html": "asesoramiento", "/register.html": "registro" };
  if (PAGINAS[location.pathname]) mandar("pagina", PAGINAS[location.pathname]);

  // Qué país, carrera o cobertura se buscó en el filtro: cada uno se cuenta una vez por página abierta
  const buscadas = new Set();

  return {
    busqueda(tipo, valor) {
      if (!["pais", "area", "cobertura"].includes(tipo) || buscadas.has(tipo + valor)) return;
      buscadas.add(tipo + valor);
      mandar({ pais: "busca_pais", area: "busca_carrera", cobertura: "busca_cobertura" }[tipo], valor);
    },
    beca(id) {
      mandar("pagina", "beca");
      mandar("beca", id);
    },
  };
})();
