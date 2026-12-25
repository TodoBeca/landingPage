// Pide la lista de becas una sola vez, apenas empieza a cargar la página.
// La usan el mapa (map.js) y las tarjetas con sus filtros (fetchBecas.js).
const becasPromesa = fetch(CONFIG.API_URL_GET_BECAS).then((response) => {
  if (!response.ok) {
    throw new Error(`Error en la petición: ${response.status}`);
  }
  return response.json();
});
becasPromesa.catch(() => {}); // cada uso maneja su propio error
