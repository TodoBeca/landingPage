// Recorrido para completar el perfil: subir el CV, revisar, contestar lo que falta y qué busca.
// Se guarda al terminar cada paso, así nadie pierde lo que ya hizo.
(async function () {
  const $ = (id) => document.getElementById(id);
  const { avisar, irAIngresar, guardar, pedir } = sesionPerfil;
  if (!sesionPerfil.abierta()) return irAIngresar();
  const yo = () => sesionPerfil.usuario;

  const PASOS = { subir: 8, leyendo: 20, revisar: 35, falta: 60, busco: 80, resultado: 100 };
  let idiomasPorConfirmar = [];
  // Lo que se deduce del CV: se propone ya completado, y se guarda recién cuando la persona lo confirma
  let pistas = { finales: [] };
  const SEGUN_CV = '<em class="segun-cv">Según tu CV. Corregilo si no es así.</em>';

  function ir(paso) {
    Object.keys(PASOS).forEach((p) => ($(`paso-${p}`).hidden = p !== paso));
    $("avance").style.width = `${PASOS[paso]}%`;
    $("perfil-aviso").hidden = true;
    window.scrollTo(0, 0);
    $(`paso-${paso}`).querySelector("h1").focus({ preventScroll: true });
  }

  async function conBoton(boton, tarea) {
    boton.disabled = true;
    try {
      return await tarea();
    } finally {
      boton.disabled = false;
    }
  }

  // ---------- 1. Subir ----------

  const PROBLEMAS = {
    tipo: "Ese archivo no lo podemos leer. Tiene que ser un PDF o un Word (.docx).",
    grande: "El archivo pesa más de 10 MB. Probá con uno más liviano.",
    clave: "El PDF tiene contraseña. Sacásela y volvé a probar.",
    sin_texto: "Tu CV parece una imagen o una foto, y así no podemos leerlo. Probá con el archivo original, o completalo a mano.",
    archivo: "No pudimos abrir el archivo. Probá con otro, o completalo a mano.",
    no_es_cv: "Ese archivo no parece un CV. Fijate si elegiste el correcto.",
    limite: "Ya leímos varios archivos tuyos hoy. Completalo a mano o probá mañana.",
  };

  async function subir(archivo) {
    $("problema").textContent = "";
    ir("leyendo");
    const relojes = [
      setTimeout(() => ($("leyendo-texto").textContent = "Estamos ordenando tus estudios, idiomas y experiencia."), 5000),
      setTimeout(() => ($("leyendo-texto").textContent = "Está tardando un poco más de lo normal. Ya casi."), 20000),
    ];
    try {
      const texto = await leerArchivo(archivo);
      const leer = () => pedir(CONFIG.API_URL_LEER_CV, { method: "POST", body: JSON.stringify({ texto }) });
      const datos = await leer().catch(async (error) => {
        // Sin código no contestó el lector: el servidor se estaba reiniciando o se cortó la conexión. Se prueba una vez más.
        if (error.codigo || error.message === "sesion") throw error;
        await new Promise((listo) => setTimeout(listo, 6000));
        return leer();
      });
      revisar(datos);
    } catch (error) {
      if (error.message === "sesion") return;
      console.error("Leer CV:", error);
      $("problema").textContent =
        PROBLEMAS[error.codigo] || PROBLEMAS[error.message] || "No pudimos leer tu CV en este momento. Probá de nuevo, o completalo a mano.";
      ir("subir");
    } finally {
      relojes.forEach(clearTimeout);
      $("leyendo-texto").textContent = "Suele tardar unos segundos.";
      $("archivo").value = "";
    }
  }
  $("archivo").addEventListener("change", (e) => e.target.files[0] && subir(e.target.files[0]));
  const zona = $("zona");
  ["dragover", "dragleave", "drop"].forEach((tipo) =>
    zona.addEventListener(tipo, (e) => {
      e.preventDefault();
      zona.classList.toggle("encima", tipo === "dragover");
      if (tipo === "drop" && e.dataTransfer.files[0]) subir(e.dataTransfer.files[0]);
    })
  );
  $("a-mano").addEventListener("click", () => pasoFalta());

  // ---------- 2. Revisar ----------

  const mismo = (a, b) => normalizar(a) === normalizar(b);
  const YA_ESTA = {
    academicData: (a, b) => a.degree === b.degree && (mismo(a.discipline, b.discipline) || (a.institution && mismo(a.institution, b.institution))),
    languages: (a, b) => a.language === b.language,
    exams: (a, b) => mismo(a.name, b.name),
    experience: (a, b) => mismo(a.title, b.title) && mismo(a.place, b.place),
  };
  const GRUPOS = [
    ["academicData", "Estudios", (e) => [nombreEstudio(e), [e.institution, e.endYear, e.average && nota(e)]]],
    ["languages", "Idiomas", (e) => [e.language, [e.seguro ? `Nivel ${e.level}` : "El nivel te lo preguntamos ahora"]]],
    ["exams", "Exámenes", (e) => [e.name, [e.score && `Resultado: ${e.score}`, e.year]]],
    ["experience", "Experiencia", (e) => [e.title, [e.kind, e.place, e.period]]],
  ];
  const SUELTOS = [
    ["personalData", "birthDate", "Fecha de nacimiento", (v) => v.split("-").reverse().join("/")],
    ["personalData", "nationality", "Nacionalidad"],
    ["personalData", "currentCity", "Ciudad"],
    ["personalData", "phone", "Teléfono"],
    ["socialMedia", "linkedin", "LinkedIn"],
    ["socialMedia", "web", "Página o portfolio"],
    ["socialMedia", "orcid", "ORCID"],
  ];

  const nota = (e) => `Promedio ${String(e.average).replace(".", ",")} sobre ${e.averageScale}`;
  const nombreEstudio = (e) => [e.degree, e.discipline].filter(Boolean).join(" en ");

  // Datos del CV que le faltan a un estudio que ya está en el perfil
  function loQueLeFalta(tengo, nuevo) {
    const suma = {};
    if (!tengo.average && nuevo.average) Object.assign(suma, { average: nuevo.average, averageScale: nuevo.averageScale });
    if (!tengo.institution && nuevo.institution) suma.institution = nuevo.institution;
    if (!tengo.endYear && nuevo.endYear) Object.assign(suma, { endYear: nuevo.endYear, endMonth: nuevo.endMonth || 12 });
    return Object.keys(suma).length ? suma : null;
  }

  function renglon(titulo, detalle) {
    const label = document.createElement("label");
    label.className = "hallado";
    label.innerHTML = '<input type="checkbox" checked /><span><strong></strong><small></small></span>';
    label.querySelector("strong").textContent = titulo;
    label.querySelector("small").textContent = detalle;
    return label;
  }

  function revisar(datos) {
    const caja = $("hallazgos");
    caja.replaceChildren();
    const elegibles = [];
    const agregarGrupo = (titulo, filas) => {
      if (!filas.length) return;
      const h = document.createElement("h2");
      h.textContent = titulo;
      caja.append(h, ...filas.map((f) => f.label));
      elegibles.push(...filas);
    };

    // La nacionalidad solo sirve si está en la lista del sitio
    datos.personalData.nationality = paisDeLista(datos.personalData.nationality);
    pistas = {
      nationality: paisDeLista(datos.personalData.nationalityProbable),
      finales: datos.academicData.filter((e) => e.endYearProbable).map((e) => ({ ...e })),
    };
    datos.academicData.forEach((e) => delete e.endYearProbable);
    GRUPOS.forEach(([campo, titulo, ver]) => {
      const nuevos = datos[campo].filter((d) => !(yo()[campo] || []).some((x) => YA_ESTA[campo](x, d)));
      const filas = nuevos.map((dato) => {
        const [t, d] = ver(dato);
        return { campo, dato, label: renglon(t, d.filter(Boolean).join(" · ")) };
      });
      // Lo que ya está en el perfil no se repite: se completa o, si el nivel del idioma cambió, se ofrece corregirlo
      (yo()[campo] || []).forEach((tengo, i) => {
        const nuevo = datos[campo].find((d) => YA_ESTA[campo](tengo, d));
        const suma = nuevo && campo === "academicData" && loQueLeFalta(tengo, nuevo);
        if (suma)
          filas.push({ campo, i, suma, label: renglon(nombreEstudio(tengo), `Agregar: ${[suma.average && nota(suma), suma.institution, suma.endYear].filter(Boolean).join(" · ")}`) });
        if (nuevo && campo === "languages" && nuevo.level && tengo.level && nuevo.level !== tengo.level) {
          const label = renglon(tengo.language, `En tu perfil dice ${tengo.level}. Cambiar a ${nuevo.level}, según tu CV`);
          label.classList.add("a-elegir");
          label.querySelector("input").checked = false;
          filas.push({ campo, i, suma: { level: nuevo.level }, label });
        }
      });
      agregarGrupo(titulo, filas);
    });
    agregarGrupo("Tus datos", SUELTOS.filter(([g, c]) => datos[g][c] && !yo()[g]?.[c]).map(([grupo, clave, titulo, formato]) => ({
      grupo, clave, label: renglon(formato ? formato(datos[grupo][clave]) : datos[grupo][clave], titulo),
    })));

    if (!elegibles.length) {
      pasoFalta();
      return avisar("No encontramos datos nuevos en ese archivo.");
    }
    $("revisar-seguir").onclick = (e) =>
      conBoton(e.currentTarget, async () => {
        const si = elegibles.filter((x) => x.label.querySelector("input").checked);
        const cambios = {};
        si.forEach(({ campo, dato, grupo, clave, i, suma }) => {
          if (suma) {
            cambios[campo] = cambios[campo] || [...(yo()[campo] || [])];
            cambios[campo][i] = { ...cambios[campo][i], ...suma };
            return;
          }
          if (grupo) {
            cambios[grupo] = cambios[grupo] || { ...(yo()[grupo] || {}) };
            cambios[grupo][clave] = datos[grupo][clave];
            if (clave === "phone" && datos[grupo].paisCode) cambios[grupo].paisCode = datos[grupo].paisCode;
            return;
          }
          if (campo === "languages" && !dato.seguro) return;
          const { seguro, ...limpio } = dato;
          (cambios[campo] = cambios[campo] || [...(yo()[campo] || [])]).push(limpio);
        });
        idiomasPorConfirmar = si.filter((x) => x.campo === "languages" && x.dato && !x.dato.seguro).map((x) => x.dato);
        if (!Object.keys(cambios).length || (await guardar(cambios, true))) pasoFalta();
      });
    ir("revisar");
  }

  // ---------- 3. Lo que falta ----------

  const TITULOS = [["Secundario", "Secundario"], ["Grado", "Grado o licenciatura"], ["Posgrado", "Posgrado o especialización"], ["Maestría", "Maestría"], ["Doctorado", "Doctorado"], ["Posdoctorado", "Posdoctorado"]];
  const NIVELES = [["A1", "Muy básico (A1)"], ["A2", "Básico (A2)"], ["B1", "Intermedio (B1)"], ["B2", "Intermedio alto (B2)"], ["C1", "Avanzado (C1)"], ["C2", "Nativo o casi (C2)"]];
  const IDIOMAS = "Portugués|Francés|Alemán|Italiano|Chino Mandarín|Japonés|Coreano|Ruso|Árabe|Neerlandés|Turco|Hindi|Bengalí|Urdu|Panyabí|Persa|Tamil|Vietnamita".split("|");
  const opciones = (lista, vacia) =>
    (vacia ? `<option value="">${vacia}</option>` : "") + lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  const mesYAnio = `<span class="juntos"><select class="form-control" name="endMonth" aria-label="Mes" required>${opciones(MESES_PERFIL.map((m, i) => [i + 1, m]), "Mes")}</select>
    <input type="number" class="form-control" name="endYear" min="1950" max="2045" placeholder="Año" aria-label="Año" required /></span>`;

  function pasoFalta() {
    const caja = $("faltan");
    caja.replaceChildren();
    const u = yo();
    const p = u.personalData || {};
    const estudios = u.academicData || [];
    const lecturas = [];
    const preguntar = (html, leer, clase = "") => {
      const div = document.createElement("div");
      div.className = `pregunta-falta ${clase}`;
      div.innerHTML = html;
      caja.append(div);
      lecturas.push((cambios) => leer(div, cambios));
      return div;
    };
    const personal = (cambios) => (cambios.personalData = cambios.personalData || { ...p });

    if (!p.birthDate)
      preguntar('<label class="campo">¿Cuándo naciste?<input type="date" class="form-control" name="birthDate" min="1935-01-01" required /></label><p>Algunas becas tienen límite de edad.</p>', (d, c) => {
        const valor = d.querySelector("input").value;
        if (valor > hoyArgentina()) return "Revisá tu fecha de nacimiento.";
        personal(c).birthDate = valor;
      });
    if (!p.nationality)
      preguntar(`<div class="campos"><label class="campo">¿Cuál es tu nacionalidad?<input type="text" class="form-control" name="nationality" list="paises" placeholder="Escribí tu país" autocomplete="off" required /></label>
        <label class="campo">¿Tenés otra? <small>opcional</small><input type="text" class="form-control" name="otra" list="paises" placeholder="Doble ciudadanía" autocomplete="off" /></label></div>${pistas.nationality ? SEGUN_CV : ""}`, (d, c) => {
        const [una, otra] = [...d.querySelectorAll("input")].map((i) => i.value.trim());
        if (!paisDeLista(una)) return "Elegí tu nacionalidad de la lista.";
        if (otra && !paisDeLista(otra)) return "Elegí tu otra nacionalidad de la lista, o dejala vacía.";
        personal(c).nationality = paisDeLista(una);
        personal(c).additionalCitizenship = otra ? [paisDeLista(otra)] : p.additionalCitizenship || [];
      }).querySelector("input").value = pistas.nationality || "";

    if (!estudios.length) {
      const div = preguntar(`<div class="campos"><label class="campo">¿Cuál es tu título más alto?<select class="form-control" name="degree" required>${opciones(TITULOS, "Elegí una opción")}</select></label>
        <label class="campo" data-carrera>¿De qué?<input type="text" class="form-control" name="discipline" placeholder="Por ejemplo: Biología" required /></label>
        <label class="campo">¿Dónde? <small>opcional</small><input type="text" class="form-control" name="institution" placeholder="Universidad o escuela" /></label>
        <label class="campo">¿Cuándo terminaste, o terminás?${mesYAnio}</label></div><p>Si estás cursando, poné ese título y cuándo pensás terminar.</p>`, (d, c) => {
        const v = Object.fromEntries([...d.querySelectorAll("[name]")].map((x) => [x.name, x.value.trim()]));
        const dato = { degree: v.degree, endMonth: numero(v.endMonth), endYear: numero(v.endYear) };
        if (v.degree !== "Secundario") dato.discipline = v.discipline;
        if (v.institution) dato.institution = v.institution;
        c.academicData = [dato];
      });
      const carrera = div.querySelector("[data-carrera]");
      div.querySelector('[name="degree"]').addEventListener("change", (e) => {
        carrera.hidden = e.target.value === "Secundario";
        carrera.querySelector("input").required = !carrera.hidden;
      });
    } else {
      const lista = (c) => (c.academicData = c.academicData || estudios.map((e) => ({ ...e })));
      estudios.forEach((e, i) => {
        if (e.endYear) return;
        const pista = pistas.finales.find((f) => YA_ESTA.academicData(f, e));
        const div = preguntar(`<label class="campo"><span></span>${mesYAnio}</label>${pista ? SEGUN_CV : ""}`, (d, c) =>
          void Object.assign(lista(c)[i], { endMonth: numero(d.querySelector("select").value), endYear: numero(d.querySelector("input").value) })
        );
        if (pista) {
          div.querySelector("select").value = pista.endMonth || 12;
          div.querySelector("input").value = pista.endYearProbable;
        }
        div.querySelector("span").textContent = `¿Cuándo terminaste, o terminás, ${[e.degree, e.discipline].filter(Boolean).join(" en ")}?`;
      });
    }

    const conNivel = new Set((u.languages || []).filter((l) => l.level).map((l) => l.language));
    const porPedir = idiomasPorConfirmar.filter((l) => !conNivel.has(l.language)).map((l) => [l.language, l.level]);
    [["Español", "C2"], ["Inglés", ""]].forEach(([idioma, nivel]) => {
      if (!conNivel.has(idioma) && !porPedir.some(([x]) => x === idioma)) porPedir.push([idioma, nivel]);
    });
    if (porPedir.length) {
      const div = preguntar('<b>¿Qué nivel tenés de cada idioma?</b><p>Si nunca rendiste un examen, poné el que creés tener.</p><div class="filas-idioma"></div><button type="button" class="enlace">Agregar otro idioma</button>', (d, c) => {
        const nuevos = [...d.querySelectorAll(".fila-idioma")]
          .map((f) => ({ language: f.dataset.idioma || f.querySelector("[data-cual]").value, level: f.querySelector("[data-nivel]").value }))
          .filter((l) => l.language && l.level && l.level !== "no");
        const antes = (u.languages || []).filter((l) => l.level && !nuevos.some((n) => n.language === l.language));
        c.languages = [...antes, ...nuevos.filter((n, i) => nuevos.findIndex((x) => x.language === n.language) === i)];
        if (!c.languages.length) return "Agregá al menos un idioma.";
      });
      const fila = (idioma, nivel) => {
        const f = document.createElement("div");
        f.className = "fila-idioma";
        f.innerHTML = `${idioma ? "<strong></strong>" : `<select class="form-control" data-cual aria-label="Idioma">${opciones(IDIOMAS.map((x) => [x, x]), "Idioma")}</select>`}
          <select class="form-control" data-nivel ${idioma ? "required" : ""}>${opciones([...NIVELES, ["no", "No lo hablo"]], "Elegí tu nivel")}</select>`;
        if (idioma) {
          f.dataset.idioma = idioma;
          f.querySelector("strong").textContent = idioma;
        }
        if (idiomasPorConfirmar.some((l) => l.language === idioma && l.level)) f.insertAdjacentHTML("beforeend", SEGUN_CV);
        f.querySelector("[data-nivel]").value = nivel || "";
        f.querySelector("[data-nivel]").setAttribute("aria-label", `Nivel de ${idioma || "este idioma"}`);
        div.querySelector(".filas-idioma").append(f);
      };
      porPedir.forEach(([i, n]) => fila(i, n));
      div.querySelector(".enlace").addEventListener("click", () => fila());
    }

    if (!lecturas.length) return pasoBusco();

    if (!p.residenceCountry)
      preguntar('<label class="campo">¿En qué país vivís? <small>opcional</small><input type="text" class="form-control" name="residenceCountry" list="paises" placeholder="Escribí el país" autocomplete="off" /></label>', (d, c) => {
        const pais = d.querySelector("input").value.trim();
        if (pais) personal(c).residenceCountry = paisDeLista(pais) || pais;
      });

    // El promedio solo se pide si ya hay que contestar otra cosa
    const orden = TITULOS.map(([v]) => v);
    const universitarios = estudios.map((e, i) => ({ e, i })).filter(({ e }) => e.degree !== "Secundario").sort((a, b) => orden.indexOf(b.e.degree) - orden.indexOf(a.e.degree));
    // Se pregunta por el título más alto que ya terminó: el que está cursando todavía no tiene promedio final
    const mayor = universitarios.find(({ e }) => e.endYear && e.endYear <= new Date().getFullYear()) || universitarios[0];
    if (!estudios.length || (mayor && !estudios.some((e) => e.average))) {
      preguntar(`<label class="campo"><b data-promedio></b> <small>opcional</small><span class="juntos"><input type="text" inputmode="decimal" class="form-control" name="average" placeholder="Por ejemplo: 8,5" aria-label="Promedio" />
        <select class="form-control" name="averageScale" aria-label="Escala">${opciones([10, 4, 5, 7, 20, 100].map((n) => [n, `sobre ${n}`]))}</select></span></label><p>Algunas becas lo piden.</p>`, (d, c) => {
        const average = numero(d.querySelector("input").value);
        if (!average) return;
        const averageScale = numero(d.querySelector("select").value);
        if (average > averageScale) return "El promedio no puede ser mayor que la escala.";
        c.academicData = c.academicData || estudios.map((e) => ({ ...e }));
        Object.assign(c.academicData[mayor ? mayor.i : 0], { average, averageScale });
      }).querySelector("[data-promedio]").textContent = mayor ? `¿Qué promedio tenés en ${nombreEstudio(mayor.e)}?` : "¿Qué promedio tenés?";
    }

    $("form-falta").onsubmit = (e) => {
      e.preventDefault();
      const cambios = {};
      const problema = lecturas.map((leer) => leer(cambios)).find((x) => typeof x === "string");
      if (problema) return avisar(problema, true);
      conBoton(e.target.querySelector("[type=submit]"), async () => {
        if (!(await guardar(cambios, true))) return;
        idiomasPorConfirmar = [];
        pasoBusco();
      });
    };
    // Si el CV ya contestó algo, la pantalla pide revisar en vez de completar
    const deducido = !!caja.querySelector(".segun-cv");
    $("falta-titulo").textContent = deducido ? "Revisá estos datos" : "Solo nos falta esto";
    $("falta-bajada").textContent = deducido ? "Completamos lo que pudimos deducir de tu CV." : "Es lo que piden casi todas las becas.";
    ir("falta");
  }

  // ---------- 4. Qué busca ----------

  function pasoBusco() {
    const busqueda = crearBusqueda($("busqueda"), yo());
    $("busco-seguir").onclick = (e) =>
      conBoton(e.currentTarget, async () => {
        if (await guardar({ scholarshipProfile: { ...(yo().scholarshipProfile || {}), ...busqueda.leer() } }, true)) pasoResultado();
      });
    ir("busco");
  }

  // ---------- 5. Resultado ----------

  const DE_A = 6;

  function tarjeta(beca) {
    const a = document.createElement("a");
    a.className = "resultado-beca";
    a.href = `/templateBeca.html?id=${encodeURIComponent(beca._id)}`;
    a.innerHTML = "<strong></strong><small></small>";
    a.firstChild.textContent = beca.nombreBeca;
    const paises = [...new Set([].concat(beca.paisDestino || []))];
    const donde = esTodaEuropa(beca) ? "Europa" : paises.length > 2 ? `${paises.length} países` : paises.join(" y ");
    const cierre = beca.fechaFinAplicacion && `Cierra el ${beca.fechaFinAplicacion.slice(0, 10).split("-").reverse().join("/")}`;
    a.lastChild.textContent = [beca.tipoBeca, donde, cierre].filter(Boolean).join(" · ");
    return a;
  }

  // Si con un solo idioma más se abren varias becas, conviene contarlo
  function loQueSuma(casi) {
    const cuenta = {};
    casi.forEach(({ motivos }) => {
      const idioma = motivos.length === 1 && /^idioma \((.+)\)$/.exec(motivos[0]);
      if (idioma) cuenta[idioma[1]] = (cuenta[idioma[1]] || 0) + 1;
    });
    const [mejor] = Object.entries(cuenta).sort((a, b) => b[1] - a[1]);
    return mejor && mejor[1] >= 3 ? `Con ${mejor[0].charAt(0).toLowerCase()}${mejor[0].slice(1)} sumarías ${mejor[1]} becas más.` : "";
  }

  async function pasoResultado() {
    ir("resultado");
    const lista = $("resultado-lista");
    const mas = $("resultado-mas");
    lista.replaceChildren();
    mas.hidden = true;
    let todas;
    try {
      todas = await becasPromesa;
    } catch {
      $("resultado-titulo").textContent = "¡Tu perfil está listo!";
      $("resultado-texto").textContent = "No pudimos traer las becas en este momento. Las ves en la página principal.";
      return;
    }
    const vistas = todas.filter(sigueAbierta).map((beca) => ({ beca, interes: interesBeca(yo(), beca), ...evaluarRequisitos(yo(), beca) }));
    const cumple = vistas.filter((v) => v.estado === "si");
    const elegidas = cumple
      .filter((v) => v.interes)
      .sort((a, b) => a.interes - b.interes || (a.beca.fechaFinAplicacion || "9").localeCompare(b.beca.fechaFinAplicacion || "9"))
      .map((v) => v.beca);
    const n = elegidas.length;
    $("resultado-numero").textContent = n || cumple.length;
    $("resultado-titulo").textContent = n
      ? n === 1 ? "beca para vos" : "becas para vos"
      : cumple.length === 1 ? "beca que podés pedir" : "becas que podés pedir";
    $("resultado-texto").textContent = n
      ? "Cumplís los requisitos y van con lo que buscás."
      : cumple.length
      ? "Hoy no hay ninguna abierta justo de lo que buscás, pero cumplís los requisitos de estas."
      : "Hoy no hay ninguna abierta para tu perfil. Hablemos y vemos cómo prepararte para la próxima.";
    $("resultado-suma").textContent = loQueSuma(vistas.filter((v) => v.interes && v.estado === "no"));
    $("resultado-suma").hidden = !$("resultado-suma").textContent;

    const mostrar = n ? elegidas : cumple.map((v) => v.beca);
    let vista = 0;
    const agregar = () => {
      lista.append(...mostrar.slice(vista, vista + DE_A).map(tarjeta));
      vista += DE_A;
      mas.hidden = vista >= mostrar.length;
    };
    mas.onclick = agregar;
    agregar();
  }

  // ---------- Inicio ----------
  $("paises").replaceChildren(...PAISES_PERFIL.map((p) => new Option(p, p)));
  if (!(await sesionPerfil.traer())) return;
  $("completar").hidden = false;
  ir("subir");
})();
