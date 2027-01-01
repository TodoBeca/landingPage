// La imagen que se ve al compartir una beca: nombre, destino con su bandera, tipo y cierre.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { ImageResponse } from "@vercel/og";

const require = createRequire(import.meta.url);
const { becaDe, destino, cierre } = require("./_becas.js");
const { BANDERAS } = require("../js/banderas.js");
const { trazoPais } = require("../js/silueta.js");

const leer = (...p) => fs.readFileSync(path.join(process.cwd(), ...p));
const fonts = [500, 800].map((weight) => ({ name: "Inter", weight, style: "normal", data: leer("fonts", "og", `inter-latin-${weight}-normal.woff`) }));
const formas = new Map(JSON.parse(leer("data", "paises.json")).features.map((f) => [f.properties.n, f.geometry]));
const svg = (texto) => `data:image/svg+xml;base64,${Buffer.from(texto).toString("base64")}`;
const caja = (style, ...children) => ({ type: "div", props: { style: { display: "flex", ...style }, children: children.filter(Boolean) } });
const foto = (src, width, height, style) => ({ type: "img", props: { src, width, height, style } });

function dibujo(beca) {
  const lugar = destino(beca);
  const trazo = trazoPais(formas.get(lugar));
  const nombre = beca.nombreBeca.length > 130 ? `${beca.nombreBeca.slice(0, 127).trim()}…` : beca.nombreBeca;
  const n = nombre.length;
  const bandera = BANDERAS[lugar] && svg(leer("images", "banderas", `${BANDERAS[lugar]}.svg`).toString());
  const k = trazo && Math.min(440 / trazo.ancho, 470 / trazo.alto);
  return caja(
    { position: "relative", boxSizing: "border-box", width: 1200, height: 630, padding: "64px 72px", flexDirection: "column", justifyContent: "space-between", background: "#050f45", color: "#fff", fontFamily: "Inter", fontWeight: 500 },
    trazo && foto(svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${trazo.ancho} ${trazo.alto}"><path fill="#1f4a7d" d="${trazo.d}"/></svg>`), trazo.ancho * k, trazo.alto * k, { position: "absolute", top: 80 + (470 - trazo.alto * k) / 2, right: 50 }),
    caja({ position: "relative", alignItems: "center", fontSize: 34, color: "#68d5c0", fontWeight: 800 }, bandera && foto(bandera, 60, 40, { marginRight: 20, borderRadius: 4 }), caja({}, [beca.tipoBeca, lugar].filter(Boolean).join(" · "))),
    caja({ position: "relative", maxWidth: 900, fontSize: n > 95 ? 50 : n > 60 ? 60 : 72, fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.03em" }, nombre),
    caja({ position: "relative", justifyContent: "space-between", alignItems: "center", fontSize: 32 }, caja({}, cierre(beca) || "Convocatoria abierta"), caja({ fontWeight: 800 }, "TodoBeca®"))
  );
}

export default async function handler(req, res) {
  try {
    const beca = await becaDe(req.query.beca);
    if (!beca) return res.redirect(302, "/images/banner-og.jpg");
    const imagen = new ImageResponse(dibujo(beca), { width: 1200, height: 630, fonts });
    const png = Buffer.from(await imagen.arrayBuffer());
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Vercel-CDN-Cache-Control", "max-age=604800");
    res.status(200).send(png);
  } catch (error) {
    console.error("Imagen:", error.message);
    res.setHeader("Cache-Control", "no-store");
    res.redirect(302, "/images/banner-og.jpg");
  }
}
