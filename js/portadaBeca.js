// Portada de las becas: país de destino y tipo de beca,
// con un color y un ícono según el tipo.
const PORTADAS = {
  Grado: ["grado", "fa-graduation-cap"],
  Maestría: ["maestria", "fa-building-columns"],
  Posgrado: ["maestria", "fa-building-columns"],
  Doctorado: ["doctorado", "fa-book-open"],
  Posdoctorado: ["posdoctorado", "fa-atom"],
  "Estancia de investigación": ["investigacion", "fa-microscope"],
  "Fondos para investigación": ["investigacion", "fa-flask"],
};

function portadaBeca(beca) {
  const [color, icono] = PORTADAS[beca.tipoBeca] || PORTADAS["Maestría"];
  const paises = [].concat(beca.paisDestino || []).filter(Boolean);
  const destino = esTodaEuropa(beca)
    ? "Europa"
    : paises.length > 1 ? `${paises.length} países` : paises[0] || "Exterior";

  const portada = document.createElement("div");
  portada.className = `portada portada-${color}`;
  portada.innerHTML = `<i class="fa-solid ${icono}" aria-hidden="true"></i><span class="portada-tipo"></span><span class="portada-destino"></span>`;
  portada.querySelector(".portada-tipo").textContent = beca.tipoBeca || "Beca";
  portada.querySelector(".portada-destino").textContent = destino;
  portada.querySelector(".portada-destino").insertAdjacentHTML("afterbegin", banderaHtml(destino));
  return portada.outerHTML;
}

// Nivel de competencia, de 1 a 5, en barritas
function nivelCompetencia(nivel) {
  return `<span class="nivel nivel-${nivel}" aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
}
