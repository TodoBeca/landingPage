// El contorno de un país, con las formas de data/paises.json. Lo usan los informes
// y la imagen que se ve al compartir una beca (api/imagen.mjs).
const caja = (anillo) => {
  const x = anillo.map((c) => c[0]), y = anillo.map((c) => c[1]);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};
function trazoPais(geometria) {
  if (!geometria) return null;
  const partes = (geometria.type === "Polygon" ? [geometria.coordinates] : geometria.coordinates)
    .map((p) => ({ anillo: p[0], b: caja(p[0]) }))
    .map((p) => ({ ...p, area: (p.b[2] - p.b[0]) * (p.b[3] - p.b[1]) }))
    .sort((a, b) => b.area - a.area);
  if (partes[0].anillo.length < 10) return null; // países muy chicos: el dibujo es un triángulo
  // Se suman las partes cercanas a la principal. Los territorios lejanos (Guayana Francesa,
  // Hawái, Canarias) achicarían todo lo demás.
  const cerca = [partes[0]];
  let t = partes[0].b;
  let resto = partes.slice(1);
  const esEEUU = t[0] < -120 && t[0] > -128 && t[2] > -70; // sin Alaska
  for (let sumo = true; sumo; ) {
    sumo = false;
    const lado = Math.max(t[2] - t[0], t[3] - t[1]);
    resto = resto.filter((p) => {
      const { b } = p;
      const hueco = Math.max(b[0] - t[2], t[0] - b[2], b[1] - t[3], t[1] - b[3], 0);
      if (hueco > lado * (p.area > partes[0].area * 0.08 ? 0.5 : 0.1) || (esEEUU && b[2] < -128)) return true;
      cerca.push(p);
      t = [Math.min(t[0], b[0]), Math.min(t[1], b[1]), Math.max(t[2], b[2]), Math.max(t[3], b[3])];
      sumo = true;
      return false;
    });
  }
  const k = Math.cos((((t[1] + t[3]) / 2) * Math.PI) / 180);
  const ancho = (t[2] - t[0]) * k, alto = t[3] - t[1];
  const e = 100 / Math.max(ancho, alto);
  const d = cerca
    .map(({ anillo }) => `M${anillo.map(([x, y]) => `${((x - t[0]) * k * e).toFixed(1)} ${((t[3] - y) * e).toFixed(1)}`).join("L")}Z`)
    .join("");
  return { d, ancho: ancho * e, alto: alto * e };
}
if (typeof module !== "undefined") module.exports = { trazoPais };
