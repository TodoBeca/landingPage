let becas = [];
let becasFiltradas = [];
let areasElegidas = []; // áreas del filtro "¿Qué querés estudiar?"

// Un solo orden a la vez. El primer clic usa la primera opción; el segundo, la inversa.
const ORDENES = {
  btnOrdenVencimiento: {
    nombre: "Fecha de cierre",
    opciones: ["Cierran antes", "Cierran después"],
    comparar: (a, b, sentido) => {
      // Las que no tienen fecha van siempre al final
      const fechaA = a.fechaFinAplicacion || "";
      const fechaB = b.fechaFinAplicacion || "";
      if (!fechaA || !fechaB) return !fechaA - !fechaB;
      return fechaA.localeCompare(fechaB) * sentido;
    },
  },
  btnOrdenDificultad: {
    nombre: "Competencia",
    opciones: ["Menos competencia", "Más competencia"],
    comparar: (a, b, sentido) => (a.dificultad - b.dificultad) * sentido,
  },
  btnOrdenDestacadas: {
    nombre: "★ Exclusivas",
    opciones: ["★ Exclusivas primero"],
    comparar: (a, b) => !!b.destacada - !!a.destacada,
  },
};
let orden = null; // { id, sentido: 1 | -1 }

// Variables para paginación
let paginaActual = 1;
const becasPorPagina = window.innerWidth < 1835 ? 8 : 10;

function estaLogueado() {
  return (
    localStorage.getItem("token") || sessionStorage.getItem("token") !== null
  );
}

const usuario =
  JSON.parse(localStorage.getItem("usuario")) ||
  JSON.parse(sessionStorage.getItem("usuario"));

function aplicarFiltroDesdeSessionStorage() {
  const paisSeleccionado = sessionStorage.getItem("paisSeleccionado");

  if (paisSeleccionado) {
    console.log(`Aplicando filtro por país: ${paisSeleccionado}`);

    agregarBadge(
      paisSeleccionado,
      document.getElementById("selected-paises"),
      "pais"
    );

    sessionStorage.removeItem("paisSeleccionado");

    filtrarBecas();
  }
}

