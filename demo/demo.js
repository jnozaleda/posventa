const $ = (s) => document.querySelector(s);
const paths = [
  "M4 20V10h3v10zM11 20V4h3v16zM18 20V7h3v13z",
  "M4 17a10 10 0 1 1 4 4l-6 1z M8 8q-1 6 8 9l2-3-3-1-1 1-4-4 1-1-2-3z",
  "M21 3 2 11l7 3 9-8-7 9 8 5z M11 15v4l3-2",
  "M5 2h10l5 5v15H5z M15 2v6h5 M9 11l6 7m0-7-6 7",
  "M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2",
];
const icon = (i) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const button = (text, action, cl = "") =>
  `<button class="${cl}" onclick="${action}">${text}</button>`;
const names = ["Dashboard", "WhatsApp", "Telegram", "Excel"];
const sites = ["Todas", ...new Set(base.map((r) => r[1]))];
const months = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
let tab = 0,
  site = 0,
  wa = 0,
  slot = "",
  approved = false,
  mode = 0,
  ins = 0,
  imported = false,
  loading = false;
const rows = () =>
  wa >= 2
    ? [...base, [1082 + base.length, sites[1], 5, "Fontanería", 1]]
    : base;
const ref = 1082 + base.length;
function go(i) {
  tab = i;
  render();
  if (
    $("#demo").getBoundingClientRect().top > 40 ||
    $("#demo").getBoundingClientRect().top < 0
  )
    $("#demo").scrollIntoView();
}
function resetDemo() {
  historyWA = [msg(greeting)];
  site = wa = mode = ins = 0;
  slot = "";
  approved = imported = loading = false;
  go(0);
}
function guide() {
  $("dialog").innerHTML =
    `<h2>Una visita en tres pasos</h2><p>1. En WhatsApp, comunica una humedad y elige una hora para Lucía.</p><p>2. Cambia de rol con la pestaña Telegram. Como responsable de obra o posventa, revisa la solicitud y confirma la cita.</p><p>3. Vuelve a la pestaña WhatsApp para ver la confirmación que recibe Lucía. También puedes explorar la cartera inicial en Excel.</p><p>Los cambios duran hasta recargar. La demo no envía mensajes ni reserva citas reales.</p>${button("Empezar en WhatsApp", "$('dialog').close();resetDemo();go(1)", "dark")}${button("Cerrar", "$('dialog').close()", "subtle")}`;
  $("dialog").showModal();
}
function render() {
  $("#sky").innerHTML =
    art +
    button(
      "<i></i> Las Encinas · " +
        rows().filter((r) => r[1] === sites[1] && r[4]).length +
        " abiertas",
      "site=1;go(0)",
      "pin",
    );
  $("nav").innerHTML = names
    .map(
      (n, i) =>
        `<button onclick="go(${i})" aria-pressed="${tab === i}">${icon(i)}${n}</button>`,
    )
    .join("");
  $("section").innerHTML = [dashboard, whatsapp, telegram, excel][tab]();
  const chat = $(".chat");
  if (chat) chat.scrollTop = chat.scrollHeight;
}
const counts = (a) => months.map((_, m) => a.filter((r) => r[2] === m).length);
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
  const all = rows().filter((r) => !site || r[1] === sites[site]),
    opened = all.filter((r) => r[4]),
    closed = all.filter((r) => !r[4]);
  const total = counts(all),
    solved = counts(closed),
    pct = (n, d) => Math.round((n * 100) / d);
  const max = Math.ceil(Math.max(...total) / 4) * 4;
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
    `${rank[0][0]} tiene ${rank[0][1]} de los ${opened.length} avisos abiertos. Revisa primero si se pueden agrupar las visitas por edificio.`,
    `El máximo fue en ${["julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][total.indexOf(Math.max(...total))]}, con ${Math.max(...total)} incidencias. En diciembre se registraron ${total[5]} y quedan ${total[5] - solved[5]} abiertas.`,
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
  return `<div><div class="line top"><h2>Resumen ejecutivo</h2><div class="grow"></div><select aria-label="Promoción" onchange="site=this.selectedIndex;render()">${sites.map((s, i) => "<option " + (site === i ? "selected" : "") + ">" + s + "</option>").join("")}</select></div>
 <div class="note" style="margin-top:7px">Julio – diciembre 2026 · ${imported ? "Excel de ejemplo" : "Cartera de ejemplo"}${wa >= 2 && site < 2 ? " + 1 aviso de WhatsApp" : ""}</div>
 ${wa >= 2 && site < 2 ? `<div class="chips">${button("#" + ref + " · Humedad en B 3ºA · " + (approved ? "Cita confirmada" : slot ? "Revisar cita" : "Esperando horario") + " →", "go(2)", "on")}</div>` : ""}
 <div class="metrics">${metrics.map(([k, n, seq, c]) => `<div class="metric">${k}<b>${n}</b>${spark(seq, c)}</div>`).join("")}</div>
 <div class="cols"><div class="box"><h3>Incidencias por mes de alta</h3><div class="line legend"><i></i> Recibidas <i style="background:#218762"></i> Ya resueltas</div>
 <svg class="chart" viewBox="0 0 480 185" role="img" aria-label="Recibidas y resueltas por mes. ${months.map((m, i) => m + " " + total[i] + " y " + solved[i]).join(", ")}">
 ${[0, 1, 2, 3, 4].map((y) => `<path d="M32 ${154 - y * 34}H478" stroke="#e9e9e6" stroke-dasharray="4 3"/><text x="0" y="${159 - y * 34}" font-size="13" fill="#73736d">${(y * max) / 4}</text>`).join("")}
 ${months.map((m, i) => `<g transform="translate(${69 + 74 * i} 154)"><text text-anchor="middle" y="24" font-size="14" fill="#65655e">${m}</text>${[total[i], solved[i]].map((v, j) => `<rect x="${j ? 2 : -20}" y="${(-136 * v) / max}" width="18" height="${(136 * v) / max}" rx="4" fill="${j ? "#218762" : "#fd692d"}"><title>${m} · ${v} ${j ? "resueltas" : "recibidas"}</title></rect>`).join("")}</g>`).join("")}</svg></div>
 <div class="box insight"><h3 class="line">${icon(4)} Pregunta a Clara</h3><p aria-live="polite">${answers[ins]}</p><div class="chips">${questions.map((q, i) => button(q, "ins=" + i + ";render()", i === ins ? "on" : "")).join("")}</div></div></div>
 <div class="chips">${button("Simular aviso por WhatsApp →", "go(1)", "dark")}${button("Explorar Excel", "go(3)")}</div></div>`;
}
function stage(title, desc, steps, content) {
  return `<div class="stage"><div><div class="eyebrow">${icon(tab)} ${["", "COMPRADOR", "RESPONSABLE", "DIRECCIÓN"][tab]} · ${names[tab].toUpperCase()}</div><h2>${title}</h2><p>${desc}</p><div class="steps">${steps.map(([label, done], i) => `<div class="step ${done ? "done" : ""}"><span>${done ? "✓" : i + 1}</span>${label}</div>`).join("")}</div></div>${content}</div>`;
}
const msg = (text, out = false) =>
  `<div class="msg ${out ? "out" : ""}">${text}</div>`;
