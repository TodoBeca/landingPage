// Saca el texto de un PDF o un Word en la propia computadora: el archivo no se sube a ningún lado
const TIPOS_CV = /\.(pdf|docx)$/i;

function cargarScript(src) {
  return new Promise((listo, mal) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = listo;
    s.onerror = () => mal(new Error("libreria"));
    document.head.append(s);
  });
}

async function textoDePdf(datos) {
  if (!window.pdfjsLib) await cargarScript("/js/lib/pdf.min.js");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/js/lib/pdf.worker.min.js";
  const pdf = await pdfjsLib.getDocument({ data: datos, isEvalSupported: false }).promise;
  let texto = "";
  for (let n = 1; n <= Math.min(pdf.numPages, 60); n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    let antes = null;
    for (const i of items) {
      // Un PDF puede partir una palabra o un número en pedazos: solo se separa si en la hoja hay un hueco
      const alto = Math.abs(i.transform[3]) || i.height || 10;
      if (antes && antes.str && i.str) {
        const otroRenglon = Math.abs(i.transform[5] - antes.transform[5]) > alto * 0.5;
        const hueco = i.transform[4] - (antes.transform[4] + antes.width);
        if (otroRenglon) texto += "\n";
        else if (hueco > alto * 0.15 || hueco < -alto) texto += " ";
      }
      texto += i.str + (i.hasEOL ? "\n" : "");
      antes = i.hasEOL ? null : i.str ? i : antes;
    }
    texto += "\n";
  }
  return texto;
}

async function textoDeWord(datos) {
  if (!window.mammoth) await cargarScript("/js/lib/mammoth.min.js");
  return (await mammoth.extractRawText({ arrayBuffer: datos })).value;
}

// Errores: "tipo", "grande", "clave", "sin_texto" o "archivo"
async function leerArchivo(archivo) {
  if (!TIPOS_CV.test(archivo.name)) throw new Error("tipo");
  if (archivo.size > 10 * 1024 * 1024) throw new Error("grande");
  let texto;
  try {
    const datos = await archivo.arrayBuffer();
    texto = /\.pdf$/i.test(archivo.name) ? await textoDePdf(datos) : await textoDeWord(datos);
  } catch (error) {
    throw new Error(error.name === "PasswordException" ? "clave" : "archivo");
  }
  texto = texto.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  if (texto.length < 80) throw new Error("sin_texto");
  // Si es larguísimo se recorta el medio: al principio van los estudios y al final los idiomas
  return texto.length > 90000 ? `${texto.slice(0, 60000)}\n[...]\n${texto.slice(-29000)}` : texto;
}
