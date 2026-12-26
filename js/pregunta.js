// Encabezado de la home: total de becas abiertas y de países de destino
becasPromesa
  .then((todas) => {
    const abiertas = todas.filter(sigueAbierta);
    const paises = new Set(
      abiertas.flatMap((b) => [].concat(b.paisDestino)).filter(Boolean)
    );
    document.getElementById("dato-becas").textContent = abiertas.length;
    document.getElementById("dato-paises").textContent = paises.size;
  })
  .catch(() => {
    document.querySelector(".pregunta-datos").hidden = true;
  });
