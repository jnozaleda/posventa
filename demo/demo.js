const $ = (s) => document.querySelector(s);
const paths = [
  "M2 3H22V18H2ZM12 18v4m-5 0h10",
  "M4 17a10 10 0 1 1 4 4l-6 1z M8 8q-1 6 8 9l2-3-3-1-1 1-4-4 1-1-2-3z",
  "M21 3 2 11l7 3 9-8-7 9 8 5z M11 15v4l3-2",
  "M5 2h10l5 5v15H5z M15 2v6h5 M9 11l6 7m0-7-6 7",
  "M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2",
];
const icon = (i) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const button = (text, action, cl = "") =>
  `<button class="${cl}" onclick="${action}">${text}</button>`;
const names = ["Dashboard", "WhatsApp", "Telegram"];
const sites = ["Todas", ...new Set(base.map((r) => r[1]))];
const months = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const unread = new Set();
const navOrder = [1, 0, 2];
let tab = 1,
  site = 0,
  wa = 0,
  slot = "",
  approved = false,
  mode = 0,
  ins = 0,
  imported = null;
const rows = () =>
  wa >= 2
    ? [...base, [1082 + base.length, sites[1], 5, "Fontanería", 1]]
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
  historyWA = [msg(greeting)];
  site = wa = mode = ins = 0;
  slot = "";
  approved = false;
  imported = null;
  unread.clear();
  go(1);
}
function guide() {
  $("dialog").innerHTML =
    `<h2>Una visita en tres pasos</h2><p>1. En WhatsApp, comunica una humedad y elige una hora para Lucía.</p><p>2. Los puntos rojos señalan novedades en el dashboard y en Telegram. Cambia de rol con la pestaña Telegram. Como responsable de obra o posventa, revisa la solicitud y confirma la cita.</p><p>3. Vuelve a la pestaña WhatsApp para ver la confirmación que recibe Lucía. En el dashboard, pulsa «Subir Excel» para analizar un archivo o probar el ejemplo.</p><p>Los cambios duran hasta recargar. La demo no envía mensajes ni reserva citas reales.</p>${button("Empezar en WhatsApp", "$('dialog').close();resetDemo()", "dark")}${button("Cerrar", "$('dialog').close()", "subtle")}`;
  $("dialog").showModal();
}
function render() {
  $("section").className = tab === 0 ? "dashboard" : "scene";
  const roles = ["Dirección", "Comprador", "Responsable de posventa"];
  $("nav").innerHTML = navOrder
    .map(
      (i) =>
        `<button onclick="go(${i})" aria-label="${names[i]}" aria-pressed="${tab === i}">${icon(i)}<span class="caption"><small>0${navOrder.indexOf(i) + 1}</small><b>${names[i]}</b><span>${roles[i]}</span></span>${unread.has(i) ? '<span class="notification" role="img" aria-label="Nueva solicitud"></span>' : ""}</button>`,
    )
    .join("");
  $("section").innerHTML = [dashboard, whatsapp, telegram][tab]();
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
  const source = imported?.data ?? rows();
  const sites = ["Todas", ...new Set(source.map((r) => r[1]))];
  const all = source.filter((r) => !site || r[1] === sites[site]),
    opened = all.filter((r) => r[4]),
    closed = all.filter((r) => !r[4]);
  const total = counts(all),
    solved = counts(closed),
    pct = (n, d) => (d ? Math.round((n * 100) / d) : 0);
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
    !opened.length
      ? "Todas las incidencias están resueltas."
      : `${rank[0][0]} tiene ${rank[0][1]} de los ${opened.length} avisos abiertos. Revisa primero si se pueden agrupar las visitas por edificio.`,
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
  return `<div><div class="line top"><h2>Resumen ejecutivo</h2><div class="grow"></div>${button(icon(3) + "Subir Excel", "openExcel()", "upload")}<select aria-label="Promoción" onchange="site=this.selectedIndex;render()">${sites.map((s, i) => "<option " + (site === i ? "selected" : "") + ">" + s + "</option>").join("")}</select></div>
 <div class="note" style="margin-top:7px">${imported ? imported.label + " · " + source.length + " filas analizadas · Julio a diciembre" : "Julio – diciembre 2026 · Cartera de ejemplo"}${!imported && wa >= 2 && site < 2 ? " + 1 aviso de WhatsApp" : ""}</div>
 ${wa >= 2 && (imported || site < 2) ? `<div class="chips">${button((imported ? "Demo WhatsApp · #" : "#") + ref + " · Humedad en B 3ºA · " + (approved ? "Cita confirmada" : slot ? "Revisar cita" : "Esperando horario") + " →", "go(2)", "on")}</div>` : ""}
 ${imported ? button("Volver a la cartera de ejemplo", "imported=null;site=0;render()", "subtle return") : ""}
 <div class="metrics">${metrics.map(([k, n, seq, c]) => `<div class="metric">${k}<b>${n}</b>${spark(seq, c)}</div>`).join("")}</div>
 <div class="cols"><div class="box"><h3>Incidencias por mes de alta</h3><div class="line legend"><i></i> Recibidas <i style="background:#218762"></i> Ya resueltas</div>
 <svg class="chart" viewBox="0 0 480 185" role="img" aria-label="Recibidas y resueltas por mes. ${months.map((m, i) => m + " " + total[i] + " y " + solved[i]).join(", ")}">
 ${[0, 1, 2, 3, 4].map((y) => `<path d="M32 ${154 - y * 34}H478" stroke="#e9e9e6" stroke-dasharray="4 3"/><text x="0" y="${159 - y * 34}" font-size="13" fill="#73736d">${(y * max) / 4}</text>`).join("")}
 ${months.map((m, i) => `<g transform="translate(${69 + 74 * i} 154)"><text text-anchor="middle" y="24" font-size="14" fill="#65655e">${m}</text>${[total[i], solved[i]].map((v, j) => `<rect x="${j ? 2 : -20}" y="${(-136 * v) / max}" width="18" height="${(136 * v) / max}" rx="4" fill="${j ? "#218762" : "#fd692d"}"><title>${m} · ${v} ${j ? "resueltas" : "recibidas"}</title></rect>`).join("")}</g>`).join("")}</svg></div>
 <div class="box insight"><h3 class="line">${icon(4)} Pregunta a Clara</h3><p aria-live="polite">${answers[ins]}</p><div class="chips">${questions.map((q, i) => button(q, "ins=" + i + ";render()", i === ins ? "on" : "")).join("")}</div></div></div>
 <div class="chips">${button("Simular aviso por WhatsApp →", "go(1)", "dark")}</div></div>`;
}
const msg = (text, out = false) =>
  `<div class="msg ${out ? "out" : ""}">${text}</div>`;
