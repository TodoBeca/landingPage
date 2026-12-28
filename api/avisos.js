// Una vez por día (ver "crons" en vercel.json) le pide al servidor que mande los avisos
// de becas nuevas. El servidor trabaja una sola vez por día, aunque lo llamen de más.
const ORIGEN = "https://backend-8vsm.onrender.com/avisos/enviar";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  // El primer pedido puede encontrar al servidor dormido
  for (let intento = 1; intento <= 2; intento++) {
    try {
      const r = await fetch(ORIGEN, { method: "POST", signal: AbortSignal.timeout(28000) });
      if (r.ok) return res.status(200).json(await r.json());
    } catch (error) {
      console.error("Avisos, intento", intento, error.name);
    }
  }
  res.status(502).json({ estado: "sin_respuesta" });
};