// Función para filtrar becas por país desde el mapa
function filtrarPorPaisDesdeMapa(pais) {
  // Limpiar filtros previos de país si es necesario
  const selectedPaises = document.getElementById("selected-paises");
  selectedPaises.innerHTML = "";

  // Agregar el país como filtro
  agregarBadge(pais, selectedPaises, "pais");

  // Desplazarse a la sección de resultados
  setTimeout(() => {
    const becasContainer = document.getElementById("card-container");
    if (becasContainer) {
      const offset = 180; // Pixeles de espacio adicional
      const elementPosition = becasContainer.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, 100);
}

const leyendaFiltro = document.getElementById("leyenda-filtro");
const filtro = document.getElementById("filtro");
if (estaLogueado()) {
  filtro.classList.remove("fuera-de-foco-filtro");
  filtro.classList.add("normal");
  leyendaFiltro.style.display = "none";
} else {
  filtro.classList.remove("normal");
  filtro.classList.add("fuera-de-foco-filtro");
  leyendaFiltro.style.display = "block";
}

function formatearFecha(fecha) {
  if (!fecha) return "Fecha no disponible";

  const [anio, mes, dia] = fecha.split("-");

  return `${dia}/${mes}/${anio}`;
}

function agregarBadge(text, container, type) {
  if (document.querySelector(`[data-${type}="${text}"]`)) return;

  const badge = document.createElement("span");
  badge.classList.add("badge-item");
  badge.setAttribute(`data-${type}`, text);
  badge.innerHTML = `
    ${text} 
    <button class="delete-btn">&times;</button>
  `;

  badge.querySelector(".delete-btn").addEventListener("click", function () {
    badge.remove();
    filtrarBecas();
  });

  container.appendChild(badge);
  filtrarBecas();
  medicion.busqueda(type, text);
}

function mostrarBecasFiltradas() {
  const container = document.getElementById("becas-container");
  const paginationContainer = document.getElementById("pagination-container");
  container.innerHTML = "";

  if (becasFiltradas.length === 0) {
    const sinPerfil =
      document.getElementById("filtroCumpleRequisitos").checked &&
      usuario &&
      usuarioTieneInformacionCompleta(usuario) !== true;
    container.innerHTML = sinPerfil
      ? '<p><a href="/profile.html"><u>Completá tu perfil</u></a> y te mostramos en qué becas cumplís los requisitos.</p>'
      : "<p>No se encontraron becas con los filtros aplicados.</p>";
    paginationContainer.innerHTML = "";
    return;
  }

  // Calcular el total de páginas
  const totalPaginas = Math.ceil(becasFiltradas.length / becasPorPagina);

  // Asegurarse de que la página actual esté dentro del rango válido
  if (paginaActual > totalPaginas) {
    paginaActual = totalPaginas;
  }
  if (paginaActual < 1) {
    paginaActual = 1;
  }

  // Calcular índices de las becas a mostrar
  const inicio = (paginaActual - 1) * becasPorPagina;
  const fin = inicio + becasPorPagina;
  const becasPagina = becasFiltradas.slice(inicio, fin);

  // Mostrar las becas de la página actual
  let grupo = null;
  becasPagina.forEach((beca) => {
    if (sinDatoDeCobertura(beca)) {
      if (grupo !== "sin-dato") {
        grupo = "sin-dato";
        container.appendChild(tituloSinCobertura(becasFiltradas.filter(sinDatoDeCobertura).length));
      }
    } else if (areasElegidas.length > 0) {
      const nivel = cercaniaFiltro(beca, areasElegidas);
      if (nivel !== grupo) {
        grupo = nivel;
        const delGrupo = becasFiltradas.filter(
          (b) => !sinDatoDeCobertura(b) && cercaniaFiltro(b, areasElegidas) === nivel
        );
        if (paginaActual === 1 && nivel > 1 && !container.children.length) {
          const aviso = document.createElement("p");
          aviso.className = "sin-especificas";
          aviso.textContent = `Hoy no hay becas específicas de ${areasElegidas.join(" ni ")}, pero estas también pueden servirte.`;
          container.appendChild(aviso);
        }
        container.appendChild(tituloGrupoFiltro(nivel, delGrupo, areasElegidas));
      }
    }

    const card = document.createElement("div");
    const ReqMeet = usuario ? cumpleRequisitos(usuario, beca) : null;

    card.classList.add(
      "course",
      "bg-white",
      "h-100",
      "mb-4",
      "w-100",
      "rounded",
      "ml-md-4"
    );

    card.innerHTML = cardBeca(beca, ReqMeet);

    corazones.poner(card, beca);
    container.appendChild(card);

    const adicionalesDivs = card.querySelectorAll(".adicionales");
    const leyendaCard = card.querySelectorAll(".leyenda-card");

    if (estaLogueado()) {
      adicionalesDivs.forEach((div) => {
        div.classList.remove("fuera-de-foco");
        div.classList.add("normal");
      });
      leyendaCard.forEach((leyenda) => {
        leyenda.style.display = "none";
      });
    } else {
      adicionalesDivs.forEach((div) => {
        div.classList.remove("normal");
        div.classList.add("fuera-de-foco");
      });
      leyendaCard.forEach((leyenda) => {
        leyenda.style.display = "block";
      });
    }
  });

  // Mostrar controles de paginación
  mostrarControlesPaginacion(totalPaginas, becasFiltradas.length);
}

function mostrarControlesPaginacion(totalPaginas, totalBecas) {
  const paginationContainer = document.getElementById("pagination-container");
  paginationContainer.innerHTML = "";

  const pagination = document.createElement("div");
  pagination.classList.add("pagination");

  // Botón Anterior
  const prevButton = document.createElement("button");
  prevButton.innerHTML = "&laquo;";
  prevButton.disabled = paginaActual === 1;
  prevButton.addEventListener("click", () => {
    if (paginaActual > 1) {
      paginaActual--;
      mostrarBecasFiltradas();
    }
  });
  pagination.appendChild(prevButton);

  // Números de página
  const maxPaginasVisibles = 5;
  let inicioPagina = Math.max(
    1,
    paginaActual - Math.floor(maxPaginasVisibles / 2)
  );
  let finPagina = Math.min(totalPaginas, inicioPagina + maxPaginasVisibles - 1);

  // Ajustar si estamos cerca del final
  if (finPagina - inicioPagina + 1 < maxPaginasVisibles) {
    inicioPagina = Math.max(1, finPagina - maxPaginasVisibles + 1);
  }

  // Mostrar el primer número con "..." si es necesario
  if (inicioPagina > 1) {
    const firstPageButton = document.createElement("button");
    firstPageButton.textContent = "1";
    firstPageButton.addEventListener("click", () => {
      paginaActual = 1;
      mostrarBecasFiltradas();
    });
    pagination.appendChild(firstPageButton);

    if (inicioPagina > 2) {
      const ellipsis = document.createElement("span");
      ellipsis.textContent = "...";
      pagination.appendChild(ellipsis);
    }
  }

  // Botones de páginas numeradas
  for (let i = inicioPagina; i <= finPagina; i++) {
    const pageButton = document.createElement("button");
    pageButton.textContent = i;
    pageButton.classList.toggle("active", i === paginaActual);
    pageButton.addEventListener("click", () => {
      paginaActual = i;
      mostrarBecasFiltradas();
    });
    pagination.appendChild(pageButton);
  }

  // Mostrar el último número con "..." si es necesario
  if (finPagina < totalPaginas) {
    if (finPagina < totalPaginas - 1) {
      const ellipsis = document.createElement("span");
      ellipsis.textContent = "...";
      pagination.appendChild(ellipsis);
    }

    const lastPageButton = document.createElement("button");
    lastPageButton.textContent = totalPaginas;
    lastPageButton.addEventListener("click", () => {
      paginaActual = totalPaginas;
      mostrarBecasFiltradas();
    });
    pagination.appendChild(lastPageButton);
  }

  // Botón Siguiente
  const nextButton = document.createElement("button");
  nextButton.innerHTML = "&raquo;";
  nextButton.disabled = paginaActual === totalPaginas;
  nextButton.addEventListener("click", () => {
    if (paginaActual < totalPaginas) {
      paginaActual++;
      mostrarBecasFiltradas();
    }
  });
  pagination.appendChild(nextButton);

  // Contador de resultados
  const resultsCounter = document.createElement("div");
  resultsCounter.classList.add("results-counter");
  const inicioResultados = (paginaActual - 1) * becasPorPagina + 1;
  const finResultados = Math.min(paginaActual * becasPorPagina, totalBecas);
  resultsCounter.textContent = `Mostrando ${inicioResultados}-${finResultados} de ${totalBecas} becas`;

  paginationContainer.appendChild(resultsCounter);
  paginationContainer.appendChild(pagination);
}

function toggleInteraccionFiltros(habilitar) {
  const elementosFiltro = document.querySelectorAll(
    "#filtro input, #filtro select, #filtro button, #filtro .dropdown-item"
  );
  elementosFiltro.forEach((elemento) => {
    if (
      elemento.tagName === "INPUT" ||
      elemento.tagName === "SELECT" ||
      elemento.tagName === "BUTTON"
    ) {
      elemento.disabled = !habilitar;
    } else {
      elemento.style.pointerEvents = habilitar ? "auto" : "none";
    }
  });

  const badges = document.querySelectorAll(".badge-item .delete-btn");
  badges.forEach((badge) => {
    badge.disabled = !habilitar;
    badge.style.pointerEvents = habilitar ? "auto" : "none";
  });

  const dropdownItems = document.querySelectorAll(".dropdown-item");
  dropdownItems.forEach((item) => {
    item.style.pointerEvents = habilitar ? "auto" : "none";
  });
}

if (estaLogueado()) {
  toggleInteraccionFiltros(true);
} else {
  toggleInteraccionFiltros(false);
}

function actualizarDropdownPaises(paises) {
  const dropdownPaises = document.getElementById("dropdownPaises");
  dropdownPaises.innerHTML = "";

  if (paises.length === 0) {
    dropdownPaises.innerHTML =
      "<p class='dropdown-item'>No hay países disponibles</p>";
    return;
  }

  // Ordenar los países alfabéticamente
  paises.sort((a, b) => a.localeCompare(b));

  paises.forEach((pais) => {
    const dropdownItem = document.createElement("a");
    dropdownItem.classList.add("dropdown-item");
    dropdownItem.href = "#";
    dropdownItem.textContent = pais;

    dropdownItem.addEventListener("click", function (e) {
      e.preventDefault();
      agregarBadge(pais, document.getElementById("selected-paises"), "pais");
    });

    dropdownPaises.appendChild(dropdownItem);
  });
}

function actualizarDropdownPaisesMobile(paises) {
  const dropdownPaisesMobile = document.getElementById("dropdownPaisesMobile");
  dropdownPaisesMobile.innerHTML = "";

  if (paises.length === 0) {
    dropdownPaisesMobile.innerHTML =
      "<p class='dropdown-item'>No hay países disponibles</p>";
    return;
  }

  // Ordenar los países alfabéticamente
  paises.sort((a, b) => a.localeCompare(b));

  paises.forEach((pais) => {
    const dropdownItem = document.createElement("a");
    dropdownItem.classList.add("dropdown-item");
    dropdownItem.href = "#";
    dropdownItem.textContent = pais;

    dropdownItem.addEventListener("click", function (e) {
      e.preventDefault();
      agregarBadge(pais, selectedPaisesContainerMobile, "pais");
    });

    dropdownPaisesMobile.appendChild(dropdownItem);
  });
}

// 1: paga la matrícula y da dinero para vivir · 2: no tenemos cargado qué cubre · 0: cubre una parte
function coberturaCompleta(beca) {
  const c = beca.cobertura || {};
  if (c.matricula && c.estipendio) return 1;
  return ["matricula", "estipendio", "alojamiento", "pasajes", "seguroMedico"].some((k) => c[k]) ? 0 : 2;
}
const soloCompleta = () => document.getElementById("filtroCompleta").checked;
const sinDatoDeCobertura = (beca) => soloCompleta() && coberturaCompleta(beca) === 2;

function tituloSinCobertura(cuantas) {
  const div = document.createElement("div");
  div.className = "grupo-area";
  div.innerHTML = "<h4></h4><p></p>";
  div.firstChild.textContent = `Confirmá qué cubre (${cuantas})`;
  div.lastChild.textContent = "Todavía no tenemos el detalle de estas.";
  return div;
}

function cuandoCierra(beca) {
  const cierre = (beca.fechaFinAplicacion || "").slice(0, 10);
  if (!cierre) return "sin";
  const dias = (Date.parse(cierre) - Date.parse(hoyArgentina())) / 864e5;
  return dias <= 31 ? "mes" : dias <= 92 ? "trimestre" : "despues";
}
const botonesCierre = [...document.querySelectorAll("#filtroCierre button")];

function filtrarBecas() {
  paginaActual = 1;
  const completa = soloCompleta();
  const cierres = botonesCierre.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.cierre);

  const selectedRegion = Array.from(
    document.querySelectorAll("#selected-region .badge-item")
  ).map((badge) => badge.getAttribute("data-region"));

  const selectedPaises = Array.from(
    document.querySelectorAll("#selected-paises .badge-item")
  ).map((badge) => badge.getAttribute("data-pais"));

  const selectedPaisesMobile = Array.from(
    document.querySelectorAll("#selected-paises-mobile .badge-item")
  ).map((badge) => badge.getAttribute("data-pais"));

  const selectedNacPostulante = Array.from(
    document.querySelectorAll("#selected-nacPostulante .badge-item")
  ).map((badge) => badge.getAttribute("data-nacionalidad"));

  const selectedArea = Array.from(
    document.querySelectorAll("#selected-area .badge-item")
  ).map((badge) => badge.getAttribute("data-area"));

  const selectedTipoBeca = Array.from(
    document.querySelectorAll("#selected-tipoBeca .badge-item")
  ).map((badge) => badge.getAttribute("data-tipo"));

  const filtroCumpleRequisitos = document.getElementById(
    "filtroCumpleRequisitos"
  ).checked;

  const paisesDisponibles = new Set();
  becas.forEach((beca) => {
    if (
      selectedRegion.length === 0 ||
      selectedRegion.some((region) => regionesDe(beca).includes(region))
    ) {
      if (Array.isArray(beca.paisDestino)) {
        beca.paisDestino.forEach((pais) => paisesDisponibles.add(pais));
      } else {
        paisesDisponibles.add(beca.paisDestino);
      }
    }
  });

  actualizarDropdownPaises([...paisesDisponibles]);

  becasFiltradas = becas.filter((beca) => {
    if (
      selectedRegion.length > 0 &&
      !selectedRegion.some((region) => regionesDe(beca).includes(region))
    ) {
      return false;
    }

    if (
      selectedPaises.length > 0 &&
      !selectedPaises.some((pais) =>
        Array.isArray(beca.paisDestino)
          ? beca.paisDestino.includes(pais)
          : beca.paisDestino === pais
      )
    ) {
      return false;
    }

    if (
      selectedPaisesMobile.length > 0 &&
      !selectedPaisesMobile.some((pais) =>
        Array.isArray(beca.paisDestino)
          ? beca.paisDestino.includes(pais)
          : beca.paisDestino === pais
      )
    ) {
      return false;
    }

    if (
      selectedNacPostulante.length > 0 &&
      !selectedNacPostulante.some((nac) =>
        Array.isArray(beca.paisPostulante)
          ? beca.paisPostulante.includes(nac)
          : beca.paisPostulante === nac
      )
    ) {
      return false;
    }

    if (selectedArea.length > 0 && !cercaniaFiltro(beca, selectedArea)) {
      return false;
    }

    if (
      selectedTipoBeca.length > 0 &&
      !selectedTipoBeca.includes(beca.tipoBeca)
    ) {
      return false;
    }

    if (completa && !coberturaCompleta(beca)) return false;
    if (cierres.length && !cierres.includes(cuandoCierra(beca))) return false;

    if (filtroCumpleRequisitos && usuario) {
      // Si falta un dato del perfil no se puede afirmar que cumple
      if (cumpleRequisitos(usuario, beca) !== true) {
        return false;
      }
    }

    return true;
  });

  areasElegidas = selectedArea;

  // Aplicar ordenamientos
  becasFiltradas.sort((a, b) => {
    // Las que no dicen qué cubren van al final, con su propio título
    if (completa) {
      const dif = coberturaCompleta(a) - coberturaCompleta(b);
      if (dif) return dif;
    }
    // Primero las del área elegida, después las cercanas y al final las abiertas
    if (selectedArea.length > 0) {
      const dif = cercaniaFiltro(a, selectedArea) - cercaniaFiltro(b, selectedArea);
      if (dif) return dif;
    }

    return orden ? ORDENES[orden.id].comparar(a, b, orden.sentido) : 0;
  });

  actualizarContadorBecas(becasFiltradas.length);
  mostrarBecasFiltradas();

  document.getElementById("limpiar-filtros").hidden =
    !filtroCumpleRequisitos &&
    !completa &&
    !cierres.length &&
    !document.querySelector("#filter-container-1 .badge-item");
}

document.getElementById("limpiar-filtros").addEventListener("click", () => {
  document
    .querySelectorAll("#filter-container-1 .badge-item")
    .forEach((badge) => badge.remove());
  document.getElementById("filtroCumpleRequisitos").checked = false;
  document.getElementById("filtroCompleta").checked = false;
  botonesCierre.forEach((b) => b.setAttribute("aria-pressed", "false"));
  filtrarBecas();
});

document.getElementById("filtroCompleta").addEventListener("change", () => {
  filtrarBecas();
  if (soloCompleta()) medicion.busqueda("cobertura", "completa");
});
botonesCierre.forEach((b) =>
  b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    filtrarBecas();
  })
);

