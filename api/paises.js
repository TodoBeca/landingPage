// Los informes de países, desde la red de Vercel, igual que api/becas.js: la copia
// se entrega al instante y se renueva por detrás, sin esperar a que Render despierte.
const ORIGEN = "https://backend-8vsm.onrender.com/pais/getPaises";

module.exports = async (req, res) => {
  try {
    const respuesta = await fetch(ORIGEN, { signal: AbortSignal.timeout(55000) });
    if (!respuesta.ok) throw new Error(`Servidor: ${respuesta.status}`);
    const texto = await respuesta.text();
    const lista = JSON.parse(texto);
    if (!Array.isArray(lista) || !lista.length) throw new Error("Lista vacía");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader("Vercel-CDN-Cache-Control", "max-age=3600, stale-while-revalidate=604800, stale-if-error=604800");
    res.status(200).send(texto);
  } catch (error) {
    console.error("Lista de países:", error);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ msg: "No se pudo obtener la lista" });
  }
};
