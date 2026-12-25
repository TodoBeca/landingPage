// Encabezado de la home: total de becas abiertas y de países de destino
becasPromesa
  .then((todas) => {
    const hoy = new Date().toISOString().split("T")[0];
    const abiertas = todas.filter(
      (b) => !b.fechaFinAplicacion || b.fechaFinAplicacion.slice(0, 10) >= hoy
    );
    const paises = new Set(
      abiertas.flatMap((b) => [].concat(b.paisDestino)).filter(Boolean)
    );
    document.getElementById("dato-becas").textContent = abiertas.length;
    document.getElementById("dato-paises").textContent = paises.size;
  })
  .catch(() => {
    document.querySelector(".pregunta-datos").hidden = true;
  });
