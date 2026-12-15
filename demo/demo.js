const $ = (s) => document.querySelector(s);
const paths = [
  "M2 3H22V18H2ZM12 18v4m-5 0h10",
  "M4 17a10 10 0 1 1 4 4l-6 1z M8 8q-1 6 8 9l2-3-3-1-1 1-4-4 1-1-2-3z",
  "M21 3 2 11l7 3 9-8-7 9 8 5z M11 15v4l3-2",
  "M5 2h10l5 5v15H5z M15 2v6h5 M9 11l6 7m0-7-6 7",
  "M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2",
  "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-8 8l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 8-8z",
  "M3 13l3-9h12l3 9v7H3zM3 13h5l2 3h4l2-3h5",
  "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10 19h4",
  "M3 3h18v18H3zM3 12h12M12 3v9M15 12v9",
  "M3 12a9 9 0 1 0 9-9 9 9 0 0 0-8 5M3 3v5h5m4-1v5l4 2",
];
const icon = (i) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const button = (text, action, cl = "") =>
  `<button class="${cl}" onclick="${action}">${text}</button>`;
const names = ["Dirección", "Compradora", "Posventa", "Fontanero"];
const channels = ["Indicadores", "WhatsApp", "Web, app y chat", "WhatsApp"];
const tabIcons = [0, 1, 6, 5];
const sites = ["Todas", ...new Set(base.map((r) => r[1]))];
// Las fechas se calculan a partir del día en que se abre la demo.
const today = new Date();
const monthNames = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const dayNames = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
// Seis meses seguidos que terminan en el mes indicado (0 a 11).
const monthWindow = (end) =>
  Array.from({ length: 6 }, (_, i) => (end + 7 + i) % 12);
const baseMonths = monthWindow(today.getMonth());
const monthIndexes = () => imported?.months ?? baseMonths;
const short = (m) => monthNames[m].slice(0, 3);
const basePeriod = () => {
  const start = new Date(today.getFullYear(), today.getMonth() - 5, 1);
  const a = start.getFullYear(),
    b = today.getFullYear();
  return (
    monthNames[start.getMonth()] +
    (a === b ? "" : " " + a) +
    " – " +
    monthNames[today.getMonth()].toLowerCase() +
    " " +
    b
  );
};
const holidays = ["1/1", "6/1", "1/5", "15/8", "12/10", "1/11", "6/12", "8/12", "25/12"];
function nextWorkday(from, days) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  while (
    d.getDay() % 6 === 0 ||
    holidays.includes(d.getDate() + "/" + (d.getMonth() + 1))
  )
    d.setDate(d.getDate() + 1);
  return d;
}
const unread = new Set();
const navOrder = [1, 2, 3, 0];
let tab = 1,
  site = 0,
  // 0 sin aviso, 1 avisos leídos, 2 registrados
  wa = 0,
  items = [],
  slot = "",
  urgent = false,
  valve = 0, // 1 llave cerrada, 2 no la encuentra
  approved = false,
  // 0 sin enviar, 1 enviado al fontanero, 2 aceptado, 3 reparado, 4 resuelto
  job = 0,
  onWay = false,
  blindDone = false,
  talked = false,
  reopened = false,
  budget = 0, // 1 aprobado, 2 rechazado
  mode = 0,
  ins = 0,
  imported = null,
  preview = true,
  historyWA = [],
  historyWorker = [];
const ref = 1082 + base.length;
const rows = () =>
  wa >= 2
    ? [...base, ...items.map((i) => [i.id, sites[1], 5, kinds[i.kind].trade, Number(itemOpen(i))])]
    : base;
function go(i) {
  unread.delete(i);
  if (i === 2 && visitPending()) view = "decisions";
  tab = i;
  render();
  const experience = $(".experience");
  if (matchMedia("(max-width: 800px)").matches)
    experience.scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}
