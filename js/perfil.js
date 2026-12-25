// Página de perfil. Lo que se guarda acá es lo que compara calculoMatch.js con cada beca.
(function () {
  const $ = (id) => document.getElementById(id);
  const almacen = localStorage.getItem("usuario") ? localStorage : sessionStorage;
  const token = () => localStorage.getItem("token") || sessionStorage.getItem("token");
  let usuario = JSON.parse(almacen.getItem("usuario") || "null");

  const PAISES =
    "Albania|Alemania|Andorra|Antigua y Barbuda|Argentina|Armenia|Austria|Azerbaiyán|Bahamas|Barbados|Bélgica|Belice|Bielorrusia|Bolivia|Bosnia y Herzegovina|Brasil|Bulgaria|Canadá|Chile|Chipre|Ciudad del Vaticano|Colombia|Costa Rica|Croacia|Cuba|Dinamarca|Dominica|Ecuador|El Salvador|Eslovaquia|Eslovenia|España|Estados Unidos|Estonia|Finlandia|Francia|Georgia|Granada|Grecia|Guatemala|Guinea Ecuatorial|Haití|Honduras|Hungría|Irlanda|Islandia|Italia|Jamaica|Kazajistán|Kosovo|Letonia|Liechtenstein|Lituania|Luxemburgo|Macedonia del Norte|Malta|México|Moldavia|Mónaco|Montenegro|Nicaragua|Noruega|Países Bajos|Panamá|Paraguay|Perú|Polonia|Portugal|Reino Unido|República Checa|República Dominicana|Rumania|Rusia|San Cristóbal y Nieves|San Marino|San Vicente y las Granadinas|Santa Lucía|Santo Tomé y Príncipe|Serbia|Suecia|Suiza|Trinidad y Tobago|Turquía|Ucrania|Uruguay|Venezuela".split("|");
  const MESES = "Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre".split("|");

  const normalizar = (t) =>
    (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const paisDeLista = (t) => PAISES.find((p) => normalizar(p) === normalizar(t));
  const numero = (v) => {
    const n = parseFloat(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : undefined;
  };

  function avisar(texto, mal) {
    const aviso = $("perfil-aviso");
    aviso.textContent = texto;
    aviso.classList.toggle("mal", !!mal);
    aviso.hidden = false;
    clearTimeout(avisar.reloj);
    avisar.reloj = setTimeout(() => (aviso.hidden = true), mal ? 6000 : 2600);
  }

  function irAIngresar() {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem("usuario");
      s.removeItem("token");
    });
    window.location.href = "/login.html";
  }

  async function pedir(url, opciones) {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
    });
    if (respuesta.status === 401) {
      avisar("Tu sesión venció. Volvé a iniciar sesión.", true);
      setTimeout(irAIngresar, 1800);
      throw new Error("sesion");
    }
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    return respuesta.json();
  }

  function recordar(datos) {
    const { password, resetToken, resetTokenExpiration, verificationToken, ...resto } = datos;
    usuario = { ...usuario, ...resto };
    almacen.setItem("usuario", JSON.stringify(usuario));
  }

  async function guardar(cambios) {
    try {
      recordar(
        await pedir(`${CONFIG.API_URL_UPDATE_USER}/${usuario._id}`, {
          method: "PUT",
          body: JSON.stringify({ ...cambios, userEmail: usuario.email }),
        })
      );
      avisar("Guardado");
      mostrar();
      return true;
    } catch (error) {
      if (error.message !== "sesion") avisar("No pudimos guardar los cambios. Probá de nuevo.", true);
      return false;
    }
  }

  // ---------- Listas: estudios, idiomas, exámenes y experiencia ----------

  const fecha = (e) =>
    [e.endMonth && MESES[e.endMonth - 1]?.toLowerCase(), e.endYear].filter(Boolean).join(" de ");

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

  async function mostrarResultado(completas) {
    const caja = $("perfil-resultado");
    if (completas < 3) {
      caja.innerHTML = `<div class="perfil-barra"><i style="width:${Math.round((completas / 3) * 100)}%"></i></div>
        <strong>${completas} de 3 partes listas</strong>
        <p>Cuando termines, te decimos en qué becas cumplís los requisitos.</p>`;
      return;
    }
    let todas;
    try {
      todas = await becasPromesa;
    } catch {
      caja.innerHTML = "<p>Tu perfil ya está listo para comparar con las becas.</p>";
      return;
    }
    const hoy = new Date().toISOString().slice(0, 10);
    const n = todas.filter(
      (b) =>
        (!b.fechaFinAplicacion || b.fechaFinAplicacion.slice(0, 10) >= hoy) &&
        evaluarRequisitos(usuario, b).estado === "si"
    ).length;
    caja.innerHTML = `<b>${n}</b><p>${
      n === 1 ? "beca abierta donde cumplís" : "becas abiertas donde cumplís"
    } los requisitos</p><button type="button" class="servicio-boton">Verlas</button>`;
    caja.querySelector("button").addEventListener("click", () => {
      sessionStorage.setItem("verCumplo", "1");
      window.location.href = "/index.html";
    });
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
    opcional("documentos", algo(s.recommendationLetters, s.homeUniversitySupport, s.destinationAdmission, s.economicVulnerability));
    opcional("experiencia", usuario.experience?.length);
    opcional("redes", algo(r.linkedin, r.web, r.orcid, r.instagram, r.twitter, s.motivation));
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
    const orden = ["datos", "estudios", "idiomas", "documentos", "experiencia", "redes"];
    const f = faltantes();
    const actual = orden.indexOf(desde);
    const proxima = orden.find((o) => f[o]) || orden[actual + 1];
    $(`parte-${desde}`).open = false;
    if (!proxima) return window.scrollTo({ top: 0, behavior: "smooth" });
    const parte = $(`parte-${proxima}`);
    parte.open = true;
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
    if (!usuario || !token()) return irAIngresar();
    $("paises").replaceChildren(...PAISES.map((p) => new Option(p, p)));
    document.querySelectorAll('[name="endMonth"]').forEach((s) => MESES.forEach((m, i) => s.add(new Option(m, i + 1))));

    try {
      recordar(
        await pedir(`${CONFIG.API_URL_GET_USER}?userEmail=${encodeURIComponent(usuario.email)}&t=${Date.now()}`)
      );
    } catch (error) {
      if (error.message === "sesion") return;
      avisar("No pudimos traer tus últimos datos. Puede que veas información vieja.", true);
    }
    Object.keys(LISTAS).forEach(prepararLista);
    prepararFormularios();
    prepararFoto();
    prepararUniversidades();
    const f = mostrar();
    const primera = Object.keys(f).find((k) => f[k]);
    if (primera) $(`parte-${primera}`).open = true;
    $("perfil").hidden = false;
  });
})();
