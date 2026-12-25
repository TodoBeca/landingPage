// Buscador del filtro "país de destino" de la home.
// fetchBecas.js sigue armando la lista (un .dropdown-item por país, con su clic);
// acá solo se filtra lo que se ve, se maneja el teclado y se muestra el total.
(function () {
  const normalizar = (texto) =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  function iniciar(input, menu, elegidos, total) {
    let activo = null;

    const items = () => [...menu.querySelectorAll("a.dropdown-item")];
    const visibles = () => items().filter((item) => !item.hidden);

    const aviso = document.createElement("p");
    aviso.className = "buscador-aviso";
    aviso.textContent = "No se encontró ningún país";

    function marcar(item) {
      if (activo) activo.classList.remove("activo");
      activo = item || null;
      if (!activo) return;
      activo.classList.add("activo");
      activo.scrollIntoView({ block: "nearest" });
    }

    function filtrar() {
      const buscado = normalizar(input.value);
      const yaElegidos = [...elegidos.querySelectorAll("[data-pais]")].map(
        (badge) => badge.getAttribute("data-pais")
      );
      items().forEach((item) => {
        item.hidden =
          yaElegidos.includes(item.textContent) ||
          !normalizar(item.textContent).includes(buscado);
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
      const n = items().length;
      total.textContent = n
        ? `${n} ${n === 1 ? "país" : "países"} con becas disponibles`
        : "";
      if (menu.classList.contains("show")) filtrar();
    }).observe(menu, { childList: true });
  }

  const porId = (id) => document.getElementById(id);
  iniciar(
    porId("buscadorPaises"),
    porId("dropdownPaises"),
    porId("selected-paises"),
    porId("totalPaises")
  );
  iniciar(
    porId("buscadorPaisesMobile"),
    porId("dropdownPaisesMobile"),
    porId("selected-paises-mobile"),
    porId("totalPaisesMobile")
  );
})();
