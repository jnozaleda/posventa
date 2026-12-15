const $ = (s) => document.querySelector(s);
const paths = [
  "M2 3H22V18H2ZM12 18v4m-5 0h10",
  "M4 17a10 10 0 1 1 4 4l-6 1z M8 8q-1 6 8 9l2-3-3-1-1 1-4-4 1-1-2-3z",
  "M21 3 2 11l7 3 9-8-7 9 8 5z M11 15v4l3-2",
  "M5 2h10l5 5v15H5z M15 2v6h5 M9 11l6 7m0-7-6 7",
  "M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2",
  "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-8 8l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 8-8z",
];
const icon = (i) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const button = (text, action, cl = "") =>
  `<button class="${cl}" onclick="${action}">${text}</button>`;
const names = ["Dirección", "Compradora", "Responsable", "Fontanero"];
const channels = ["Panel web", "WhatsApp", "Telegram", "WhatsApp"];
const tabIcons = [0, 1, 2, 5];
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
  wa = 0,
  slot = "",
  approved = false,
  // 0 sin enviar, 1 enviado al fontanero, 2 aceptado, 3 reparado, 4 resuelto
  job = 0,
  reopened = false,
  budget = 0, // 1 aprobado, 2 rechazado
  mode = 0,
  ins = 0,
  imported = null;
const rows = () =>
  wa >= 2
    ? [...base, [1082 + base.length, sites[1], 5, "Fontanería", job === 4 ? 0 : 1]]
    : base;
