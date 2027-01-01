// Filtros de la home donde se escribe: país, región, nacionalidad, área y tipo de beca.
// fetchBecas.js sigue armando las listas (un .dropdown-item por opción, con su clic);
// acá solo se filtra lo que se ve, se maneja el teclado y se muestra el total.
(function () {
  const normalizar = (texto) =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  function iniciar({ input, menu, elegidos, total, vacio, unidad }) {
    let activo = null;

    const items = () => [...menu.querySelectorAll("a.dropdown-item")];
    const visibles = () => items().filter((item) => !item.hidden);

    const aviso = document.createElement("p");
    aviso.className = "buscador-aviso";
    aviso.textContent = vacio;

    function marcar(item) {
      if (activo) activo.classList.remove("activo");
      activo = item || null;
      if (!activo) return;
      activo.classList.add("activo");
      activo.scrollIntoView({ block: "nearest" });
    }

    function filtrar() {
      const buscado = normalizar(input.value);
      const yaElegidos = [...elegidos.querySelectorAll(".badge-item")].map((badge) =>
        // El valor está en data-pais, data-region, data-area…
        Object.values(badge.dataset)[0]
      );
      items().forEach((item) => {
        item.hidden =
          yaElegidos.includes(item.textContent) ||
          // Las especialidades, recién cuando se escribe
          (!buscado && !!item.dataset.de) ||
          // Coincide con el comienzo de alguna palabra
          !` ${normalizar(item.dataset.buscar || item.textContent).replace(/[,(-]/g, " ")}`.includes(` ${buscado}`);
      });
      const hay = visibles();
      if (items().length && !hay.length) menu.appendChild(aviso);
      else aviso.remove();
      marcar(
        hay.find((item) => normalizar(item.textContent).startsWith(buscado)) ||
          hay[0]
      );
    }

    function abrir() {
      menu.classList.add("show");
      input.setAttribute("aria-expanded", "true");
      filtrar();
    }

    function cerrar() {
      menu.classList.remove("show");
      input.setAttribute("aria-expanded", "false");
    }

    input.addEventListener("focus", abrir);
    input.addEventListener("click", abrir);
    input.addEventListener("input", abrir);
    input.addEventListener("blur", () => {
      cerrar();
      input.value = "";
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!menu.classList.contains("show")) return abrir();
        const hay = visibles();
        if (!hay.length) return;
        const paso = e.key === "ArrowDown" ? 1 : -1;
        marcar(hay[(hay.indexOf(activo) + paso + hay.length) % hay.length]);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (menu.classList.contains("show") && activo) activo.click();
      } else if (e.key === "Escape") {
        cerrar();
      }
    });

    menu.addEventListener("mousedown", (e) => e.preventDefault()); // no perder el foco
    menu.addEventListener("click", (e) => {
      if (!e.target.closest("a.dropdown-item")) return;
      input.value = "";
      cerrar();
    });

    // La lista se rearma cada vez que cambian los filtros
    new MutationObserver((cambios) => {
      const soloAviso = cambios.every((c) =>
        [...c.addedNodes, ...c.removedNodes].every((n) => n === aviso)
      );
      if (soloAviso) return;
      if (total) {
        const n = items().length;
        total.textContent = n
          ? `${n} ${unidad || (n === 1 ? "país con becas disponibles" : "países con becas disponibles")}`
          : "";
      }
      if (menu.classList.contains("show")) filtrar();
    }).observe(menu, { childList: true });
  }

  const porId = (id) => document.getElementById(id);
  [
    ["buscadorPaises", "dropdownPaises", "selected-paises", "No se encontró ningún país", "totalPaises", "destinos para elegir"],
    ["buscadorPaisesMobile", "dropdownPaisesMobile", "selected-paises-mobile", "No se encontró ningún país", "totalPaisesMobile", "destinos para elegir"],
    ["buscadorRegion", "dropdownRegion", "selected-region", "No se encontró ninguna región"],
    ["buscadorNacPostulante", "dropdownNacPostulante", "selected-nacPostulante", "No se encontró ningún país"],
    ["buscadorArea", "dropdownArea", "selected-area", "No se encontró. Probá con otra palabra", "totalCarreras", "carreras y especialidades"],
    ["buscadorTipoBeca", "dropdownTipoBeca", "selected-tipoBeca", "No se encontró ningún tipo de beca"],
  ].forEach(([input, menu, elegidos, vacio, total, unidad]) =>
    iniciar({
      input: porId(input),
      menu: porId(menu),
      elegidos: porId(elegidos),
      total: total && porId(total),
      vacio,
      unidad,
    })
  );
})();