function startDemo() {
  if (preview) resetDemo();
  else go(1);
  if (matchMedia("(hover: hover)").matches)
    $("#message").focus({ preventScroll: true });
}
function resetDemo() {
  preview = false;
  historyWA = [day("Hoy"), msg(greeting)];
  historyWorker = [day("Hoy"), msg(workerGreeting)];
  hours = visitOptions(today, 2);
  items = [];
  events = [];
  site = wa = mode = ins = job = valve = budget = group = chase = warranty = 0;
  slot = home = room = "";
  approved = urgent = onWay = blindDone = talked = reopened = inspection = false;
  deskChannel = "web";
  approvalSource = "";
  view = "decisions";
  imported = null;
  unread.clear();
  go(1);
}
function guide() {
  $("dialog").innerHTML =
    `<h2>Un aviso, de principio a fin</h2><p>1. <b>Compradora.</b> Lucía cuenta varios problemas a la vez, por texto o audio. Si cae agua, Clara le ayuda a cortarla.</p><p>2. <b>Posventa.</b> María gestiona avisos, planos e historial desde el panel web o la app móvil. Desde Telegram también puede consultar pendientes y aprobar la misma visita.</p><p>3. <b>Fontanero.</b> Acepta, avisa de que sale y envía la foto de la reparación.</p><p>4. <b>Compradora.</b> Lucía da el visto bueno o reabre el aviso.</p><p>5. <b>Dirección.</b> Ve las cifras y lo que se sale de lo normal.</p><p>El botón naranja te lleva al paso siguiente. La demo no envía mensajes ni reserva citas reales, y los cambios duran hasta recargar.</p>${button("Empezar", "$('dialog').close();resetDemo()", "dark")}${button("Cerrar", "$('dialog').close()", "subtle")}`;
  $("dialog").showModal();
}
function render() {
  const previous = $(".app-content");
  const offset = previous?.dataset.view === view ? previous.scrollTop : 0;
  $("section").className = tab % 2 ? "scene" : "dashboard";
  $("nav").innerHTML = navOrder
    .map(
      (i) =>
        `<button onclick="go(${i})" aria-label="${names[i]}, ${channels[i]}" aria-pressed="${tab === i}">${icon(tabIcons[i])}<span class="caption"><b>${names[i]}</b><span>${channels[i]}</span></span>${unread.has(i) ? '<span class="notification" role="img" aria-label="Hay novedades"></span>' : ""}</button>`,
    )
    .join("");
  $("section").innerHTML = [dashboard, whatsapp, desk, worker][tab]();
  if (offset && $(".app-content")) $(".app-content").scrollTop = offset;
  const chat = $(".chat");
  if (chat) {
    // Los mensajes más altos que la pantalla se leen desde el principio.
    const end = [...chat.querySelectorAll(".msg")].at(-1);
    chat.scrollTop =
      preview && tab === 1
        ? 0
        : end.offsetHeight > chat.clientHeight - 16
          ? end.offsetTop - chat.offsetTop - 8
          : chat.scrollHeight;
  }
}
// El paso que toca ahora: [papel, texto del botón].
function nextStep() {
  if (preview || wa < 2 || (urgent && !valve) || (!slot && !reopened))
    return [1, "Continuar con el aviso de Lucía"];
  if (!slot) return [1, "Elegir otra hora como Lucía"];
  if (!approved) return [2, urgent ? "Enviar un fontanero como posventa" : "Aprobar la visita como posventa"];
  if (job === 1) return [3, "Aceptar el trabajo como fontanero"];
  if (job === 2) return [3, "Hacer la reparación como fontanero"];
  if (job === 3) return [1, "Dar el visto bueno como Lucía"];
  return [0, "Ver el resultado en dirección"];
}
function nextButton() {
  const [target, text] = nextStep();
  return preview || wa < 2 || target === tab ? "" : button(text + " →", `go(${target})`, "next");
}
const counts = (a) => baseMonths.map((_, m) => a.filter((r) => r[2] === m).length);
function spark(seq, color) {
  const pts = seq
    .map(
      (n, i) =>
        i * 20 +
        "," +
        (36 -
          (32 * (n - Math.min(...seq))) /
            (Math.max(...seq) - Math.min(...seq) || 1)),
    )
    .join(" ");
  return `<svg class="spark" viewBox="-2 0 104 44" aria-hidden="true"><polygon points="0,43 ${pts} 100,43" fill="${color}" opacity=".085"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.7" stroke-linejoin="round"/></svg>`;
}
function dashboard() {
  const source = imported?.data ?? rows();
  const sites = ["Todas", ...new Set(source.map((r) => r[1]))];
  const all = source.filter((r) => !site || r[1] === sites[site]),
    opened = all.filter((r) => r[4]),
    closed = all.filter((r) => !r[4]);
  const total = counts(all),
    solved = counts(closed),
    pct = (n, d) => (d ? Math.round((n * 100) / d) : 0);
  const max = Math.ceil(Math.max(...total) / 4) * 4;
  const months = monthIndexes();
  const metrics = [
    ["Incidencias", all.length, total, "#ed501b"],
    ["Abiertas", opened.length, counts(opened), "#d78d19"],
    ["Resueltas", closed.length, solved, "#148862"],
    [
      "Resolución",
      pct(closed.length, all.length) + " %",
      solved.map((v, i) => pct(v, total[i])),
      "#5171c2",
    ],
  ];
  const rank = [...new Set(opened.map((r) => r[3]))]
    .map((t) => [t, opened.filter((r) => r[3] === t).length])
    .sort((a, b) => b[1] - a[1]);
  const questions = [
    "¿Qué oficio acumula más avisos abiertos?",
    "¿Qué mes tuvo más avisos?",
    "¿Dónde hace falta actuar?",
  ];
  const answers = [
    !opened.length
      ? "Todas las incidencias están resueltas."
      : `${rank[0][0]} tiene ${rank[0][1]} de los ${opened.length} avisos abiertos. Revisa primero si se pueden agrupar las visitas por edificio.`,
    `El máximo fue en ${monthNames[months[total.indexOf(Math.max(...total))]].toLowerCase()}, con ${Math.max(...total)} incidencias. En ${monthNames[months[5]].toLowerCase()} se registraron ${total[5]} y quedan ${total[5] - solved[5]} abiertas.`,
    sites
      .slice(1)
      .filter((s) => !site || s === sites[site])
      .map(
        (s) =>
          s +
          " tiene " +
          opened.filter((r) => r[1] === s).length +
          " casos abiertos.",
      )
      .join(" "),
  ];
  return `<div><div class="line top"><h2>Resumen ejecutivo</h2><div class="grow"></div>${button(icon(3) + "Subir Excel", "openExcel()", "upload")}<select aria-label="Promoción" onchange="site=this.selectedIndex;render()">${sites.map((s, i) => "<option " + (site === i ? "selected" : "") + ">" + s + "</option>").join("")}</select></div>
 <div class="note" style="margin-top:7px">${imported ? imported.label + " · " + source.length + " filas analizadas · " + monthNames[months[0]] + " a " + monthNames[months[5]].toLowerCase() : basePeriod() + " · Cartera de ejemplo"}${!imported && wa >= 2 && site < 2 ? " + " + items.length + (items.length === 1 ? " aviso" : " avisos") + " de WhatsApp" : ""}</div>
 ${attention(all, months, sites[site])}
 ${imported ? button("Volver a la cartera de ejemplo", "imported=null;site=0;render()", "subtle return") : ""}
 <div class="metrics">${metrics.map(([k, n, seq, c]) => `<div class="metric">${k}<b>${n}</b>${spark(seq, c)}</div>`).join("")}</div>
 <div class="cols"><div class="box"><h3>Incidencias por mes de alta</h3><div class="line legend"><i></i> Recibidas <i style="background:#218762"></i> Ya resueltas</div>
 <svg class="chart" viewBox="0 0 480 185" role="img" aria-label="Recibidas y resueltas por mes. ${months.map((m, i) => short(m) + " " + total[i] + " y " + solved[i]).join(", ")}">
 ${[0, 1, 2, 3, 4].map((y) => `<path d="M32 ${154 - y * 34}H478" stroke="#e9e9e6" stroke-dasharray="4 3"/><text x="0" y="${159 - y * 34}" font-size="13" fill="#73736d">${(y * max) / 4}</text>`).join("")}
 ${months.map((m, i) => `<g transform="translate(${69 + 74 * i} 154)"><text text-anchor="middle" y="24" font-size="14" fill="#65655e">${short(m)}</text>${[total[i], solved[i]].map((v, j) => `<rect x="${j ? 2 : -20}" y="${(-136 * v) / max}" width="18" height="${(136 * v) / max}" rx="4" fill="${j ? "#218762" : "#fd692d"}"><title>${short(m)} · ${v} ${j ? "resueltas" : "recibidas"}</title></rect>`).join("")}</g>`).join("")}</svg></div>
 <div class="box insight"><h3 class="line">${icon(4)} Pregunta a Clara</h3><p aria-live="polite">${answers[ins]}</p><div class="chips">${questions.map((q, i) => button(q, "ins=" + i + ";render()", i === ins ? "on" : "")).join("")}</div></div></div>
 <div class="chips">${job === 4 ? button("Repetir la demo →", "resetDemo()") : button(preview || wa < 2 ? "Simular aviso por WhatsApp →" : "Seguir con la demo →", "go(nextStep()[0])")}</div></div>`;
}
// Solo lo que se sale de lo normal. Todo se calcula con los avisos visibles,
// salvo el presupuesto, que es un ejemplo de la cartera ficticia.
function attention(all, months, selected) {
  const items = [];
  const top = (list, key) =>
    [...new Set(list.map(key))]
      .map((k) => [k, list.filter((r) => key(r) === k).length])
      .sort((a, b) => b[1] - a[1]);
  const plural = (n) => n + (n === 1 ? " aviso" : " avisos");
  const late = all.filter((r) => r[4] && r[2] <= 2);
  if (late.length) {
    const trades = top(late, (r) => r[3]),
      places = top(late, (r) => r[1]);
    const tied = trades.filter((t) => t[1] === trades[0][1]).length > 1;
    items.push([
      late.length,
      (late.length === 1 ? "aviso abierto" : "avisos abiertos") +
        " desde " +
        monthNames[months[2]].toLowerCase() +
        " o antes",
      (places.length > 1
        ? places.map(([k, n]) => k + " " + n).join(", ") + ". "
        : "") +
        (tied
          ? "Los retrasos se reparten entre varios oficios."
          : `${trades[0][0]} acumula más retrasos, con ${trades[0][1]}.`),
    ]);
  }
  const recent = all.filter((r) => r[4] && r[2] === 5);
  const [group] = top(recent, (r) => r[3] + " en " + r[1]);
  if (group && group[1] >= 5)
    items.push([
      group[1],
      "avisos abiertos de " +
        group[0][0].toLowerCase() +
        group[0].slice(1) +
        ", solo en " +
        monthNames[months[5]].toLowerCase(),
      "Conviene que un técnico revise si comparten causa.",
    ]);
  if (!imported && wa >= 2 && reopened && job < 4 && site < 2)
    items.push([
      1,
      "reparación que no ha funcionado",
      "La compradora del B 3ºA de Las Encinas dice que el problema continúa. El equipo busca nueva cita.",
    ]);
  if (!imported && (selected === "Todas" || selected === "Alameda"))
    items.push([
      "850 €",
      "presupuesto de carpintería en Alameda",
      budget
        ? `<span role="status">${budget === 1 ? "Aprobado" : "Rechazado"}. Clara avisará al equipo.</span>`
        : "Cambio de la puerta del portal. Necesita tu autorización.",
      budget
        ? ""
        : button("Aprobar", "budget=1;render()", "approve") +
          button("Rechazar", "budget=2;render()"),
    ]);
  return `<div class="box attention"><h3>Requiere tu atención</h3>${
    items.length
      ? `<ul>${items.map(([n, title, text, actions]) => `<li><b>${n}</b><div><strong>${title}</strong><p>${text}</p>${actions ? `<div class="line">${actions}</div>` : ""}</div></li>`).join("")}</ul>`
      : "<p>No hay nada fuera de lo normal.</p>"
  }</div>${!imported && job === 4 && site < 2 ? `<p class="closed">✓ Último aviso resuelto: #${ref}, fontanería en Las Encinas</p>` : ""}`;
}
// Dos opciones de visita en días laborables distintos.
function visitOptions(from, days) {
  const first = nextWorkday(from, days),
    second = nextWorkday(first, 1);
  return [
    { date: first, time: "10:00" },
    { date: second, time: "16:00" },
  ].map((o) => ({
    ...o,
    label: `${dayNames[o.date.getDay()]} ${o.date.getDate()} · ${o.time}`,
  }));
}
let hours = visitOptions(today, 2);
const spoken = (label) => label.toLowerCase().replace(" · ", " a las ");
const when = () => (slot.startsWith("Hoy") ? "" : "el ") + spoken(slot);
const offer = () =>
  `¿Te viene bien el ${spoken(hours[0].label)} o el ${spoken(hours[1].label)}?`;
