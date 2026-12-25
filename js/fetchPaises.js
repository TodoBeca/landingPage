let paisesDetalles = [];

function limpiarInfoPais() {
  const elementos = [
    "capital",
    "region",
    "idiomas",
    "poblacion",
    "moneda",
    "tipo-cambio",
    "residencia",
    "supermercado",
    "transporte",
    "seguro",
    "descripcion-educacion",
    "idiomas-educacion",
    "calendario",
    "universidades",
    "porcentaje-internacionales",
    "tipo-visa",
    "documentacion",
    "trabajo-visa",
    "clima",
    "seguridad",
    "oferta-cultural",
    "enchufes",
  ];

  elementos.forEach((id) => {
    const elemento = document.getElementById(id);
    if (elemento) {
      elemento.textContent = "";
    }
  });
}

function mostrarInfoPais(nombrePais) {
  const info = paisesDetalles.find(
    (p) => p.nombre.toLowerCase() === nombrePais.toLowerCase()
  );

  if (!info) return console.warn("País no encontrado");

  document.getElementById("capital").textContent =
    info.ficha_general_pais.capital || "-";
  document.getElementById("region").textContent =
    info.ficha_general_pais.region || "-";
  document.getElementById("idiomas").textContent =
    info.ficha_general_pais.idiomas_oficiales?.join(", ") || "-";
  document.getElementById("poblacion").textContent =
    info.ficha_general_pais.poblacion_total || "-";

  const costo = info.costo_vida_mensual_usd || {};
  document.getElementById("moneda").textContent = costo.moneda || "-";
  document.getElementById("tipo-cambio").textContent =
    costo.tipo_cambio_usd || "-";
  document.getElementById("residencia").textContent =
    costo.residencia_universitaria_usd
      ? `${costo.residencia_universitaria_usd}`
      : "-";
  document.getElementById("supermercado").textContent =
    costo.supermercado_mensual_usd ? `${costo.supermercado_mensual_usd}` : "-";
  document.getElementById("transporte").textContent =
    costo.transporte_publico_usd ? `${costo.transporte_publico_usd}` : "-";
  document.getElementById("seguro").textContent =
    costo.seguro_medico_obligatorio || "-";

  const edu = info.sistema_educacion || {};
  document.getElementById("descripcion-educacion").textContent =
    edu.descripcion_general || "-";
  document.getElementById("idiomas-educacion").textContent =
    edu.idiomas_instruccion?.join(", ") || "-";
  document.getElementById("calendario").textContent =
    edu.calendario_academico || "-";

  // Obtener la sección de universidades por ID
  const universidadesSection = document.getElementById("ranking-section");

  if (
    !info.universidades_mejor_rankeadas ||
    info.universidades_mejor_rankeadas.length === 0
  ) {
    // Si no hay universidades, ocultar toda la sección
    if (universidadesSection) {
      universidadesSection.style.display = "none";
    }
  } else {
    // Si hay universidades, mostrar la sección y actualizar el contenido
    if (universidadesSection) {
      universidadesSection.style.display = "block";
    }
    document.getElementById("universidades").innerHTML =
      info.universidades_mejor_rankeadas
        .map((ranking) => {
          const universidadesList = ranking.universidades
            .sort((a, b) => a.posicion - b.posicion)
            .map(
              (uni) =>
                `<li class="no-dot">${uni.posicion}° - ${uni.nombre}</li>`
            )
            .join("");
          return `<div class="ranking-section">
        <h5 class="pt-3 m-0">${ranking.nombreRanking}</h5>
        <div>${universidadesList}</div>
      </div>`;
        })
        .join("");
  }

  document.getElementById("porcentaje-internacionales").textContent = info
    .comunidad_estudiantil_internacional?.porcentaje_estudiantes_internacionales
    ? `${info.comunidad_estudiantil_internacional.porcentaje_estudiantes_internacionales}%`
    : "-";

  const visa = info.visa_y_requisitos_migratorios || {};
  document.getElementById("tipo-visa").textContent =
    visa.tipo_visa_estudiante || "-";
  document.getElementById("documentacion").textContent =
    visa.documentacion_necesaria?.join(", ") || "-";
  document.getElementById("trabajo-visa").textContent =
    visa.trabajo_con_visa_estudiante || "-";

  const clima = info.clima_y_estilo_vida || {};
  document.getElementById("clima").textContent =
    clima.clima_promedio_ciudades || "-";
  document.getElementById("seguridad").textContent =
    clima.nivel_seguridad || "-";
  document.getElementById("oferta-cultural").textContent =
    clima.oferta_cultural_recreativa || "-";
  document.getElementById("enchufes").textContent =
    clima.enchufes_y_voltaje || "-";
}

