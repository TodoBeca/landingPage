// Página de perfil. Lo que se guarda acá es lo que compara calculoMatch.js con cada beca.

// El orden de la página según la persona. Sin los datos completos: CV, datos y Favoritos
// (arriba de todo si ya guardó alguna). Con los datos completos: sus becas, Favoritos y los datos.
const perfilOrden = (function () {
  const $ = (id) => document.getElementById(id);
  let listo = false, guardadas = 0;
  function ordenar() {
    const orden = listo ? ["para-vos", "mis-postulaciones", "tus-datos", "perfil-cv"]
      : guardadas ? ["mis-postulaciones", "perfil-cv", "tus-datos"]
      : ["perfil-cv", "tus-datos", "mis-postulaciones"];
    const columna = $("para-vos").parentElement;
    const actual = [...columna.children].map((e) => e.id).filter((id) => orden.includes(id));
    if (actual.join() !== orden.join()) columna.append(...orden.map($));
  }
  return {
    estaba: false, // si ya tenía los datos completos al entrar
    datos: (si) => ((listo = si), ordenar()),
    favoritos: (n) => ((guardadas = n), ordenar()),
  };
})();

(function () {
  const $ = (id) => document.getElementById(id);
  const { avisar, irAIngresar } = sesionPerfil;
  let usuario = sesionPerfil.usuario;

  async function guardar(cambios) {
    const listo = await sesionPerfil.guardar(cambios);
    usuario = sesionPerfil.usuario;
    if (listo) mostrar();
    return listo;
  }

  // ---------- Listas: estudios, idiomas, exámenes y experiencia ----------

  const fecha = (e) =>
    [e.endMonth && MESES_PERFIL[e.endMonth - 1]?.toLowerCase(), e.endYear].filter(Boolean).join(" de ");

  const LISTAS = {
    estudios: {
      campo: "academicData",
      titulo: (e) => [e.degree, e.discipline].filter(Boolean).join(" en "),
      detalle: (e) =>
        [
          e.institution,
          e.endYear && `${terminado(e) ? "Terminado en" : "Termina en"} ${fecha(e)}`,
          e.average && `Promedio ${String(e.average).replace(".", ",")} sobre ${e.averageScale || 10}`,
        ],
      leer: (d) => ({
        ...d,
        endMonth: numero(d.endMonth),
        endYear: numero(d.endYear),
        average: numero(d.average),
        averageScale: numero(d.averageScale),
      }),
      revisar: (d) =>
        d.average && d.average > d.averageScale ? "El promedio no puede ser mayor que la escala." : "",
    },
    idiomas: {
      campo: "languages",
      titulo: (e) => e.language,
      detalle: (e) => [`Nivel ${e.level}`],
    },
    examenes: {
      campo: "exams",
      titulo: (e) => e.name,
      detalle: (e) => [e.score && `Resultado: ${e.score}`, e.year],
      leer: (d) => ({ ...d, year: numero(d.year) }),
    },
    experiencia: {
      campo: "experience",
      titulo: (e) => e.title,
      detalle: (e) => [e.kind, e.place, e.period, e.detail],
    },
  };

  function terminado(e) {
    return tituloTerminado(e);
  }

  function prepararLista(nombre) {
    const def = LISTAS[nombre];
    const caja = document.querySelector(`[data-lista="${nombre}"]`);
    const filas = caja.querySelector(".filas");
    const form = caja.querySelector("form");
    const abrir = caja.querySelector(".abrir");
    let editando = null;

    const cerrar = () => {
      form.reset();
      form.hidden = true;
      abrir.hidden = false;
      editando = null;
    };
    const mostrarForm = (dato, indice) => {
      form.reset();
      editando = indice ?? null;
      if (dato)
        [...form.elements].forEach((c) => {
          if (c.name && dato[c.name] != null) c.value = dato[c.name];
        });
      form.hidden = false;
      abrir.hidden = true;
      form.querySelector("input, select").focus();
    };
    abrir.addEventListener("click", () => mostrarForm());
    form.querySelector(".cancelar").addEventListener("click", cerrar);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let dato = Object.fromEntries(new FormData(form));
      Object.keys(dato).forEach((k) => (dato[k] = dato[k].trim()));
      if (def.leer) dato = def.leer(dato);
      const problema = def.revisar?.(dato);
      if (problema) return avisar(problema, true);
      const lista = [...(usuario[def.campo] || [])];
      // Al editar se conserva lo que este formulario no muestra
      if (editando === null) lista.push(dato);
      else lista[editando] = { ...lista[editando], ...dato };
      const boton = form.querySelector("[type=submit]");
      boton.disabled = true;
      if (await guardar({ [def.campo]: lista })) cerrar();
      boton.disabled = false;
    });

    def.pintar = () => {
      const lista = usuario[def.campo] || [];
      filas.innerHTML = "";
      lista.forEach((dato, i) => {
        const fila = document.createElement("div");
        fila.className = "fila";
        fila.innerHTML =
          '<div><strong></strong><span></span></div><button type="button" class="enlace">Editar</button><button type="button" class="enlace">Borrar</button>';
        fila.querySelector("strong").textContent = def.titulo(dato) || "Sin nombre";
        fila.querySelector("span").textContent = def.detalle(dato).filter(Boolean).join(" · ");
        const [editar, borrar] = fila.querySelectorAll("button");
        editar.addEventListener("click", () => mostrarForm(dato, i));
        borrar.addEventListener("click", async () => {
          if (!confirm(`¿Borrar "${def.titulo(dato)}"?`)) return;
          cerrar();
          await guardar({ [def.campo]: lista.filter((_, j) => j !== i) });
        });
        filas.appendChild(fila);
      });
      if (!form.hidden) return;
      abrir.textContent = lista.length ? abrir.dataset.otro : abrir.dataset.primero;
    };
  }

  // ---------- Qué falta ----------

  function faltantes() {
    const p = usuario.personalData || {};
    const datos = [!p.birthDate && "tu fecha de nacimiento", !p.nationality && "tu nacionalidad"].filter(Boolean);
    return {
      datos: datos.length > 1 ? "Faltan 2 datos" : datos.length ? `Falta ${datos[0]}` : "",
      estudios: !usuario.academicData?.length
        ? "Falta agregar un título"
        : usuario.academicData.some((e) => !e.degree || !e.endYear)
        ? "Falta un dato"
        : "",
      idiomas: !usuario.languages?.length ? "Falta agregar un idioma" : "",
    };
  }

  function ponerEstado(parte, texto, clase) {
    const chip = document.querySelector(`#parte-${parte} .estado`);
    chip.textContent = texto;
    chip.className = `estado ${clase || ""}`;
  }

  const saludo = (texto) => {
    const nombre = (usuario.personalData?.firstName || "").trim().split(" ")[0];
    $("perfil-titulo").textContent = nombre ? `Hola, ${nombre}` : "Tu perfil";
    $("perfil-bajada").textContent = texto;
  };

  async function mostrarResultado(completas) {
    const caja = $("perfil-resultado");
    const zona = $("para-vos");
    const listo = completas === 3;
    caja.hidden = listo;
    zona.hidden = !listo;
    perfilOrden.datos(listo);
    $("datos-titulo").textContent = listo ? "Tus datos" : "Para saber qué becas podés pedir";
    $("datos-titulo").nextElementSibling.textContent = listo
      ? "Mantenelos al día: con esto te decimos en qué becas cumplís."
      : "Edad, nacionalidad, título e idioma: es lo que piden casi todas.";
    $("perfil-cv").querySelector("strong").textContent = listo ? "¿Tenés un CV más nuevo?" : "Completalo con tu CV o tu LinkedIn";
    $("perfil-cv").querySelector("small").textContent = listo ? "Subilo y actualizamos tus datos." : "Lo leemos y llenamos los datos por vos.";
    if (!listo) {
      saludo("Completá tres partes y te decimos en qué becas cumplís los requisitos.");
      caja.innerHTML = `<div class="perfil-barra"><i style="width:${Math.round((completas / 3) * 100)}%"></i></div>
        <strong>${completas} de 3 partes listas</strong>
        <p>Cuando termines, acá ves tus becas.</p>`;
      return;
    }
    let todas;
    try {
      todas = await becasPromesa;
    } catch {
      saludo("Tu perfil está listo para comparar con las becas.");
      zona.hidden = true;
      return;
    }
    mostrarBecas(todas.filter((b) => sigueAbierta(b) && evaluarRequisitos(usuario, b).estado === "si"));
  }

  // Primero las que van con lo que busca y, entre esas, las que cierran antes
  function mostrarBecas(cumple) {
    const n = cumple.length;
    const busca = tieneBusqueda(usuario);
    const orden = cumple
      .map((beca) => ({ beca, interes: (busca && interesBeca(usuario, beca)) || 9 }))
      .sort((a, b) => a.interes - b.interes || (a.beca.fechaFinAplicacion || "9").localeCompare(b.beca.fechaFinAplicacion || "9"));
    const justas = orden.filter((v) => v.interes < 9).length;
    saludo(
      !n ? "Hoy no hay ninguna beca abierta que puedas pedir con estos datos."
      : n === 1 ? "Hoy cumplís los requisitos de 1 beca abierta."
      : `Hoy cumplís los requisitos de ${n} becas abiertas.`
    );
    const texto = $("para-vos").querySelector("p");
    if (!n) texto.textContent = "Hablemos y vemos cómo prepararte para la próxima.";
    else if (!busca) {
      texto.textContent = "Las que cierran antes. ";
      const contar = Object.assign(document.createElement("button"), { type: "button", className: "enlace", textContent: "Contanos qué buscás" });
      contar.onclick = () => abrirParte("busqueda");
      texto.append(contar, " y te mostramos primero las que van con vos.");
    } else
      texto.textContent = !justas
        ? "Hoy no hay ninguna justo de lo que buscás, pero cumplís los requisitos de estas."
        : justas === 1 ? "1 va con lo que buscás. La ves primero." : `${justas} van con lo que buscás. Las ves primero.`;
    $("para-vos").querySelector(".lista").replaceChildren(...orden.slice(0, 4).map(({ beca }) => tarjeta(beca)));
    const boton = $("para-vos").querySelector(".servicio-boton");
    boton.parentElement.hidden = n > 0 && n <= 4;
    boton.textContent = n ? `Ver las ${n}` : "Quiero asesoramiento";
    boton.onclick = () => {
      if (n) sessionStorage.setItem("verCumplo", "1");
      window.location.href = n ? "/index.html" : "/asesoramiento.html";
    };
  }

  function tarjeta(beca) {
    const caja = document.createElement("div");
    caja.className = "beca-para-vos";
    const a = document.createElement("a");
    a.className = "resultado-beca";
    a.href = beca.slug ? `/${beca.slug}` : `/templateBeca.html?id=${encodeURIComponent(beca._id)}`;
    a.innerHTML = "<strong></strong><small></small>";
    a.firstChild.textContent = beca.nombreBeca;
    const paises = [...new Set([].concat(beca.paisDestino || []))];
    const donde = esTodaEuropa(beca) ? "Europa" : paises.length > 2 ? `${paises.length} países` : paises.join(" y ");
    a.lastChild.textContent = [beca.tipoBeca, donde].filter(Boolean).join(" · ");
    const cierre = beca.fechaFinAplicacion?.slice(0, 10);
    if (cierre) {
      const n = postulaciones.dias(cierre);
      a.append(Object.assign(document.createElement("em"), { className: `estado ${n <= 14 ? "falta" : "listo"}`, textContent: postulaciones.enPalabras(n) }));
    }
    caja.append(a);
    corazones.poner(caja, beca);
    return caja;
  }

  function mostrar() {
    const p = usuario.personalData || {};
    $("perfil-nombre").textContent = [p.firstName, p.lastName].filter(Boolean).join(" ");
    $("perfil-email").textContent = usuario.email;
    const foto = $("perfil-imagen");
    foto.hidden = !usuario.imagen;
    if (usuario.imagen) foto.src = usuario.imagen;
    $("perfil-iniciales").hidden = !!usuario.imagen;
    $("perfil-iniciales").textContent = `${(p.firstName || "")[0] || ""}${(p.lastName || "")[0] || ""}`.toUpperCase();

    Object.values(LISTAS).forEach((l) => l.pintar());
    const f = faltantes();
    Object.entries(f).forEach(([parte, falta]) =>
      ponerEstado(parte, falta || "Listo", falta ? "falta" : "listo")
    );
    const s = usuario.scholarshipProfile || {};
    const r = usuario.socialMedia || {};
    const algo = (...v) => v.some(Boolean);
    const opcional = (parte, hay) => ponerEstado(parte, hay ? "Listo" : "Opcional", hay ? "listo" : "");
    ponerEstado("busqueda", tieneBusqueda(usuario) ? "Listo" : "Para elegirte mejor", tieneBusqueda(usuario) ? "listo" : "");
    opcional("documentos", algo(s.recommendationLetters, s.homeUniversitySupport, s.destinationAdmission, s.economicVulnerability));
    opcional("experiencia", usuario.experience?.length);
    opcional("redes", algo(r.linkedin, r.web, r.orcid, r.instagram, r.twitter, s.motivation));
    const sumados = ["documentos", "experiencia", "redes"].filter((x) => $(`parte-${x}`).querySelector(".estado").textContent === "Listo").length;
    const grupo = document.querySelector("#grupo-destacarte > summary .estado");
    grupo.textContent = sumados ? `${sumados} de 3` : "Opcional";
    grupo.classList.toggle("listo", sumados === 3);
    mostrarResultado(Object.values(f).filter((x) => !x).length);
    return f;
  }

  // ---------- Formularios simples ----------

  // Los nombres de los campos son la ruta del dato: "personalData.firstName"
  function cargar(form) {
    [...form.elements].forEach((c) => {
      if (!c.name) return;
      const [grupo, campo] = c.name.split(".");
      const valor = usuario[grupo]?.[campo];
      if (c.type === "checkbox") c.checked = !!valor;
      else if (c.type === "date") c.value = valor ? String(valor).slice(0, 10) : "";
      else c.value = (Array.isArray(valor) ? valor[0] : valor) ?? "";
    });
  }

  function leerForm(form) {
    const cambios = {};
    [...form.elements].forEach((c) => {
      if (!c.name) return;
      const [grupo, campo] = c.name.split(".");
      cambios[grupo] = cambios[grupo] || { ...(usuario[grupo] || {}) };
      cambios[grupo][campo] = c.type === "checkbox" ? c.checked : c.value.trim();
    });
    return cambios;
  }

  function seguir(desde) {
    const orden = ["datos", "estudios", "idiomas", "busqueda", "documentos", "experiencia", "redes"];
    const f = faltantes();
    const actual = orden.indexOf(desde);
    const recien = !perfilOrden.estaba && !Object.values(f).some(Boolean);
    perfilOrden.estaba = perfilOrden.estaba || recien;
    const proxima = orden.find((o) => f[o]) || orden[actual + 1];
    $(`parte-${desde}`).open = false;
    // Recién completó las tres partes: arriba están sus becas
    if (!proxima || recien) return window.scrollTo({ top: 0, behavior: "smooth" });
    abrirParte(proxima);
  }

  function abrirParte(nombre) {
    const parte = $(`parte-${nombre}`);
    parte.open = true;
    const grupo = parte.parentElement.closest("details");
    if (grupo) grupo.open = true;
    const arriba = parte.getBoundingClientRect().top + window.pageYOffset - 110;
    window.scrollTo({ top: arriba, behavior: "smooth" });
  }

  function prepararFormularios() {
    ["datos", "documentos", "redes"].forEach((parte) => {
      const form = document.querySelector(`#parte-${parte} form`);
      cargar(form);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const cambios = leerForm(form);
        const p = cambios.personalData;
        if (p) {
          const nacionalidad = paisDeLista(p.nationality);
          if (!nacionalidad) return avisar("Elegí tu nacionalidad de la lista.", true);
          p.nationality = nacionalidad;
          const otra = p.additionalCitizenship;
          if (otra && !paisDeLista(otra)) return avisar("Elegí tu otra nacionalidad de la lista, o dejala vacía.", true);
          p.residenceCountry = paisDeLista(p.residenceCountry) || p.residenceCountry;
          p.additionalCitizenship = otra ? [paisDeLista(otra)] : [];
        }
        const boton = form.querySelector("[type=submit]");
        boton.disabled = true;
        if (await guardar(cambios)) {
          cargar(form);
          seguir(parte);
        }
        boton.disabled = false;
      });
    });
    document.querySelectorAll("[data-seguir]").forEach((b) =>
      b.addEventListener("click", () => seguir(b.dataset.seguir))
    );
  }

  function prepararBusqueda() {
    const busqueda = crearBusqueda($("busqueda"), usuario);
    const boton = document.querySelector("#parte-busqueda .servicio-boton");
    boton.addEventListener("click", async () => {
      boton.disabled = true;
      const cambios = { scholarshipProfile: { ...(usuario.scholarshipProfile || {}), ...busqueda.leer() } };
      if (await guardar(cambios)) seguir("busqueda");
      boton.disabled = false;
    });
  }

  function prepararFoto() {
    $("perfil-archivo").addEventListener("change", async (e) => {
      const archivo = e.target.files[0];
      if (!archivo) return;
      if (!archivo.type.startsWith("image/")) return avisar("Elegí un archivo de imagen.", true);
      if (archivo.size > 5 * 1024 * 1024) return avisar("La imagen no puede pesar más de 5 MB.", true);
      try {
        const datos = new FormData();
        datos.append("file", archivo);
        datos.append("upload_preset", "Beca_Perfiles");
        const r = await fetch("https://api.cloudinary.com/v1_1/didtocmoz/image/upload", { method: "POST", body: datos });
        if (!r.ok) throw new Error();
        await guardar({ imagen: (await r.json()).secure_url });
      } catch {
        avisar("No pudimos subir la foto. Probá de nuevo.", true);
      }
    });
  }

  // El cambio de la política de privacidad se avisa antes de que empiece a valer. Sacarlo en abril de 2027.
  function avisarPrivacidad() {
    const CLAVE = "privacidad-2027-01";
    const aviso = $("aviso-privacidad");
    try {
      aviso.hidden = !!localStorage.getItem(CLAVE);
    } catch {
      aviso.hidden = false;
    }
    aviso.querySelector("button").onclick = () => {
      aviso.hidden = true;
      try {
        localStorage.setItem(CLAVE, "1");
      } catch {}
    };
  }

  // Sugerencias de universidades: la lista se baja una sola vez, al empezar a escribir
  function prepararUniversidades() {
    const input = document.querySelector('[data-lista="estudios"] [name="institution"]');
    let lista;
    input.addEventListener("input", async () => {
      lista = lista || fetch(CONFIG.API_URL_UNIVERSITIES).then((r) => r.json()).catch(() => []);
      const buscado = normalizar(input.value);
      const nombres = buscado.length < 3 ? [] : (await lista).map((u) => u.name).filter((n) => normalizar(n).includes(buscado));
      $("universidades").replaceChildren(...[...new Set(nombres)].slice(0, 12).map((n) => new Option(n, n)));
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (!sesionPerfil.abierta()) return irAIngresar();
    $("paises").replaceChildren(...PAISES_PERFIL.map((p) => new Option(p, p)));
    document.querySelectorAll('[name="endMonth"]').forEach((s) => MESES_PERFIL.forEach((m, i) => s.add(new Option(m, i + 1))));

    if (!(await sesionPerfil.traer())) return;
    usuario = sesionPerfil.usuario;
    Object.keys(LISTAS).forEach(prepararLista);
    prepararFormularios();
    prepararBusqueda();
    prepararFoto();
    prepararUniversidades();
    const f = mostrar();
    const primera = Object.keys(f).find((k) => f[k]);
    if (primera) $(`parte-${primera}`).open = true;
    perfilOrden.estaba = !primera;
    avisarPrivacidad();
    $("perfil").hidden = false;
  });
})();