const plain = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
// Devuelve 0 o 1 según la opción elegida, o -1 si no queda claro.
function pick(t) {
  const [a, b] = hours.map((h) => ({
    name: plain(dayNames[h.date.getDay()]),
    num: h.date.getDate(),
  }));
  const tests = [
    [a.name, b.name],
    ["primer[ao]?|^1$", "segund[ao]|^2$"],
    ["10:00|las (10|diez)|manana", "16:00|las (16|4|cuatro)|tarde"],
    [a.num, b.num],
  ];
  for (const pair of tests) {
    const [x, y] = pair.map((p) => new RegExp(`(?:^|\\W)(?:${String(p).replace("^1$", "1$").replace("^2$", "2$")})(?:\\W|$)`).test(t));
    if (x !== y) return x ? 0 : 1;
    if (x && y) return -1;
  }
  return -1;
}
// Conversaciones simuladas. Cada respuesta sale de reglas, sin IA real.
const msg = (text, out = false) =>
  `<div class="msg ${out ? "out" : ""}">${text}</div>`;
const day = (text) => `<div class="day">${text}</div>`;
// Todo mensaje importante dice quién se ocupa y qué viene después.
const step = (who, next) =>
  `<br><br><b>Se ocupa:</b> ${who}<br><b>Próximo paso:</b> ${next}`;
