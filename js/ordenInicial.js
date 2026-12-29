// En qué orden aparecen las becas al entrar, antes de que la persona elija otro.
// Primero las exclusivas (campo "destacada", se marca en el panel); después, de más a menos competencia, que son las más convocantes.
const NIVEL_CONVOCA = { Maestría: 3, Grado: 2, Posgrado: 2, Doctorado: 1 };
const CONOCIDAS = /fulbright|chevening|daad|erasmus mundus|eiffel|gates|rhodes|schwarzman|knight-hennessy|clarendon|commonwealth|carolina|global korea|\bmext\b|stipendium|harvard|oxford|cambridge|stanford|\byale\b|\bmit\b/i;

// Dentro del mismo nivel de competencia, adelante las que le sirven a más gente
function convoca(beca) {
  const { matricula, estipendio } = beca.cobertura || {};
  const cierre = (beca.fechaFinAplicacion || "").slice(0, 10);
  const dias = cierre ? (Date.parse(cierre) - Date.parse(hoyArgentina())) / 864e5 : 60;
  return (
    (NIVEL_CONVOCA[beca.tipoBeca] || 0) +
    (matricula && estipendio ? 3 : 0) +
    ((beca.paisPostulante || []).length >= 15 ? 3 : 0) +
    (/^abiert/i.test(beca.areaEstudio || "") ? 3 : 0) +
    (CONOCIDAS.test(`${beca.nombreBeca} ${beca.entidadBecaria} ${beca.universidadDestino}`) ? 2 : 0) -
    (dias < 7 ? 5 : 0) // ya no da el tiempo de prepararla
  );
}

const programa = (beca) =>
  /erasmus mundus/i.test(beca.nombreBeca) ? "erasmus" : /\bCSC\b/.test(beca.nombreBeca) ? "csc" : beca.entidadBecaria || beca.nombreBeca;

function ordenInicial(becas) {
  const nivel = (b) => (b.destacada ? 10 : Number(b.dificultad) || 0);
  const lista = becas
    .map((beca) => ({ beca, nivel: nivel(beca), puntos: convoca(beca), programa: programa(beca), pais: [].concat(beca.paisDestino)[0] }))
    .sort((a, b) => b.nivel - a.nivel || b.puntos - a.puntos);
  // En las primeras páginas se alternan programas y países, sin salir del nivel
  const salida = [];
  while (salida.length < 40 && lista.length) {
    const cerca = salida.slice(-8);
    let mejor = 0;
    let max = -Infinity;
    for (let i = 0; i < lista.length && lista[i].nivel === lista[0].nivel; i++) {
      const x = lista[i];
      const valor = x.puntos - 4 * cerca.filter((c) => c.programa === x.programa).length - 2 * cerca.filter((c) => c.pais === x.pais).length;
      if (valor > max) [mejor, max] = [i, valor];
    }
    salida.push(lista.splice(mejor, 1)[0]);
  }
  return [...salida, ...lista].map((x) => x.beca);
}