// Un clic ordena, otro invierte y el siguiente vuelve al orden original
function alternarOrden(id) {
  const { opciones } = ORDENES[id];
  if (orden?.id !== id) orden = { id, sentido: 1 };
  else if (orden.sentido === 1 && opciones[1]) orden = { id, sentido: -1 };
  else orden = null;

  Object.keys(ORDENES).forEach((otro) => {
    const boton = document.getElementById(otro);
    const activo = orden?.id === otro;
    boton.setAttribute("aria-pressed", String(activo));
    boton.textContent = activo
      ? ORDENES[otro].opciones[orden.sentido === 1 ? 0 : 1]
      : ORDENES[otro].nombre;
  });
  filtrarBecas();
}

Object.keys(ORDENES).forEach((id) =>
  document.getElementById(id).addEventListener("click", () => {
    // "destacada" es el campo de la base: son las exclusivas, que salen de un convenio.
    // Mientras no haya ninguna, el botón cuenta que están en camino.
    const aviso = document.getElementById("aviso-exclusivas");
    if (id === "btnOrdenDestacadas" && !becas.some((beca) => beca.destacada)) {
      aviso.hidden = !aviso.hidden;
      document.getElementById(id).setAttribute("aria-pressed", String(!aviso.hidden));
      return;
    }
    aviso.hidden = true;
    alternarOrden(id);
  })
);