const photo =
  '<img src="humedad.webp" alt="Mancha de humedad en el techo del baño">';
const fixed =
  '<img src="reparado.webp" alt="Techo del baño reparado, sin mancha">';
const greeting =
  "Hola, Lucía. Soy Clara, de posventa. Cuéntame qué has visto en tu vivienda, B 3ºA. Puedes mandarme varias cosas a la vez, con texto, fotos o un audio.";
const workerGreeting =
  "Buenos días, Javier. Aquí te llegarán los trabajos de Aguaclara.";
const sample =
  "Hay una humedad en el techo del baño principal, la persiana del dormitorio principal no baja y la encimera de la cocina tiene una raya.";
const kinds = {
  humedad: { title: "Humedad en el techo", noun: "la humedad", trade: "Fontanería", test: /humedad|mancha|gotera|gotea|agua|fuga/, rooms: ["banop", "bano2"] },
  persiana: { title: "Persiana que no baja", noun: "la persiana", trade: "Carpintería", test: /persiana/, rooms: ["salon", "dormp", "dorm2", "dorm3"] },
  encimera: { title: "Raya en la encimera", noun: "la encimera", trade: "Marmolería", test: /encimera/, rooms: ["cocina"] },
};
const roomTests = [
  ["banop", /bano (1|uno|principal|grande|de matrimonio|del dormitorio)\b|primer bano/],
  ["bano2", /bano (2|dos|pequeno|segundo)|segundo bano|aseo/],
  ["dormp", /(dormitorio|habitacion|cuarto) (1|uno|principal|grande|de matrimonio)\b|primer dormitorio|primera habitacion/],
  ["dorm2", /(dormitorio|habitacion) (2|dos|pequen[oa])|segund[oa] (dormitorio|habitacion)/],
  ["dorm3", /(dormitorio|habitacion) (3|tres)|tercer[oa]? (dormitorio|habitacion)/],
  ["salon", /salon|comedor/],
  ["cocina", /cocina/],
  ["pasillo", /pasillo/],
  ["terraza", /terraza/],
  ["recibidor", /recibidor|entrada/],
];
const findRoom = (t) => roomTests.find(([, test]) => test.test(t))?.[0] ?? "";
function readItems(t) {
  const found = {};
  for (const part of t.split(/[,.;\n]| y /))
    for (const [kind, k] of Object.entries(kinds))
      if (k.test.test(part) && !found[kind])
        found[kind] = kind === "encimera" ? "cocina" : findRoom(part);
  return Object.keys(kinds)
    .filter((k) => k in found)
    .map((kind, i) => ({ kind, room: found[kind], id: ref + i }));
}
const itemOpen = (i) =>
  i.kind === "humedad" ? job < 4 : i.kind === "persiana" ? !blindDone : warranty !== 1;
