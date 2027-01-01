// Favoritos: las becas que guarda cada persona. Si además pide el recordatorio, le escribimos antes del cierre.
const postulaciones = (function () {
  const PENDIENTE = "quieroPresentarme"; // la eligió sin haber iniciado sesión
  const DIA = 864e5;
  const token = () => localStorage.getItem("token") || sessionStorage.getItem("token");

  async function pedir(metodo, id = "") {
    const r = await fetch(`${CONFIG.API_URL_POSTULACIONES}${id && `/${id}`}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${token()}` },
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`Error ${r.status}`), { estado: r.status, codigo: datos.codigo });
    return datos;
  }

  const anotar = (id, avisar) => pedir("POST", `${id}?avisar=${avisar ? "si" : "no"}`);

  const recordar = (beca, avisar) => {
    try {
      localStorage.setItem(PENDIENTE, JSON.stringify({ avisar, id: beca._id, url: beca.slug ? `/${beca.slug}` : `/templateBeca.html?id=${beca._id}`, cuando: Date.now() }));
    } catch {} // sin almacenamiento, la vuelve a tocar después de entrar
  };
  function pendiente() {
    try {
      const p = JSON.parse(localStorage.getItem(PENDIENTE) || "null");
      return p && Date.now() - p.cuando < 3 * DIA ? p : null;
    } catch {
      return null;
    }
  }
  // Al entrar a su cuenta se anota lo que había elegido
  let cumpliendo; // el perfil lo pide dos veces a la vez
  const cumplirPendiente = () => (cumpliendo = cumpliendo || cumplir());
  async function cumplir() {
    const p = pendiente();
    if (!p || !token()) return;
    try {
      await anotar(p.id, p.avisar !== false);
    } catch (error) {
      if (!error.codigo) return; // sin conexión o sesión vencida: queda para la próxima
    }
    localStorage.removeItem(PENDIENTE);
  }

  const dias = (cierre) => Math.round((Date.parse(cierre) - Date.parse(hoyArgentina())) / DIA);
  // Los recordatorios salen 30, 14 y 3 días antes: con menos que eso, o sin fecha, no llega ninguno
  const avisamos = (beca) => !!beca.fechaFinAplicacion && dias(beca.fechaFinAplicacion.slice(0, 10)) > 3;
  const enPalabras = (n) => (n === 0 ? "Cierra hoy" : n === 1 ? "Cierra mañana" : `Faltan ${n} días`);

  return { conSesion: () => !!token(), traer: () => pedir("GET"), anotar, quitar: (id) => pedir("DELETE", id), recordar, pendiente, cumplirPendiente, dias, avisamos, enPalabras };
})();
