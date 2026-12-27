// Entrega la lista de becas desde la red de Vercel, que está siempre despierta.
// Guarda una copia 5 minutos. Pasado ese tiempo sigue entregando la copia al
// instante (hasta 7 días) mientras pide una nueva por detrás. Así nadie espera
// a que el servidor de Render se despierte.
const ORIGEN = "https://backend-8vsm.onrender.com/beca/getBecas";

module.exports = async (req, res) => {
  try {
    const respuesta = await fetch(ORIGEN, {
      signal: AbortSignal.timeout(55000),
    });
    if (!respuesta.ok) throw new Error(`Servidor: ${respuesta.status}`);

    const texto = await respuesta.text();
    const lista = JSON.parse(texto);
    if (!Array.isArray(lista) || !lista.length) throw new Error("Lista vacía");

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader(
      "Vercel-CDN-Cache-Control",
      "max-age=300, stale-while-revalidate=604800, stale-if-error=604800"
    );
    res.status(200).send(texto);
  } catch (error) {
    console.error("Lista de becas:", error);
    // Un error nunca se guarda; la página prueba directo con el servidor
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ msg: "No se pudo obtener la lista" });
  }
};