function actualizarContadorBecas(total) {
  document.getElementById("total-becas").textContent = total;
}

async function fetchBecas() {
  try {
    const rawBecas = await becasPromesa;

    becas = ordenInicial(rawBecas.filter(sigueAbierta));

    becasFiltradas = [...becas];
    actualizarContadorBecas(becasFiltradas.length);

    const container = document.getElementById("becas-container");
    document.getElementById("selected-idiomas");
    const dropdownRegion = document.getElementById("dropdownRegion");
    const selectedRegionContainer = document.getElementById("selected-region");
    const dropdownPaises = document.getElementById("dropdownPaises");
    const selectedPaisesContainer = document.getElementById("selected-paises");
    const dropdownPaisesMobile = document.getElementById(
      "dropdownPaisesMobile"
    );
    const selectedPaisesContainerMobile = document.getElementById(
      "selected-paises-mobile"
    );
    const dropdownNacPostulante = document.getElementById(
      "dropdownNacPostulante"
    );
    const selectedNacPostulanteContainer = document.getElementById(
      "selected-nacPostulante"
    );
    const dropdownArea = document.getElementById("dropdownArea");
    const selectedAreaContainer = document.getElementById("selected-area");
    const dropdownTipoBeca = document.getElementById("dropdownTipoBeca");
    const selectedTipoBecaContainer =
      document.getElementById("selected-tipoBeca");

    container.innerHTML = "";
    dropdownRegion.innerHTML = "";
    selectedRegionContainer.innerHTML = "";
    dropdownPaises.innerHTML = "";
    selectedPaisesContainer.innerHTML = "";
    dropdownPaisesMobile.innerHTML = "";
    selectedPaisesContainerMobile.innerHTML = "";
    dropdownNacPostulante.innerHTML = "";
    selectedNacPostulanteContainer.innerHTML = "";
    dropdownArea.innerHTML = "";
    selectedAreaContainer.innerHTML = "";
    dropdownTipoBeca.innerHTML = "";
    selectedTipoBecaContainer.innerHTML = "";

    if (becas.length === 0) {
      container.innerHTML = "<p>No se encontraron becas.</p>";
      return;
    }

    const regiones = [...new Set(becas.flatMap(regionesDe).filter(Boolean))].sort(
      (a, b) => a.localeCompare(b)
    );

    const paises = [
      ...new Set(
        becas
          .flatMap((beca) =>
            Array.isArray(beca.paisDestino)
              ? beca.paisDestino
              : [beca.paisDestino]
          )
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));

    const nacionalidades = [
      ...new Set(becas.flatMap((beca) => beca.paisPostulante || [])),
    ]
      .filter((pais) => AMERICA.has(pais))
      .sort((a, b) => a.localeCompare(b));

    const tiposBeca = [
      ...new Set(becas.map((beca) => beca.tipoBeca).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));

    regiones.forEach((region) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = region;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(region, selectedRegionContainer, "region");
      });

      dropdownRegion.appendChild(dropdownItem);
    });

    paises.forEach((pais) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = pais;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(pais, selectedPaisesContainer, "pais");
      });

      dropdownPaises.appendChild(dropdownItem);
    });

    paises.forEach((pais) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = pais;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(pais, selectedPaisesContainerMobile, "pais");
      });

      dropdownPaisesMobile.appendChild(dropdownItem);
    });

    nacionalidades.forEach((nacionalidad) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = nacionalidad;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(
          nacionalidad,
          selectedNacPostulanteContainer,
          "nacionalidad"
        );
      });

      dropdownNacPostulante.appendChild(dropdownItem);
    });

    // Cada carrera seguida de sus especialidades, que aparecen recién al escribir
    const carrerasYEspecialidades = CARRERAS.flatMap((c) => [
      c,
      ...ESPECIALIDADES.filter((e) => e.carrera === c.nombre),
    ]);
    carrerasYEspecialidades.forEach(({ nombre: area, otras, carrera }) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = area;
      dropdownItem.dataset.buscar = `${area} ${otras} ${carrera || ""}`;
      if (carrera) dropdownItem.dataset.de = carrera;
      if (carrera && !area.startsWith(carrera)) dropdownItem.dataset.rotulo = carrera;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(area, selectedAreaContainer, "area");
      });

      dropdownArea.appendChild(dropdownItem);
    });

    tiposBeca.forEach((tipo) => {
      const dropdownItem = document.createElement("a");
      dropdownItem.classList.add("dropdown-item");
      dropdownItem.href = "#";
      dropdownItem.textContent = tipo;

      dropdownItem.addEventListener("click", function (e) {
        e.preventDefault();
        agregarBadge(tipo, selectedTipoBecaContainer, "tipo");
      });

      dropdownTipoBeca.appendChild(dropdownItem);
    });

    mostrarBecasFiltradas();

    aplicarFiltroInicial();

    // Viene de "Verlas", en el perfil
    if (sessionStorage.getItem("verCumplo")) {
      sessionStorage.removeItem("verCumplo");
      document.getElementById("filtroCumpleRequisitos").checked = true;
      filtrarBecas();
      setTimeout(
        () =>
          document
            .getElementById("site-section")
            .scrollIntoView({ behavior: "smooth" }),
        300
      );
    }
  } catch (error) {
    console.error("Error al obtener becas:", error);
    document.getElementById("becas-container").innerHTML =
      "<p>Error al cargar las becas.</p>";
  }
}

document.addEventListener("DOMContentLoaded", fetchBecas);

document
  .getElementById("filtroCumpleRequisitos")
  .addEventListener("change", function () {
    filtrarBecas();
  });
