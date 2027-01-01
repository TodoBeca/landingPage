// La página de una beca (todobeca.com/nombre-de-la-beca). Es templateBeca.html con el título, la
// descripción y la imagen de esa beca, que es lo que leen WhatsApp, LinkedIn y Google.
// Si algo falla, sale la página de siempre: la beca se carga igual en el navegador.
const fs = require("fs");
const path = require("path");
const { becaDe, destino, cierre } = require("./_becas");

const PAGINA = fs.readFileSync(path.join(process.cwd(), "templateBeca.html"), "utf8");
const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function datos(beca) {
  const url = `https://todobeca.com/${beca.slug}`;
  const titulo = escapar(beca.nombreBeca);
  const lugar = destino(beca);
  const que = [beca.tipoBeca || "Beca", lugar && `en ${lugar}`].filter(Boolean).join(" ");
  const descripcion = escapar([`${que}.`, cierre(beca) && `${cierre(beca)}.`, "Mirá qué cubre y si cumplís los requisitos."].filter(Boolean).join(" "));
  const imagen = `https://todobeca.com/api/imagen?beca=${beca.slug}&amp;v=${(beca.fechaFinAplicacion || "").slice(0, 10)}`;
  return `<title>${titulo} | TodoBeca®</title>
    <meta name="description" content="${descripcion}" />
    <meta name="beca-id" content="${escapar(beca._id)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="TodoBeca®" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${titulo}" />
    <meta property="og:description" content="${descripcion}" />
    <meta property="og:image" content="${imagen}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />`;
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  try {
    const beca = await becaDe(req.query.slug);
    if (beca) {
      res.setHeader("Vercel-CDN-Cache-Control", "max-age=3600, stale-while-revalidate=86400");
      return res.status(200).send(PAGINA.replace(/<!--datos-beca-->[\s\S]*?<!--\/datos-beca-->/, () => datos(beca)));
    }
    res.setHeader("Vercel-CDN-Cache-Control", "max-age=60");
  } catch (error) {
    console.error("Compartir:", error.message);
    res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  }
  res.status(200).send(PAGINA);
};