function phone(messages, choices) {
  return `<div class="phone ${tab === 2 ? "tg" : ""}"><div class="contact line"><span class="avatar">C</span><div><b>Clara · ${tab === 1 ? "Las Encinas" : "Posventa"}</b><br>Simulación de ${names[tab]}</div></div><div class="chat" aria-live="polite">${messages}</div><div class="choices">${choices}</div></div>`;
}
const hours = ["Martes 15 · 10:00", "Miércoles 16 · 16:00"];
const offer =
  "¿Te viene bien el martes 15 a las 10:00 o el miércoles 16 a las 16:00?";
const greeting = "Hola, Lucía. ¿Qué ocurre en tu vivienda del edificio B, 3ºA?";
let historyWA = [msg(greeting)];
function buyerReply(text) {
  const t = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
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
    return "He registrado el aviso #" + ref + ". " + offer;
  }
  const status = slot
    ? (approved ? "Cita confirmada para el " : "Has solicitado el ") +
      slot.toLowerCase() +
      (approved
        ? ". El aviso sigue abierto."
        : ". Te avisaré por aquí cuando se confirme.")
    : "Todavía no hay cita. " + offer;
  if (/gracias|perfecto|^ok\b/.test(t)) return "¡De nada, Lucía! " + status;
  if (
    /cambiar|otro horario|otra hora|no puedo|no me (va|viene)/.test(t) &&
    !t.includes("prefiero")
  )
    return "Escríbeme la nueva opción que prefieres. " + offer;
  const first = /\b(martes|10|diez|primera|1)\b/.test(t);
  const second = /\b(miercoles|16|segunda|2)\b/.test(t);
  if (first === second || /\bno\b/.test(t)) return status;
  const selected = hours[second ? 1 : 0];
  if (slot === selected) return status;
  slot = selected;
  approved = false;
  mode = 0;
  return (
    "Anoto tu preferencia para el " +
    slot.toLowerCase() +
    ". El equipo de posventa revisará la solicitud y te confirmaré la cita por aquí."
  );
}
function sendWA(event) {
  event.preventDefault();
  const text = $("#message").value.trim();
  if (!text) return;
  const safe = document.createElement("span");
  safe.textContent = text;
  historyWA.push(msg(safe.innerHTML, true), msg(buyerReply(text)));
  render();
}
function respond(accept) {
  approved = accept;
  mode = 0;
  historyWA.push(
    msg(
      accept
        ? "Lucía, confirmamos tu cita con Aguaclara para el " +
            slot.toLowerCase() +
            ". El aviso seguirá abierto hasta que se solucione."
        : "Necesitamos otra preferencia de horario. " + offer,
    ),
  );
  if (!accept) slot = "";
  render();
}
function whatsapp() {
  const suggestion = [
    "Tengo una humedad en el baño",
    "Solo se ve la mancha",
    "El martes a las 10",
  ][wa];
  const input = `<form class="compose" onsubmit="sendWA(event)"><input id="message" aria-label="Mensaje de Lucía" autocomplete="off" maxlength="240" placeholder="Escribe un mensaje" value="${slot ? "" : suggestion}"><button aria-label="Enviar mensaje" title="Enviar mensaje">${icon(2)}</button></form>`;
  return stage(
    "Todo por WhatsApp",
    "Escribe como Lucía o envía los mensajes de ejemplo. La confirmación llegará a este mismo chat.",
    [
      ["Vivienda identificada", true],
      ["Aviso registrado", wa >= 2],
      ["Horario solicitado", slot],
      ["Visita confirmada", approved],
    ],
    phone(historyWA.join(""), input),
  );
}
function telegram() {
  const n = rows().filter((r) => r[4]).length;
  let chat = msg(
    "Buenos días. Tienes " + n + " incidencias abiertas en tres promociones.",
  );
  let actions = "";
  if (slot) {
    chat += msg(
      "Visita #" +
        ref +
        " · Las Encinas, B 3ºA<br>Fontanería · Aguaclara<br>" +
        slot +
        "<br><br>Mensaje para Lucía<br>«Confirmamos tu cita para revisar la humedad del baño el " +
        slot.toLowerCase() +
        ".»",
    );
    if (approved)
      chat +=
        msg("Aprobar cita y aviso", true) +
        msg("Cita anotada y confirmación enviada a Lucía en esta simulación.");
    else
      actions +=
        button("Aprobar cita y aviso", "respond(true)") +
        button("Pedir otro horario", "respond(false)");
  } else
    chat += msg(
      wa >= 2
        ? "Lucía tiene un aviso de humedad abierto. Estoy esperando su preferencia de horario."
        : "No hay citas pendientes de aprobación. ¿Qué quieres consultar?",
    );
  if (mode === 1)
    chat +=
      msg("¿Qué promoción tiene más pendientes?", true) +
      msg(
        "Las Encinas, con " +
          rows().filter((r) => r[4] && r[1] === sites[1]).length +
          " avisos abiertos. Puedes revisar el desglose por oficio en el panel.",
      );
  if (mode === 2)
    chat +=
      msg(
        "Nota de voz simulada · Recuérdame revisar mañana los casos abiertos.",
        true,
      ) +
      msg(
        "Recordatorio simulado para mañana a las 09:00. No se ha modificado tu calendario real.",
      );
  actions +=
    button("Consultar pendientes", "mode=1;render()") +
    button("Simular nota de voz", "mode=2;render()") +
    button("Ver panel →", "site=0;go(0)");
  return stage(
    "Tu agente de posventa",
    "Como responsable de obra o posventa, consulta incidencias y aprueba las propuestas de Clara.",
    [
      ["Solicitud recibida", slot],
      ["Aprobación del responsable", approved],
      ["Respuesta en WhatsApp", approved],
    ],
    phone(chat, actions),
  );
}
function loadSample() {
  loading = true;
  render();
  setTimeout(() => {
    if (!loading) return;
    imported = true;
    loading = false;
    if (tab === 3) render();
  }, 850);
}
function excel() {
  return stage(
    "Del Excel al informe",
    "Explora las mismas filas que alimentan el dashboard. La simulación utiliza una copia precargada del libro y no recoge archivos personales.",
    [
      [base.length + " incidencias de ejemplo", imported],
      ["3 promociones y 4 oficios", imported],
      ["6 meses de actividad", imported],
    ],
    `<div class="file">${icon(3)}<h3>posventa.xlsx</h3><p aria-live="polite">${loading ? "Preparando resumen…" : imported ? "Resumen listo · " + base.filter((r) => r[4]).length + " casos abiertos en el Excel. Los nuevos avisos de WhatsApp se suman aparte." : "Datos ficticios · Julio a diciembre de 2026"}</p>${loading ? "<progress></progress>" : imported ? button("Abrir dashboard →", "site=0;go(0)", "dark") : button("Procesar ejemplo", "loadSample()", "dark")}<a href="posventa.xlsx" download>Descargar Excel de ejemplo ↓</a></div>`,
  );
}
render();
