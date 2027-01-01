// Las preguntas de "¿Qué buscás?". Las usan el perfil y el recorrido para completarlo.
const TIPOS_BUSQUEDA = [
  ["Grado", "Una carrera de grado"],
  ["Maestría", "Una maestría"],
  ["Doctorado", "Un doctorado"],
  ["Posgrado", "Un posgrado o especialización"],
  ["Estancia de investigación", "Una estancia de investigación"],
  ["Posdoctorado", "Un posdoctorado"],
];
const REGIONES_BUSQUEDA = [
  "Europa", "América Latina", "América del Norte", "Asia", "Oceanía", "África", "Centroamérica y Caribe",
];

const PARTES_PAGO = [
  [0, "Nada: necesito una beca completa"],
  [25, "Hasta el 25%"],
  [50, "Hasta el 50%"],
  [75, "Hasta el 75%"],
  [100, "Todo, si la universidad me interesa"],
];

function crearBusqueda(caja, usuario) {
  const guardado = usuario.scholarshipProfile || {};
  const anio = new Date().getMonth() > 9 ? new Date().getFullYear() + 1 : new Date().getFullYear();
  const cuando = [`${anio}`, `${anio + 1}`, "Todavía no sé"];
  const parecida = (t) => CARRERAS.find((c) => normalizar(c.nombre) === normalizar(t))?.nombre;

  // Si todavía no eligió, se propone lo que ya estudió
  let carreras = [...(guardado.areasOfInterest || [])];
  if (!tieneBusqueda(usuario)) {
    const estudio = [...(usuario.academicData || [])].reverse().map((e) => parecida(e.discipline)).find(Boolean);
    if (estudio) carreras = [estudio];
  }

  caja.innerHTML = `
    <div class="pregunta-busqueda"><b id="b-que">¿Qué querés estudiar? <small>podés elegir varias</small></b>
      <div class="elegidas"></div>
      <div class="buscar"><input type="text" class="form-control" autocomplete="off" placeholder="Por ejemplo: Biología" aria-labelledby="b-que" role="combobox" aria-expanded="false" aria-controls="b-opciones" />
      <ul id="b-opciones" role="listbox" hidden></ul></div></div>
    <div class="pregunta-busqueda"><b>¿Qué te gustaría hacer?</b><div class="fichas" data-campo="tipos"></div></div>
    <div class="pregunta-busqueda"><b>¿Dónde?</b><div class="fichas" data-campo="regiones"></div></div>
    <div class="pregunta-busqueda"><b>¿Cuándo querés empezar?</b><div class="fichas" data-campo="cuando"></div></div>
    <div class="pregunta-busqueda"><b>¿Qué parte de la cuota podrías o querrías pagar? <small>opcional</small></b>
      <p>No cambia las becas que te mostramos. Nos ayuda a negociar mejores becas con las universidades.</p><div class="fichas" data-campo="pago"></div></div>
    <label class="tilde aviso-mail"><input type="checkbox" /><span>Avisame por mail cuando haya becas nuevas para mí<small>Como mucho, un mail por semana. Lo cortás cuando quieras.</small></span></label>`;

  const ficha = (valor, texto, elegida, alTocar) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ficha";
    b.dataset.valor = valor;
    b.textContent = texto;
    b.setAttribute("aria-pressed", String(!!elegida));
    b.addEventListener("click", () => alTocar(b));
    return b;
  };
  const marcada = (b) => b.getAttribute("aria-pressed") === "true";
  const marcar = (b, si) => b.setAttribute("aria-pressed", String(si));
  const grupo = (campo) => caja.querySelector(`[data-campo="${campo}"]`);
  const elegidos = (campo) => [...grupo(campo).children].filter(marcada).map((b) => b.dataset.valor).filter(Boolean);

  TIPOS_BUSQUEDA.forEach(([valor, texto]) =>
    grupo("tipos").append(ficha(valor, texto, guardado.scholarshipTypes?.includes(valor), (b) => marcar(b, !marcada(b))))
  );

  // "Donde sea" se guarda como ninguna región
  const donde = grupo("regiones");
  const regiones = guardado.regionsOfInterest || [];
  donde.append(
    ficha("", "Donde sea", tieneBusqueda(usuario) && !regiones.length, (b) =>
      [...donde.children].forEach((x) => marcar(x, x === b))
    ),
    ...REGIONES_BUSQUEDA.map((r) =>
      ficha(r, r, regiones.includes(r), (b) => {
        marcar(b, !marcada(b));
        marcar(donde.firstChild, false);
      })
    )
  );

  const opcionesCuando = guardado.when && !cuando.includes(guardado.when) ? [guardado.when, ...cuando] : cuando;
  opcionesCuando.forEach((c) =>
    grupo("cuando").append(
      ficha(c, /^\d/.test(c) ? `En ${c}` : c, guardado.when === c, (b) =>
        [...grupo("cuando").children].forEach((x) => marcar(x, x === b))
      )
    )
  );
  // Opcional: tocar de nuevo la elegida la saca
  PARTES_PAGO.forEach(([valor, texto]) =>
    grupo("pago").append(
      ficha(String(valor), texto, guardado.payShare === valor, (b) => {
        const estaba = marcada(b);
        [...grupo("pago").children].forEach((x) => marcar(x, x === b && !estaba));
      })
    )
  );
  const tilde = caja.querySelector(".aviso-mail input");
  tilde.checked = !!guardado.alerts;

  // ---------- Buscador de carreras ----------
  const input = caja.querySelector(".buscar input");
  const opciones = caja.querySelector(".buscar ul");
  let activa = -1;

  function pintarElegidas() {
    caja.querySelector(".elegidas").replaceChildren(
      ...carreras.map((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "elegida";
        b.textContent = c;
        b.setAttribute("aria-label", `Quitar ${c}`);
        b.addEventListener("click", () => {
          carreras = carreras.filter((x) => x !== c);
          pintarElegidas();
        });
        return b;
      })
    );
  }
  function elegir(nombre) {
    if (!carreras.includes(nombre)) carreras.push(nombre);
    input.value = "";
    cerrar();
    pintarElegidas();
  }
  function cerrar() {
    opciones.hidden = true;
    activa = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function sugerir() {
    const t = normalizar(input.value);
    if (!t) return cerrar();
    const empieza = (texto) => ` ${normalizar(texto).replace(/,/g, " ")}`.includes(` ${t}`);
    const halladas = CARRERAS.filter((c) => !carreras.includes(c.nombre) && (empieza(c.nombre) || empieza(c.otras)))
      .sort((a, b) => empieza(b.nombre) - empieza(a.nombre))
      .slice(0, 6);
    opciones.replaceChildren(
      ...(halladas.length
        ? halladas.map((c, i) => {
            const li = document.createElement("li");
            li.id = `b-op-${i}`;
            li.setAttribute("role", "option");
            li.textContent = c.nombre;
            li.addEventListener("mousedown", (e) => {
              e.preventDefault();
              elegir(c.nombre);
            });
            return li;
          })
        : [Object.assign(document.createElement("li"), { className: "nada", textContent: "No la encontramos. Probá con una palabra más general." })])
    );
    opciones.hidden = false;
    activa = -1;
    input.setAttribute("aria-expanded", "true");
  }
  input.addEventListener("input", sugerir);
  input.addEventListener("blur", () => {
    const exacta = parecida(input.value);
    if (exacta) elegir(exacta);
    else cerrar();
  });
  input.addEventListener("keydown", (e) => {
    const lista = [...opciones.querySelectorAll('[role="option"]')];
    if (e.key === "Enter") {
      e.preventDefault();
      const li = lista[Math.max(activa, 0)];
      if (li && !opciones.hidden) elegir(li.textContent);
    } else if (e.key === "Escape") cerrar();
    else if (/^Arrow(Down|Up)$/.test(e.key) && lista.length) {
      e.preventDefault();
      activa = (activa + (e.key === "ArrowDown" ? 1 : lista.length - (activa < 0 ? 0 : 1))) % lista.length;
      lista.forEach((li, i) => li.classList.toggle("activa", i === activa));
      input.setAttribute("aria-activedescendant", lista[activa].id);
    }
  });
  pintarElegidas();

  return {
    leer: () => ({
      areasOfInterest: carreras,
      scholarshipTypes: elegidos("tipos"),
      regionsOfInterest: elegidos("regiones"),
      when: elegidos("cuando")[0] || "",
      payShare: elegidos("pago").length ? Number(elegidos("pago")[0]) : null,
      alerts: tilde.checked,
    }),
  };
}
