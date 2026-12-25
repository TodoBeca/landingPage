// En el celular los filtros quedan plegados para que las becas estén cerca
(function () {
  const boton = document.getElementById("mas-filtros");
  const extra = document.getElementById("filtros-extra");
  boton.addEventListener("click", () => {
    const abierto = extra.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
    boton.textContent = abierto ? "Menos filtros" : "Más filtros";
  });
})();
