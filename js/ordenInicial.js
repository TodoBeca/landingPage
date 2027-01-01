// En qué orden aparecen las becas al entrar, antes de que la persona elija otro.
// Primero las exclusivas (campo "destacada", se marca en el panel). Después se alternan niveles de competencia:
// una muy convocante y enseguida otras más alcanzables, para que nadie sienta que no tiene chances.
const RITMO = [5, 3, 4, 2, 4, 3, 5, 3]; // niveles de competencia, en el orden en que aparecen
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
  const mejores = (a, b) => b.puntos - a.puntos;
  const lista = becas.map((beca) => ({ beca, puntos: convoca(beca), programa: programa(beca), pais: [].concat(beca.paisDestino)[0] }));
  const salida = lista.filter((x) => x.beca.destacada).sort(mejores);
  const porNivel = new Map();
  lista.filter((x) => !x.beca.destacada).sort(mejores).forEach((x) => {
    const n = Number(x.beca.dificultad) || 3;
    porNivel.set(n, [...(porNivel.get(n) || []), x]);
  });
  for (let turno = 0; porNivel.size; turno++) {
    const pedido = RITMO[turno % RITMO.length];
    // Si de ese nivel ya no quedan, el más parecido
    const nivel = [...porNivel.keys()].sort((a, b) => Math.abs(a - pedido) - Math.abs(b - pedido) || a - b)[0];
    const quedan = porNivel.get(nivel);
    // Dentro del nivel se alternan programas y países
    const cerca = salida.slice(-8);
    let mejor = 0;
    let max = -Infinity;
    quedan.forEach((x, i) => {
      const valor = x.puntos - 4 * cerca.filter((c) => c.programa === x.programa).length - 2 * cerca.filter((c) => c.pais === x.pais).length;
      if (valor > max) [mejor, max] = [i, valor];
    });
    salida.push(quedan.splice(mejor, 1)[0]);
    if (!quedan.length) porNivel.delete(nivel);
  }
  return salida.map((x) => x.beca);
}
