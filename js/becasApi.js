// Pide la lista de becas una sola vez, apenas empieza a cargar la página.
// La usan el mapa (map.js) y las tarjetas con sus filtros (fetchBecas.js).
// Primero la copia rápida del sitio (api/becas.js); si falla, el servidor.
const pedirBecas = (url) =>
  fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error(`Error en la petición: ${response.status}`);
    }
    return response.json();
  });
const becasPromesa = pedirBecas("/api/becas").catch(() =>
  pedirBecas(CONFIG.API_URL_GET_BECAS)
);
becasPromesa.catch(() => {}); // cada uso maneja su propio error
