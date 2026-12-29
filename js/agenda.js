// Pedir la reunión eligiendo un horario libre. Si no hay horarios o el servidor no contesta,
// queda el formulario de siempre.
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const agenda = $("agenda");
  const consulta = $("consulta");
  if (!agenda || !consulta) return;
  const API = "https://backend-8vsm.onrender.com/agenda";
  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Argentina/Buenos_Aires";
  const TEXTO = $("reunion-texto").dataset.agenda || "Nos contás qué querés estudiar y vemos si te podemos ayudar. Son 20 minutos: elegí día y hora, y te llega el enlace por correo.";
  const TEXTO_CONSULTA = $("reunion-texto").textContent;
  const dato = (n) => agenda.elements[n];
  let porDia = {};
  let elegido = null;

  const ver = (parte) => ["elegir", "datos", "listo"].forEach((p) => ($(`agenda-${p}`).hidden = p !== parte));
  const problema = (t = "") => ($("agenda-problema").textContent = t);
  const hora = (i) => new Date(i).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
  const diaLargo = (i) => new Date(i).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
  const clave = (i) => new Date(i).toLocaleDateString("en-CA");

  function boton(clase, html, alTocar) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = clase;
    b.innerHTML = html;
    b.addEventListener("click", () => alTocar(b));
    return b;
  }

  function verDia(d, b) {
    [...$("agenda-dias").children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("agenda-horas").replaceChildren(
      ...porDia[d].map((i) =>
        boton("agenda-hora", hora(i), () => {
          elegido = i;
          $("agenda-elegido").textContent = `${diaLargo(i)}, ${hora(i)}`;
          problema();
          ver("datos");
          (dato("nombre").value ? dato("mensaje") : dato("nombre")).focus({ preventScroll: true });
        })
      )
    );
  }

  function pintar(horarios) {
    porDia = {};
    horarios.forEach((i) => (porDia[clave(i)] = porDia[clave(i)] || []).push(i));
    const dias = Object.keys(porDia);
    $("agenda-dias").replaceChildren(
      ...dias.map((d) => {
        const f = new Date(porDia[d][0]);
        const parte = (o) => f.toLocaleDateString("es-AR", o).replace(".", "");
        return boton("agenda-dia", `<small>${parte({ weekday: "short" })}</small><b>${f.getDate()}</b><small>${parte({ month: "short" })}</small>`, (b) => verDia(d, b));
      })
    );
    $("agenda-zona").textContent = /Argentina|Buenos_Aires/.test(zona) ? "hora de Argentina" : `hora de ${zona.split("/").pop().replace(/_/g, " ")}`;
    verDia(dias[0], $("agenda-dias").firstChild);
  }

  function mostrarAgenda(si) {
    agenda.hidden = !si;
    consulta.hidden = si;
    $("reunion-texto").textContent = si ? TEXTO : TEXTO_CONSULTA;
  }

  async function traer() {
    const r = await fetch(`${API}/horarios`);
    if (!r.ok) throw new Error(r.status);
    const { horarios } = await r.json();
    if (!horarios.length) return false;
    pintar(horarios);
    return true;
  }

  $("agenda-cambiar").addEventListener("click", () => ver("elegir"));
  $("agenda-duda").addEventListener("click", () => {
    mostrarAgenda(false);
    consulta.querySelector('[type="submit"]').value = "Enviar mi consulta";
    consulta.elements.Asunto.focus({ preventScroll: true });
  });

  const PROBLEMAS = {
    ocupado: "Ese horario se acaba de ocupar. Elegí otro.",
    ya_tiene: "Ya tenés una reunión pedida con este correo. Buscá el mail de confirmación: desde ahí la podés cancelar.",
    datos: "Revisá tu nombre y tu correo.",
    limite: "Hiciste varios pedidos seguidos. Probá de nuevo en una hora.",
  };

  agenda.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!elegido) return;
    if (!dato("nombre").value.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(dato("email").value.trim())) return problema(PROBLEMAS.datos);
    const enviar = agenda.querySelector('[type="submit"]');
    enviar.disabled = true;
    enviar.textContent = "Confirmando…";
    problema();
    try {
      const r = await fetch(`${API}/reservar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inicio: elegido, zona, ...Object.fromEntries(new FormData(agenda)) }),
      });
      const datos = await r.json().catch(() => ({}));
      if (datos.ok) {
        $("agenda-cuando").textContent = `${diaLargo(elegido)} a las ${hora(elegido)}`;
        $("agenda-aviso").textContent = datos.correo
          ? `Te mandamos el enlace a ${dato("email").value.trim()}. Si no lo ves, buscá en correo no deseado.`
          : "No pudimos mandarte el correo. Guardá este enlace: ";
        if (!datos.correo) {
          const a = Object.assign(document.createElement("a"), { href: datos.meet, textContent: datos.meet });
          $("agenda-aviso").append(a);
        }
        ver("listo");
        $("agenda-duda").hidden = true;
        return $("agenda-listo").focus({ preventScroll: true });
      }
      if (datos.codigo === "ocupado") {
        ver("elegir");
        if (!(await traer().catch(() => true))) mostrarAgenda(false);
      }
      problema(PROBLEMAS[datos.codigo] || "No pudimos confirmar la reunión. Probá de nuevo en un rato.");
    } catch {
      problema("No pudimos confirmar la reunión. Revisá tu conexión y probá de nuevo.");
    } finally {
      enviar.disabled = false;
      enviar.textContent = "Confirmar mi reunión";
    }
  });

  // Los datos de quien ya inició sesión
  try {
    const u = JSON.parse(localStorage.getItem("usuario") || sessionStorage.getItem("usuario") || "null");
    if (u) {
      dato("nombre").value = u.personalData?.firstName || "";
      dato("apellido").value = u.personalData?.lastName || "";
      dato("email").value = u.email || "";
    }
  } catch {}

  // Mientras llegan los horarios se ve la agenda cargando. Si tardan demasiado, el formulario.
  const espera = document.createElement("div");
  espera.className = "agenda-espera";
  espera.setAttribute("role", "status");
  espera.innerHTML = '<span class="agenda-giro" aria-hidden="true"></span>Buscando horarios libres…';
  agenda.before(espera);
  consulta.hidden = true;
  $("reunion-texto").textContent = TEXTO;
  const listo = (si) => {
    if (!espera.isConnected) return;
    espera.remove();
    mostrarAgenda(si);
  };
  function empezar() {
    setTimeout(() => listo(false), 20000);
    traer().then(listo).catch(() => listo(false));
  }

  // En su propia página se piden enseguida; en la home, cuando la persona se acerca
  if (document.querySelector(".pagina-agenda") || !window.IntersectionObserver) return empezar();
  const alLlegar = new IntersectionObserver(
    (vistas) => {
      if (!vistas.some((v) => v.isIntersecting)) return;
      alLlegar.disconnect();
      empezar();
    },
    { rootMargin: "1500px" }
  );
  alLlegar.observe($("contact-section"));
});