function itemState(i) {
  if (i.kind === "encimera")
    return ["Garantía por revisar", "No cubierto, explicado", "Reparación aprobada"][warranty];
  if (i.kind === "persiana")
    return blindDone ? "Resuelto" : urgent ? "Pendiente de cita" : job >= 2 ? "Cita confirmada" : "Pendiente de cita";
  return job === 4 ? "Resuelto" : job === 3 ? "Reparado, falta visto bueno" : job === 2 ? "Cita confirmada" : slot ? "Cita por aprobar" : reopened ? "Reabierto" : "Pendiente de cita";
}
const itemList = () =>
  items.map((i, n) => `${n + 1}. ${kinds[i.kind].title} · ${rooms[i.room].name}`).join("<br>");
const missingRoom = () => items.find((i) => !i.room);
const hasBlind = () => items.some((i) => i.kind === "persiana");
const DRIP = "¿Cae agua ahora mismo o solo se ve la mancha?";
function askNext() {
  const item = missingRoom();
  if (item) return `¿Dónde está ${kinds[item.kind].noun}?`;
  wa = 1;
  return `${items.length > 1 ? `Anotadas las ${items.length} cosas, por orden de importancia` : "Anotado"}:<br><br>${itemList()}<br><br>Empiezo por la humedad. ${DRIP}`;
}
const planImage = (extra = {}) =>
  floorPlan({ mini: true, marks: items.map((i, n) => ({ room: i.room, text: n + 1 })), title: "Tus avisos en el plano de la vivienda", ...extra });