const ref = 1082 + base.length;
function go(i) {
  unread.delete(i);
  tab = i;
  render();
  if (
    matchMedia("(max-width: 800px)").matches ||
    $("section").getBoundingClientRect().top < 0
  )
    $("section").scrollIntoView({ block: "start" });
}
function startDemo() {
  if (preview) resetDemo();
  else go(1);
  $("#message").focus({ preventScroll: true });
}
function resetDemo() {
  preview = false;
  historyWA = [day("Hoy"), msg(greeting)];
  historyWorker = [day("Hoy"), msg(workerGreeting)];
  hours = visitOptions(today, 2);
  job = budget = 0;
  reopened = false;
  site = wa = mode = ins = 0;
  slot = "";
  approved = false;
  imported = null;
  unread.clear();
  go(1);
}
function guide() {
  $("dialog").innerHTML =
    `<h2>Un aviso, de principio a fin</h2><p>1. <b>Compradora.</b> Lucía avisa de una humedad por WhatsApp y elige una hora.</p><p>2. <b>Responsable.</b> Aprueba la cita desde Telegram.</p><p>3. <b>Fontanero.</b> Acepta el trabajo y envía la foto de la reparación.</p><p>4. <b>Compradora.</b> Lucía da el visto bueno y el aviso queda resuelto. Si el problema sigue, se reabre.</p><p>5. <b>Dirección.</b> Ve las cifras y solo lo que necesita su atención. También puede subir un Excel.</p><p>El botón naranja te lleva siempre al paso siguiente. La demo no envía mensajes ni reserva citas reales, y los cambios duran hasta recargar.</p>${button("Empezar", "$('dialog').close();resetDemo()", "dark")}${button("Cerrar", "$('dialog').close()", "subtle")}`;
  $("dialog").showModal();
}
function render() {
  $("section").className = tab === 0 ? "dashboard" : "scene";
  $("nav").innerHTML = navOrder
    .map(
      (i) =>
        `<button onclick="go(${i})" aria-label="${names[i]}, ${channels[i]}" aria-pressed="${tab === i}">${icon(tabIcons[i])}<span class="caption"><small>0${navOrder.indexOf(i) + 1}</small><b>${names[i]}</b><span>${channels[i]}</span></span>${unread.has(i) ? '<span class="notification" role="img" aria-label="Hay novedades"></span>' : ""}</button>`,
    )
    .join("");
  $("section").innerHTML = [dashboard, whatsapp, telegram, worker][tab]();
  const chat = $(".chat");
  if (chat) chat.scrollTop = chat.scrollHeight;
}
// El paso que toca ahora: [papel, texto del botón].
function nextStep() {
  if (preview || wa < 2 || (!slot && !reopened))
    return [1, "Continuar con el aviso de Lucía"];
  if (!slot) return [1, "Elegir otra hora como Lucía"];
  if (!approved) return [2, "Aprobar la cita como responsable"];
  if (job === 1) return [3, "Aceptar el trabajo como fontanero"];
  if (job === 2) return [3, "Hacer la reparación como fontanero"];
  if (job === 3) return [1, "Dar el visto bueno como Lucía"];
  return [0, "Ver el resultado en dirección"];
}
function nextButton() {
  const [target, text] = nextStep();
  return target === tab ? "" : button(text + " →", `go(${target})`, "next");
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
 <div class="note" style="margin-top:7px">${imported ? imported.label + " · " + source.length + " filas analizadas · " + monthNames[months[0]] + " a " + monthNames[months[5]].toLowerCase() : basePeriod() + " · Cartera de ejemplo"}${!imported && wa >= 2 && site < 2 ? " + 1 aviso de WhatsApp" : ""}</div>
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
// Seguimiento del aviso, como mensaje fijado en el chat del responsable.
function pinned() {
  if (wa < 2) return "";
  const done = job === 4 ? 5 : job === 3 ? 4 : job === 2 ? 3 : approved ? 2 : 1;
  const status =
    job === 4
      ? "Resuelto"
      : job === 3
        ? "Reparado, falta el visto bueno"
        : job === 2
          ? "Cita confirmada"
          : approved
            ? "Falta que acepte el fontanero"
            : slot
              ? "Cita por aprobar"
              : reopened
                ? "Reabierto, sin hora"
                : "Esperando hora de Lucía";
  return `<div class="pin${job === 4 ? " ok" : ""}"><b>#${ref} · Humedad en B 3ºA</b><span>${status} · Paso ${done} de 5</span><div aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= done ? "done" : ""}"></i>`).join("")}</div></div>`;
}
const msg = (text, out = false) =>
  `<div class="msg ${out ? "out" : ""}">${text}</div>`;
const day = (text) => `<div class="day">${text}</div>`;
function phone(messages, choices) {
  const tg = tab === 2;
  return `<div class="stage">${nextButton()}<div class="phone ${tg ? "tg" : ""}"><div class="system line" aria-hidden="true">17:24<span class="island"></span><svg width="51" height="14" viewBox="0 0 51 14" fill="currentColor"><path d="M0 12V9h2v3zm4 0V7h2v5zm4 0V5h2v7zm4 0V2h2v10zM16 5q7-7 14 0l-7 7zM33 3h15v9H33zM49 6h2v3h-2z"/></svg></div>
 <div class="contact line"><span class="avatar">${$(".brand svg").outerHTML}</span><b>Clara · ${["", "Las Encinas", "Posventa", "Trabajos"][tab]}</b><span class="grow"></span>${icon(tg ? 2 : 1)}</div>
 ${tg ? pinned() : ""}<div class="chat" aria-live="polite">${messages}</div><div class="choices">${choices}</div></div></div>`;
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
const when = () => spoken(slot);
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
const greeting = "Hola, Lucía. ¿Qué ocurre en tu vivienda del edificio B, 3ºA?";
const workerGreeting = "Buenos días, Javier. Aquí te llegarán los trabajos de Aguaclara.";
const fixed =
  '<img src="reparado.webp" alt="Techo del baño reparado, sin mancha">';
const photo =
  '<img src="humedad.webp" alt="Mancha de humedad en el techo del baño">';
let preview = true,
  historyWorker = [day("Hoy"), msg(workerGreeting)],
  historyWA = [
    day("Hoy"),
    msg(photo + "Hola, ha salido una humedad en el baño.", true),
    msg("Hola, Lucía. ¿Cae agua ahora mismo?"),
    msg("No, solo se ve la mancha.", true),
    msg(
      "He registrado el aviso #" +
        ref +
        ". ¿Te viene bien el " +
        spoken(hours[0].label) +
        "?",
    ),
  ];
wa = 2;

function buyerReply(text) {
  const t = plain(text);
  if (job >= 3) return buyerReview(t);
  if (!wa) {
    if (!/humedad|mancha|gotera/.test(t))
      return "En esta demo puedes avisar de una humedad en el techo del baño.";
    wa = 1;
    return "¿Cae agua ahora mismo o solo se ve la mancha?";
  }
  if (wa === 1) {
    if (!/^(no\b|solo\b|es una mancha)|no (cae|gotea)/.test(t))
      return "Si hay una fuga activa, contacta con el servicio de urgencias de la promoción. Esta demo solo simula una mancha sin goteo.";
    wa = 2;
    site = 0;
    return "He registrado el aviso #" + ref + ". " + offer();
  }
  const status = slot
    ? (job === 2 ? "Cita confirmada para el " : "Has solicitado el ") +
      when() +
      (job === 2
        ? ". El aviso sigue abierto."
        : ". Te avisaré por aquí cuando se confirme.")
    : "Todavía no hay cita. " + offer();
  if (/gracias|perfecto|^ok\b/.test(t)) return "¡De nada, Lucía! " + status;
  if (
    /cambiar|otro horario|otra hora|no puedo|no me (va|viene)/.test(t) &&
    !t.includes("prefiero")
  )
    return "Escríbeme la nueva opción que prefieres. " + offer();
  const option = pick(t);
  if (option < 0 || /\bno\b/.test(t)) return status;
  const selected = hours[option].label;
  if (slot === selected) return status;
  if (job)
    historyWorker.push(
      msg("La compradora ha pedido cambiar la hora. Te aviso con la nueva cita."),
    );
  slot = selected;
  job = 0;
  site = 0;
  unread.add(2);
  approved = false;
  mode = 0;
  return (
    "Anoto tu preferencia para el " +
    when() +
    ". El equipo de posventa revisará la solicitud y te confirmaré la cita por aquí."
  );
}
function buyerReview(t) {
  const again =
    /\bno\b|sigue|todavia|\baun\b|\bmal\b|igual|peor|otra vez|vuelto|humedad|mancha|gotea/.test(
      t.replace(/\b(ya no|no queda|sin) (hay |se ve |sale |ni )?(rastro|goteras?|gotea|mancha|humedad|la mancha|nada)\b/g, "bien"),
    );
  if (again) {
    const last = hours.find((h) => h.label === slot).date;
    hours = visitOptions(last, 2);
    slot = "";
    approved = false;
    job = 0;
    mode = 0;
    reopened = true;
    unread.add(0);
      unread.add(2);
    historyWorker.push(
      msg("Lucía dice que el problema continúa. He reabierto el aviso #" + ref + " y te avisaré con la nueva cita."),
    );
    return "Siento que siga el problema. He reabierto el aviso #" + ref + " y el equipo ya lo sabe. " + offer();
  }
  if (job === 4)
    return "El aviso #" + ref + " está resuelto. Si vuelve a salir la humedad, escríbeme y lo reabro.";
  if (!/\b(si|vale|ok|perfecto|bien|genial|gracias|arreglad[ao]|solucionad[ao]|estupendo)\b/.test(t))
    return "¿Ha quedado arreglado? Si el problema sigue, dímelo y reabro el aviso.";
  job = 4;
  unread.add(0);
  unread.add(2);
  unread.add(3);
  historyWorker.push(
    msg("Lucía ha dado el visto bueno. El trabajo #" + ref + " queda cerrado. Gracias, Javier."),
  );
  return "¡Gracias, Lucía! El aviso #" + ref + " queda resuelto. Si vuelve a salir la humedad, escríbeme y lo reabro.";
}
function sendWA(event) {
  event.preventDefault();
  sayWA($("#message").value.trim());
}
function sayWA(text) {
  if (!text) return;
  const safe = document.createElement("span");
  safe.textContent = text;
  const answer =
    preview &&
    /^(si|vale|ok|perfecto)(?:[,.! ]|$)/.test(plain(text)) &&
    pick(plain(text)) < 0
      ? hours[0].label
      : text;
  preview = false;
  historyWA.push(
    msg((wa === 0 ? photo : "") + safe.innerHTML, true),
    msg(buyerReply(answer)),
  );
  render();
}
function respond(accept) {
  approved = accept;
  mode = 0;
  if (accept) {
    job = 1;
    unread.add(3);
    historyWorker.push(
      msg(
        photo +
          "Trabajo #" +
          ref +
          (reopened ? " (reabierto)" : "") +
          "<br>Humedad en el techo del baño, sin goteo<br>Las Encinas, B 3ºA<br>" +
          slot +
          "<br><br>¿Puedes ir a esa hora?",
      ),
    );
  } else {
    slot = "";
    unread.add(1);
    historyWA.push(msg("Necesitamos otra preferencia de horario. " + offer()));
  }
  render();
}
function workerReply(accept) {
  unread.add(1);
  unread.add(2);
  if (accept) {
    job = 2;
    historyWorker.push(
      msg("Sí, allí estaré", true),
      msg("Perfecto. Cuando termines, mándame una foto de la reparación por aquí."),
    );
    historyWA.push(
      msg(
        "Lucía, cita confirmada. Aguaclara irá el " +
          when() +
          ". El aviso seguirá abierto hasta que nos digas que está arreglado.",
      ),
    );
  } else {
    historyWorker.push(
      msg("A esa hora no puedo", true),
      msg("De acuerdo. Busco otra hora con la compradora y te aviso."),
    );
    hours = visitOptions(hours[1].date, 1);
    slot = "";
    approved = false;
    job = 0;
    historyWA.push(
      msg("Lucía, el fontanero no puede ir a esa hora. " + offer()),
    );
  }
  render();
}
function finishJob() {
  job = 3;
  unread.add(1);
  unread.add(2);
  const date = day(slot.split(" · ")[0]);
  historyWorker.push(
    date,
    msg(fixed + "Cambiada la junta que perdía. Techo seco y repasado.", true),
    msg("Recibido. Le pido el visto bueno a Lucía y te digo."),
  );
  historyWA.push(
    date,
    msg(
      fixed +
        "Lucía, Aguaclara ha terminado. Ha cambiado la junta que perdía y ha repasado el techo. ¿Ha quedado arreglado?",
    ),
  );
  render();
}
function worker() {
  const actions =
    job === 1
      ? button("Sí, allí estaré", "workerReply(true)") +
        button("A esa hora no puedo", "workerReply(false)")
      : job === 2
        ? button("Enviar foto de la reparación", "finishJob()")
        : `<p class="idle">${job === 3 ? "Esperando el visto bueno de Lucía" : job === 4 ? "Trabajo cerrado" : "No tienes trabajos por responder"}</p>`;
  return phone(historyWorker.join(""), actions);
}
function whatsapp() {
  const suggestion = preview
    ? "Sí, perfecto"
    : [
        "Tengo una humedad en el baño",
        "Solo se ve la mancha",
        "El " + dayNames[hours[0].date.getDay()].toLowerCase() + " a las 10",
      ][wa];
  const quick =
    job === 3
      ? button("Sí, está arreglado", "sayWA('Sí, está arreglado')") +
        button("No, el problema sigue", "sayWA('No, el problema sigue')")
      : "";
  const input = `${quick}<form class="compose" onsubmit="sendWA(event)"><input id="message" aria-label="Mensaje de Lucía" autocomplete="off" maxlength="240" placeholder="Escribe un mensaje" value="${slot ? "" : suggestion}"><button aria-label="Enviar mensaje" title="Enviar mensaje">${icon(2)}</button></form>`;
  return phone(historyWA.join(""), input);
}
function telegram() {
  const n = rows().filter((r) => r[4]).length;
  let chat = day("Hoy") + msg(
    "Buenos días. Tienes " + n + " incidencias abiertas en tres promociones.",
  );
  let actions = "";
  if (slot) {
    chat += msg(
      "Visita #" +
        ref +
        " · Las Encinas, B 3ºA<br>Fontanería · Aguaclara<br>" +
        slot +
        (approved
          ? ""
          : "<br><br>WhatsApp para Lucía, cuando acepte el fontanero<br>«Cita confirmada. Aguaclara irá el " +
            when() +
            ".»"),
    );
    if (approved)
      chat +=
        msg("Aprobar cita y aviso", true) +
        msg("Hecho. Le he pasado el trabajo a Aguaclara y espero su respuesta.") +
        (job >= 2
          ? msg(
              "Aguaclara acepta. He añadido la cita a tu calendario y se la he confirmado a Lucía por WhatsApp.",
            )
          : "") +
        (job >= 3
          ? day(slot.split(" · ")[0]) +
            msg(
              fixed +
                "Aguaclara ha terminado. Ha cambiado la junta que perdía. Le he pedido el visto bueno a Lucía.",
            )
          : "") +
        (job === 4
          ? msg(
              "Lucía confirma que está arreglado. El aviso #" +
                ref +
                " queda resuelto.",
            )
          : "");
    else
      actions +=
        button("Aprobar cita y aviso", "respond(true)") +
        button("Pedir otro horario", "respond(false)");
  } else
    chat += msg(
      reopened
        ? "Lucía dice que el problema continúa. He reabierto el aviso #" +
            ref +
            " y le he ofrecido otras dos fechas."
        : wa >= 2
        ? "Lucía tiene un aviso de humedad abierto. Estoy esperando su preferencia de horario."
        : "No hay citas pendientes de aprobación. ¿Qué quieres consultar?",
    );
  if (mode >= 1)
    chat +=
      msg("¿Qué promoción tiene más pendientes?", true) +
      msg(
        "Las Encinas, con " +
          rows().filter((r) => r[4] && r[1] === sites[1]).length +
          " avisos abiertos. ¿Quieres que te diga cuáles son las más importantes?",
      );
  if (mode === 2) {
    const oldest = rows()
      .filter((r) => r[4] && r[1] === sites[1])
      .sort((a, b) => a[2] - b[2])
      .slice(0, 3);
    chat +=
      msg("Sí, dime cuáles.", true) +
      msg(
        "Por tiempo de espera, empezaría por estas tres incidencias de Las Encinas:<br><br>" +
          oldest
            .map(
              ([id, , month, trade]) =>
                "#" + id + " · " + trade + " · " + monthNames[baseMonths[month]].toLowerCase(),
            )
            .join("<br>") +
          "<br><br>Conviene comprobar si alguna requiere atención urgente.",
      );
  }
  actions +=
    (mode === 1
      ? button("Sí, dime cuáles", "mode=2;render()") +
        button("Ahora no", "mode=0;render()")
      : button("Consultar pendientes", "mode=1;render()"));
  return phone(chat, actions);
}
render();
