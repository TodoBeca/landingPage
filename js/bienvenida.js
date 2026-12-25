// Encabezado de la home: muestra países que tienen becas abiertas, uno tras
// otro, y el total de becas y países. Al tocar el país se filtra el listado.
(function () {
  const boton = document.getElementById("pais-rotativo");
  const datos = document.getElementById("bienvenida-datos");
  if (!boton || !datos) return;

  const PREFERIDOS = [
    "Japón", "España", "Canadá", "Alemania", "Estados Unidos", "Francia",
    "Corea del Sur", "Italia", "Australia", "Reino Unido", "Nueva Zelanda",
    "Suiza", "Brasil", "Suecia",
  ];
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pausa = false;

  function irAlListado() {
    const pais = boton.dataset.destino;
    if (!pais) {
      document.getElementById("site-section").scrollIntoView({ behavior: "smooth" });
      return;
    }
    // En pantallas chicas el filtro visible es otro
    const celular = document.getElementById("buscadorPaisesMobile").offsetParent;
    if (celular) {
      const elegidos = document.getElementById("selected-paises-mobile");
      elegidos.innerHTML = "";
      agregarBadge(pais, elegidos, "pais");
      elegidos.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      filtrarPorPaisDesdeMapa(pais);
    }
  }
  boton.addEventListener("click", irAlListado);
  ["mouseenter", "focus"].forEach((e) => boton.addEventListener(e, () => (pausa = true)));
  ["mouseleave", "blur"].forEach((e) => boton.addEventListener(e, () => (pausa = false)));

  becasPromesa
    .then((todas) => {
      const hoy = new Date().toISOString().split("T")[0];
      const abiertas = todas.filter(
        (b) => !b.fechaFinAplicacion || b.fechaFinAplicacion.slice(0, 10) >= hoy
      );
      const paises = new Set(
        abiertas.flatMap((b) => [].concat(b.paisDestino)).filter(Boolean)
      );
      if (!abiertas.length) return;
      datos.innerHTML = `<strong>${abiertas.length} becas abiertas</strong> en <strong>${paises.size} países</strong>, en un solo lugar.`;

      const lista = PREFERIDOS.filter((p) => paises.has(p));
      if (!lista.length) return;
      let i = 0;
      const mostrar = () => {
        boton.textContent = lista[i];
        boton.dataset.destino = lista[i];
        i = (i + 1) % lista.length;
      };
      if (quieto) return;
      setInterval(() => {
        if (pausa || document.hidden) return;
        boton.classList.add("cambia");
        setTimeout(() => {
          mostrar();
          boton.classList.remove("cambia");
        }, 250);
      }, 2600);
    })
    .catch(() => {}); // sin datos, queda el texto general
})();
