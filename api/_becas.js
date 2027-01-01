// Lo que comparten compartir.js e imagen.mjs: la beca de una dirección, sacada de la copia
// rápida de la lista (api/becas.js), sin esperar a que el servidor se despierte.
const LISTA = "https://todobeca.com/api/becas";
const MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");

async function becaDe(slug) {
  if (!/^[a-z0-9-]{2,200}$/.test(slug || "")) return null;
  const r = await fetch(LISTA, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`Lista: ${r.status}`);
  return (await r.json()).find((b) => b.slug === slug) || null;
}

// Igual que esTodaEuropa, en js/comun.js
function destino(beca) {
  const paises = [...new Set([].concat(beca.paisDestino || []).filter(Boolean))];
  if (paises.length > 30 && [].concat(beca.regionDestino).includes("Europa")) return "Europa";
  return paises.length === 1 ? paises[0] : paises.length ? `${paises.length} países` : "";
}
function cierre(beca) {
  const [a, m, d] = (beca.fechaFinAplicacion || "").slice(0, 10).split("-").map(Number);
  return a ? `Cierra el ${d} de ${MESES[m - 1]} de ${a}` : "";
}
module.exports = { becaDe, destino, cierre };
