// Portada de las becas: país de destino y tipo de beca, con un color según el tipo
// y el logo de TodoBeca® de fondo, igual en todas. Las exclusivas van en dorado.
const PORTADAS = {
  Grado: "grado",
  Maestría: "maestria",
  Posgrado: "maestria",
  Doctorado: "doctorado",
  Posdoctorado: "posdoctorado",
  "Estancia de investigación": "investigacion",
  "Fondos para investigación": "investigacion",
};

function portadaBeca(beca) {
  const color = beca.destacada ? "exclusiva" : PORTADAS[beca.tipoBeca] || PORTADAS["Maestría"];
  const paises = [].concat(beca.paisDestino || []).filter(Boolean);
  const destino = esTodaEuropa(beca)
    ? "Europa"
    : paises.length > 1 ? `${paises.length} países` : paises[0] || "Exterior";

  const portada = document.createElement("div");
  portada.className = `portada portada-${color}`;
  portada.innerHTML = `<img class="portada-logo" src="/images/logo-blanco.png" alt="" /><span class="portada-tipo"></span><span class="portada-destino"></span>`;
  portada.querySelector(".portada-tipo").textContent = beca.tipoBeca || "Beca";
  portada.querySelector(".portada-destino").textContent = destino;
  portada.querySelector(".portada-destino").insertAdjacentHTML("afterbegin", banderaHtml(destino));
  return portada.outerHTML;
}

// Nivel de competencia, de 1 a 5, en barritas
function nivelCompetencia(nivel) {
  return `<span class="nivel nivel-${nivel}" aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
}