function register() {
  wa = 2;
  site = 0;
  unread.add(2);
  addEvent("Hoy", "Lucía", `Aviso por WhatsApp: ${items.map((i) => kinds[i.kind].title.toLowerCase() + " (" + rooms[i.room].name.toLowerCase() + ")").join(", ")}`, "humedad.webp");
}
function buyerReply(text) {
  const t = plain(text);
  if (job >= 3) return buyerReview(t);
  if (!items.length) {
    const found = readItems(t);
    if (found[0]?.kind !== "humedad")
      return "En esta demo, empieza por una humedad en el baño. En el mismo mensaje puedes añadir una persiana o la encimera.";
    items = found;
    return askNext();
  }
  if (missingRoom()) {
    const prefix = missingRoom().kind === "humedad" ? "bano" : "dormitorio";
    const found = findRoom(t) || findRoom(prefix + " " + t.replace(/^(el |la |en el |en la )/, ""));
    if (found) missingRoom().room = found;
    return askNext();
  }
  if (wa === 1) {
    const no = /\bno\b|\bsolo\b|\bseca\b/.test(t),
      yes = /\bsi\b|cae|gotea|chorre|sale agua|mucha/.test(t);
    if (!no && !yes) return DRIP;
    register();
    if (no) {
      const ids = items.map((i) => "#" + i.id).join(", ").replace(/, ([^,]*)$/, " y $1");
      return `${planImage()}Registrado y situado en el plano de tu vivienda: ${ids}.<br><br>${hasBlind() ? "El fontanero y el persianista pueden ir el mismo día. " : ""}${offer()}${step("María, de posventa", "confirmo la cita hoy mismo")}`;
    }
    urgent = true;
    slot = "Hoy · 19:00";
    addEvent("Hoy", "Clara", "Detecta goteo activo, avisa a María y explica cómo cortar el agua");
    return `${planImage({ marks: [{ room: items[0].room, text: "!", hot: true }] })}<b>Si sabes dónde está la llave de paso general y puedes hacerlo sin riesgo, ciérrala.</b> Si no la encuentras, dímelo.<br><br>No toques enchufes ni luces que estén mojados. Si hay peligro, sal y llama al 112.<br><br>Ya he avisado a María, la responsable.`;
  }
  if (urgent && !valve) {
    valve = /\bno\b/.test(t) ? 2 : 1;
    unread.add(2);
    addEvent("Hoy", "Lucía", valve === 1 ? "Confirma que ha cerrado la llave de paso" : "No encuentra la llave de paso");
    return valve === 1
      ? `Muy bien. Déjala cerrada hasta que llegue el fontanero.${step("María, de posventa", "envía un fontanero hoy. Te digo la hora en cuanto acepte")}`
      : `No te preocupes. María te llama ahora mismo para ayudarte.${step("María, de posventa", "te llama y envía un fontanero hoy")}`;
  }
  if (/\bmaria\b|una persona|hablar con|llamad?me|que me llam/.test(t)) {
    talked = true;
    unread.add(2);
    addEvent("Hoy", "Lucía", "Pide hablar con una persona");
    return "Claro. María te llama hoy antes de las 19:00. Le paso las fotos y la conversación para que no tengas que repetirlo todo.";
  }
  const status = slot
    ? (job === 2 ? "Cita confirmada para " : urgent ? "Estoy organizando la visita para " : "Has pedido cita para ") +
      when() +
      (job === 2 ? "." : ". Te aviso por aquí en cuanto se confirme.")
    : "Todavía no hay cita. " + offer();
  if (urgent) return status;
  if (/gracias|perfecto|^ok\b/.test(t)) return "¡De nada, Lucía! " + status;
  if (/cambiar|otro horario|otra hora|no puedo|no me (va|viene)/.test(t) && !t.includes("prefiero"))
    return "Dime qué opción prefieres. " + offer();
  const option = pick(t);
  if (option < 0 || /\bno\b/.test(t)) return status;
  const selected = hours[option].label;
  if (slot === selected) return status;
  if (job)
    historyWorker.push(msg("La compradora ha pedido cambiar la hora. Te aviso con la nueva cita."));
  slot = selected;
  job = 0;
  onWay = false;
  site = 0;
  approved = false;
  mode = 0;
  unread.add(2);
  addEvent("Hoy", "Lucía", `Elige ${when()}`);
  return `Anotado, ${when()}.${step("María, de posventa", "aprueba la visita y te lo confirmo hoy. Si hay retraso, te aviso yo")}`;
}
function buyerReview(t) {
  const confirmed = /^(?:si,? )?(?:ya )?(?:(?:esta|ha quedado|se ha) )?(?:arreglad[ao]|solucionad[ao]|resuelt[ao]|reparad[ao]|bien del todo|no (?:hay humedad|gotea|cae agua))(?:,? gracias)?[.!]*$/.test(t.trim());
  const again = !confirmed && /\b(reabrir|reabre|sigue|persiste|vuelve|peor|otra vez|ha vuelto|no (?:esta|ha quedado|se ha)|el problema continua)\b/.test(t);
  if (again) {
    const last = hours.find((h) => h.label === slot)?.date ?? today;
    hours = visitOptions(last, 2);
    slot = "";
    approved = urgent = onWay = false;
    job = 0;
    mode = 0;
    reopened = true;
    view = "decisions";
    unread.add(0);
    unread.add(2);
    historyWorker.push(msg("Lucía dice que el problema continúa. He reabierto el aviso #" + ref + " y te avisaré con la nueva cita."));
    addEvent("Tras la visita", "Lucía", "El problema continúa. Aviso reabierto");
    return `Siento que siga el problema. He reabierto el aviso #${ref}, con las fotos de antes y de ahora. ${offer()}${step("María, de posventa", "revisa el caso y te confirmo la nueva visita")}`;
  }
  if (job === 4)
    return "El aviso #" + ref + " está resuelto. Si vuelve a salir la humedad, escríbeme y lo reabro.";
  if (!confirmed)
    return "Cuando puedas comprobarlo, dime «Sí, está arreglado» o «No, el problema sigue». Hasta entonces queda pendiente de tu visto bueno.";
  job = 4;
  unread.add(0);
  unread.add(2);
  unread.add(3);
  historyWorker.push(msg("Lucía ha dado el visto bueno. El trabajo #" + ref + " queda cerrado. Gracias, Javier."));
  addEvent("Tras la visita", "Lucía", "Da el visto bueno. Aviso resuelto");
  return `¡Gracias, Lucía! El aviso #${ref} queda resuelto.${hasBlind() && !blindDone ? " La persiana sigue pendiente: te propongo fecha mañana." : ""} Si vuelve a salir la humedad, escríbeme y lo reabro.`;
}
function sendWA(event) {
  event.preventDefault();
  sayWA($("#message").value.trim());
}
function sayWA(text, audio = false) {
  if (!text) return;
  const safe = document.createElement("span");
  safe.textContent = text;
  preview = false;
  const first = !items.length;
  if (audio)
    historyWA.push(
      msg(`<div class="audio"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>${[5, 9, 14, 8, 16, 11, 6, 13, 18, 10, 7, 14, 9, 5, 12, 8, 4].map((h) => `<i style="height:${h}px"></i>`).join("")}<span>0:11</span></div><em>Transcripción: «${safe.innerHTML}»</em>`, true),
      msg(photo + "Esta es la mancha", true),
    );
  else historyWA.push(msg((first ? photo : "") + safe.innerHTML, true));
  historyWA.push(msg(buyerReply(text)));
  render();
}
function respond(accept) {
  approved = accept;
  mode = 0;
  const damp = items[0];
  if (accept) {
    approvalSource = deskSources[deskChannel];
    job = 1;
    unread.add(3);
    addEvent("Hoy", "María", `Aprueba la visita para ${when()} desde ${approvalSource}`);
    historyWorker.push(
      msg(
        `${photo}<b>${urgent ? "Urgente. " : ""}Trabajo #${ref}${reopened ? " (reabierto)" : ""}</b><br>Humedad en el techo, ${urgent ? "cae agua" : "sin goteo"}<br>Las Encinas, B 3ºA<br>${slot}<br><br>${floorPlan({ mini: true, marks: [{ room: damp.room, text: "1", hot: urgent }], title: "Estancia del aviso en el plano" })}<b>${rooms[damp.room].name}.</b> Ubicación de la llave de paso sin confirmar.<br><br>¿Puedes ir a esa hora?`,
      ),
    );
  } else {
    slot = "";
    unread.add(1);
    historyWA.push(msg("María necesita otra hora. " + offer()));
  }
  go(2);
}
function workerReply(accept) {
  unread.add(1);
  unread.add(2);
  if (accept) {
    job = 2;
    addEvent("Hoy", "Javier, de Aguaclara", "Acepta la visita");
    addEvent("Hoy", "Clara", "Cita añadida al calendario y confirmada por email y WhatsApp");
    historyWorker.push(
      msg("Sí, allí estaré", true),
      msg("Perfecto. Avísame cuando salgas y, al terminar, mándame una foto de la reparación."),
    );
    historyWA.push(
      msg(`Cita confirmada: ${when()}.${hasBlind() && !blindDone && !urgent ? " Después irá Persianas Sol, así lo resuelves todo en una visita." : ""}${step("Javier, fontanero de Aguaclara", urgent ? "te aviso cuando salga hacia tu casa" : "te lo recuerdo el día antes y te aviso cuando salga")}`),
    );
  } else {
    historyWorker.push(
      msg("A esa hora no puedo", true),
      msg("De acuerdo. Busco otra hora con la compradora y te aviso."),
    );
    addEvent("Hoy", "Javier, de Aguaclara", "No puede a esa hora");
    hours = visitOptions(hours[1].date, 1);
    slot = "";
    approved = false;
    job = 0;
    historyWA.push(msg(`Lucía, el fontanero no puede ir a esa hora. Siento el cambio. ${offer()}`));
  }
  render();
}
const visitDay = () => slot.split(" · ")[0];
function leave() {
  onWay = true;
  unread.add(1);
  unread.add(2);
  addEvent(visitDay(), "Javier, de Aguaclara", "Sale hacia la vivienda");
  if (!urgent) {
    historyWorker.push(day(visitDay()));
    historyWA.push(
      day("El día antes"),
      msg(`Te recuerdo la visita de mañana a las ${slot.split(" · ")[1]}. Si no puedes, dímelo y la cambio.`),
      day(visitDay()),
    );
  }
  historyWorker.push(msg("Voy de camino", true), msg("Gracias, aviso a Lucía."));
  historyWA.push(msg("Javier va de camino. Llega en unos 20 minutos."));
  render();
}
function finishJob() {
  job = 3;
  unread.add(1);
  unread.add(2);
  const blindNow = !urgent && hasBlind() && !blindDone;
  if (blindNow) blindDone = true;
  addEvent(visitDay(), "Javier, de Aguaclara", "Cambia la junta que perdía", "reparado.webp");
  historyWorker.push(
    msg(fixed + "Cambiada la junta que perdía. Techo seco y repasado.", true),
    msg("Recibido. Le pido el visto bueno a Lucía y te digo."),
  );
  historyWA.push(
    msg(`${fixed}Javier ha terminado. Ha cambiado la junta que perdía y ha repasado el techo.${blindNow ? " Persianas Sol también ha arreglado la persiana." : ""}<br><br>¿Ha quedado arreglada la humedad?`),
  );
  render();
}
const quick = (list) =>
  list.map((t) => button(t, `sayWA('${t}')`)).join("");