// Para comparar sin importar tildes ni mayúsculas
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function iniciarBuscadorPaises(paises) {
  const input = document.getElementById("buscador-pais");
  const lista = document.getElementById("lista-paises");
  const limpiar = document.getElementById("limpiar-pais");
  const nombres = paises
    .map((p) => p.nombre)
    .sort((a, b) => a.localeCompare(b, "es"));
  document.getElementById("total-paises").textContent =
    `${nombres.length} países disponibles`;
  let elegido = "";
  let activo = 0;

  const opciones = () => [...lista.querySelectorAll('[role="option"]')];

  function marcar(indice) {
    const ops = opciones();
    if (!ops.length) return;
    activo = (indice + ops.length) % ops.length;
    ops.forEach((op, i) => op.setAttribute("aria-selected", i === activo));
    input.setAttribute("aria-activedescendant", ops[activo].id);
    ops[activo].scrollIntoView({ block: "nearest" });
  }

  function cerrar() {
    lista.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function abrir(texto) {
    const buscado = normalizar(texto);
    const hallados = nombres.filter((n) => normalizar(n).includes(buscado));
    // Primero los que empiezan con lo escrito
    hallados.sort(
      (a, b) =>
        normalizar(b).startsWith(buscado) - normalizar(a).startsWith(buscado)
    );
    lista.innerHTML = "";
    if (!hallados.length) {
      const aviso = document.createElement("div");
      aviso.textContent = "No se encontró ningún país";
      lista.appendChild(aviso);
    }
    hallados.forEach((nombre, i) => {
      const op = document.createElement("div");
      op.id = `pais-opcion-${i}`;
      op.setAttribute("role", "option");
      op.textContent = nombre;
      op.addEventListener("mousedown", (e) => e.preventDefault()); // no perder el foco
      op.addEventListener("click", () => elegir(nombre));
      lista.appendChild(op);
    });
    lista.hidden = false;
    input.setAttribute("aria-expanded", "true");
    input.removeAttribute("aria-activedescendant");
    marcar(0);
  }

  function elegir(nombre) {
    elegido = nombre;
    input.value = nombre;
    limpiar.hidden = false;
    cerrar();
    mostrarInfoPais(nombre);
  }

  input.addEventListener("focus", () => {
    input.select();
    abrir("");
  });
  input.addEventListener("click", () => {
    if (lista.hidden) abrir("");
  });
  input.addEventListener("input", () => {
    limpiar.hidden = !input.value;
    abrir(input.value);
  });
  input.addEventListener("blur", () => {
    cerrar();
    input.value = elegido; // si no eligió otro, vuelve el país que se está viendo
    limpiar.hidden = !elegido;
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (lista.hidden) abrir("");
      else marcar(activo + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" && !lista.hidden) {
      e.preventDefault();
      const op = opciones()[activo];
      if (op) elegir(op.textContent);
    } else if (e.key === "Escape") {
      cerrar();
    }
  });
  limpiar.addEventListener("mousedown", (e) => e.preventDefault());
  limpiar.addEventListener("click", () => {
    elegido = "";
    input.value = "";
    limpiar.hidden = true;
    limpiarInfoPais();
    if (document.activeElement === input) abrir("");
    else input.focus();
  });

  if (document.activeElement === input) abrir(input.value);
}

async function fetchPaises() {
  try {
    const response = await fetch(CONFIG.API_URL_GET_PAISES);
    if (!response.ok) {
      if (response.status === 404) {
        console.warn("No se encontraron países en la base de datos");
        return;
      }
      throw new Error(`Error: ${response.status}`);
    }

    const data = await response.json();
    paisesDetalles = data;
    iniciarBuscadorPaises(data);
  } catch (error) {
    console.error("Error al obtener países:", error);
  }
}

document.addEventListener("DOMContentLoaded", fetchPaises);