function phone(messages, choices) {
  const tg = tab === 2;
  return `<div class="phone ${tg ? "tg" : ""}"><div class="system line" aria-hidden="true">17:24<span class="island"></span><svg width="51" height="14" viewBox="0 0 51 14" fill="currentColor"><path d="M0 12V9h2v3zm4 0V7h2v5zm4 0V5h2v7zm4 0V2h2v10zM16 5q7-7 14 0l-7 7zM33 3h15v9H33zM49 6h2v3h-2z"/></svg></div>
 <div class="contact line"><span class="avatar">${$(".brand svg").outerHTML}</span><b>Clara · ${tg ? "Posventa" : "Las Encinas"}</b><span class="grow"></span>${icon(tab)}</div>
 <div class="chat" aria-live="polite"><div class="day">Hoy</div>${messages}</div><div class="choices">${choices}</div></div>`;
}
const hours = ["Martes 15 · 10:00", "Miércoles 16 · 16:00"];
const offer =
  "¿Te viene bien el martes 15 a las 10:00 o el miércoles 16 a las 16:00?";
const greeting = "Hola, Lucía. ¿Qué ocurre en tu vivienda del edificio B, 3ºA?";
const photo =
  '<img src="humedad.webp" alt="Mancha de humedad en el techo del baño">';
let preview = true,
  historyWA = [
    msg(photo + "Hola, ha salido una humedad en el baño.", true),
    msg("Hola, Lucía. ¿Cae agua ahora mismo?"),
    msg("No, solo se ve la mancha.", true),
    msg(
      "He registrado el aviso #" +
        ref +
        ". ¿Te viene bien el martes a las 10:00?",
    ),
  ];
wa = 2;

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
  site = 0;
  unread.add(0);
  unread.add(2);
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
  const answer =
    preview &&
    /^(sí|si|vale|ok|perfecto)(?:[,.! ]|$)/i.test(text) &&
    !/miércoles|miercoles/i.test(text)
      ? "martes"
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
  const suggestion = preview
    ? "Sí, perfecto"
    : [
        "Tengo una humedad en el baño",
        "Solo se ve la mancha",
        "El martes a las 10",
      ][wa];
  const input = `<form class="compose" onsubmit="sendWA(event)"><input id="message" aria-label="Mensaje de Lucía" autocomplete="off" maxlength="240" placeholder="Escribe un mensaje" value="${slot ? "" : suggestion}"><button aria-label="Enviar mensaje" title="Enviar mensaje">${icon(2)}</button></form>`;
  return phone(historyWA.join(""), input);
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
        "<br><br>Email para Lucía<br>«Confirmamos tu cita para revisar la humedad del baño el " +
        slot.toLowerCase() +
        ".»",
    );
    if (approved)
      chat +=
        msg("Aprobar cita y aviso", true) +
        msg(
          "He añadido la cita a tu calendario y he enviado un email de confirmación a Lucía.",
        );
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
                "#" + id + " · " + trade + " · " + months[month],
            )
            .join("<br>") +
          "<br><br>Conviene comprobar si alguna requiere atención urgente.",
      );
  }
  actions +=
    (mode === 1
      ? button("Sí, dime cuáles", "mode=2;render()") +
        button("Ahora no", "mode=0;render()")
      : button("Consultar pendientes", "mode=1;render()")) +
    button("Ver panel →", "imported=null;site=0;go(0)");
  return phone(chat, actions);
}
render();