const phoneStatus = `<div class="system line" aria-hidden="true">17:24<span class="island"></span><svg width="51" height="14" viewBox="0 0 51 14" fill="currentColor"><path d="M0 12V9h2v3zm4 0V7h2v5zm4 0V5h2v7zm4 0V2h2v10zM16 5q7-7 14 0l-7 7zM33 3h15v9H33zM49 6h2v3h-2z"/></svg></div>`;
function phone(messages, choices) {
  const tg = tab === 2;
  return `<div class="stage">${tg ? "" : nextButton()}<div class="phone ${tg ? "tg" : ""}">${phoneStatus}
 <div class="contact line"><span class="avatar">${$(".brand svg").outerHTML}</span><b>Clara · ${["", "Las Encinas", "Posventa", "Trabajos"][tab]}</b><span class="grow"></span>${icon(tg ? 2 : 1)}</div>
 ${tg ? pinned() : ""}<div class="chat" aria-live="polite">${messages}</div><div class="choices">${choices}</div></div></div>`;
}
function whatsapp() {
  let options = [];
  if (job === 3) options = ["Sí, está arreglado", "No, el problema sigue"];
  else if (items.length && missingRoom()) options = kinds[missingRoom().kind].rooms.map((r) => rooms[r].name);
  else if (wa === 1) options = ["No, solo se ve la mancha", "Sí, está cayendo agua"];
  else if (urgent && !valve) options = ["Ya la he cerrado", "No la encuentro"];
  else if (wa === 2 && !slot) options = hours.map((h) => h.label);
  else if (warranty === 1 && !talked) options = ["Hablar con María"];
  const start = !items.length;
  const mic = start
    ? `<button type="button" class="mic" aria-label="Enviar un audio de ejemplo" title="Enviar un audio de ejemplo" onclick="sayWA(sample,true)">${icon(7)}</button>`
    : "";
  return phone(
    historyWA.join(""),
    `${quick(options)}<form class="compose" onsubmit="sendWA(event)"><input id="message" aria-label="Mensaje de Lucía" autocomplete="off" maxlength="240" placeholder="Escribe un mensaje" value="${start ? sample : ""}">${mic}<button aria-label="Enviar mensaje" title="Enviar mensaje">${icon(2)}</button></form>`,
  );
}
function worker() {
  const actions =
    job === 1
      ? button("Sí, allí estaré", "workerReply(true)") +
        (urgent ? "" : button("A esa hora no puedo", "workerReply(false)"))
      : job === 2
        ? onWay
          ? button("Enviar foto de la reparación", "finishJob()")
          : button("Voy de camino", "leave()")
        : `<p class="idle">${job === 3 ? "Esperando el visto bueno de Lucía" : job === 4 ? "Trabajo cerrado" : "No tienes trabajos por responder"}</p>`;
  return phone(historyWorker.join(""), actions);
}
// Seguimiento del aviso, como mensaje fijado en el chat del responsable.
function pinned() {
  if (wa < 2) return "";
  const done = job === 4 ? 5 : job === 3 ? 4 : job === 2 ? 3 : approved ? 2 : 1;
  const status = job === 1 ? "Falta que acepte el fontanero" : itemState(items[0]);
  return `<div class="pin${job === 4 ? " ok" : ""}"><b>#${ref} · ${rooms[items[0].room].name}, B 3ºA</b><span>${status} · Paso ${done} de 5</span><div aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= done ? "done" : ""}"></i>`).join("")}</div></div>`;
}
function telegram() {
  const n = rows().filter((r) => r[4]).length;
  let chat = day("Hoy") + msg(`Buenos días, María. Hay ${n} incidencias abiertas y ${pendingDecisions()} decisiones en tu bandeja.`);
  let actions = "";
  if (slot) {
    chat += msg(
      `${urgent ? "<b>Urgente: cae agua</b><br>" : ""}Visita #${ref} · Las Encinas, B 3ºA<br>${rooms[items[0].room].name} · Aguaclara<br>${slot}`,
    );
    if (approved)
      chat +=
        (approvalSource === "Telegram" ? msg(urgent ? "Enviar fontanero hoy" : "Aprobar visita", true) : msg(`Has aprobado la visita desde ${approvalSource}.`)) +
        msg("Le he pasado el trabajo a Aguaclara." + (job === 1 ? " Espero su respuesta." : "")) +
        (job >= 2 ? msg("Aguaclara acepta. He añadido la cita a tu calendario y he enviado la confirmación a Lucía por email y WhatsApp.") : "") +
        (job >= 3 ? msg(fixed + "Aguaclara ha terminado. Le he pedido el visto bueno a Lucía.") : "") +
        (job === 4 ? msg("Lucía confirma que está arreglado. El aviso #" + ref + " queda resuelto.") : "");
    else
      actions += button(urgent ? "Enviar fontanero hoy" : "Aprobar visita", "respond(true)") + (urgent ? "" : button("Pedir otra hora", "respond(false)"));
  } else
    chat += msg(
      reopened
        ? "Lucía dice que el problema continúa. He reabierto el aviso #" + ref + " y le he ofrecido otras dos fechas."
        : wa >= 2
          ? "Lucía ha avisado de una humedad. Estoy esperando a que elija hora."
          : "No hay citas pendientes de aprobación. ¿Qué quieres consultar?",
    );
  if (mode >= 1)
    chat +=
      msg("¿Qué promoción tiene más pendientes?", true) +
      msg("Las Encinas, con " + rows().filter((r) => r[4] && r[1] === sites[1]).length + " avisos abiertos. ¿Te digo cuáles llevan más tiempo?");
  if (mode === 2) {
    const oldest = rows().filter((r) => r[4] && r[1] === sites[1]).sort((a, b) => a[2] - b[2]).slice(0, 3);
    chat +=
      msg("Sí, dime cuáles.", true) +
      msg("Los que más esperan en Las Encinas:<br><br>" + oldest.map(([id, , month, trade]) => "#" + id + " · " + trade + " · " + monthNames[baseMonths[month]].toLowerCase()).join("<br>"));
  }
  actions +=
    mode === 1
      ? button("Sí, dime cuáles", "mode=2;render()") + button("Ahora no", "mode=0;render()")
      : button("Consultar pendientes", "mode=1;render()");
  return phone(chat, actions);
}
function openingPreview() {
  historyWorker = [day("Hoy"), msg(workerGreeting)];
  items = readItems(plain(sample));
  historyWA = [day("Hoy"), msg(photo + sample, true), msg(askNext())];
}
openingPreview();
render();
