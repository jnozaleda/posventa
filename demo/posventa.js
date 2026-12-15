// Pantalla web del equipo de posventa: decisiones, plano, historial y Telegram.
const deskSources = { web: "el panel web", app: "la app móvil", telegram: "Telegram" };
let deskChannel = "web",
  approvalSource = "",
  view = "decisions",
  group = 0, // 1 aprobado
  chase = 0, // 1 cambio de gremio, 2 esperar
  warranty = 0, // 1 no entra, 2 excepción
  events = [];
const addEvent = (when, who, text, image = "") =>
  events.push({ when, who, text, image });
const visitPending = () => wa >= 2 && slot && !approved;
const warrantyPending = () => wa >= 2 && items.some((i) => i.kind === "encimera") && !warranty;
const pendingDecisions = () =>
  [visitPending(), warrantyPending(), !group, !chase].filter(Boolean).length;
const groupDay = () => {
  const d = nextWorkday(visitOptions(today, 2)[1].date, 1);
  return dayNames[d.getDay()].toLowerCase() + " " + d.getDate();
};
const facts = (list) =>
  `<dl>${list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const doneCard = (text) => `<p class="closed decided" role="status">✓ ${text}</p>`;
function visitCard() {
  if (wa < 2) return "";
  if (!slot)
    return `<p class="note wait">${reopened ? "Aviso #" + ref + " reabierto. " : ""}Clara espera a que Lucía elija hora. No tienes que hacer nada.</p>`;
  if (approved) {
    const state = ["", "Falta que acepte Aguaclara.", onWay ? "Javier va de camino." : "Cita confirmada con Lucía.", "Reparado. Falta el visto bueno de Lucía.", "Resuelto con el visto bueno de Lucía."][job];
    return doneCard(`Visita a B 3ºA aprobada. ${state}`);
  }
  const damp = items[0],
    blind = hasBlind() && !blindDone;
  return `<article class="box decision${urgent ? " hot" : ""}"><h3>${urgent ? "Urgente: cae agua en B 3ºA" : reopened ? "La humedad de B 3ºA continúa" : "Visita a B 3ºA, lista para aprobar"}</h3>
  <div class="evidence"><img src="humedad.webp" alt="Mancha de humedad en el techo">${floorPlan({ mini: true, marks: items.map((i, n) => ({ room: i.room, text: n + 1, hot: urgent && !n })), title: "Avisos de Lucía situados en el plano" })}</div>
  ${facts([
    ["Dónde", rooms[damp.room].name + ", techo"],
    ["Gremio", "Fontanería · Aguaclara"],
    ["Urgencia", urgent ? (valve === 1 ? "Alta. Lucía ya ha cerrado la llave de paso" : valve === 2 ? "Alta. No encuentra la llave de paso, llámala" : "Alta. Clara le está ayudando a cortar el agua") : "Normal, no cae agua"],
    ["Garantía", "Cubierta, según la fecha de entrega"],
    ["Relación", damp.room === "banop" ? "Mismo problema en 2ºA y 4ºA, en vertical" : "Sin avisos parecidos"],
    ["Cita", slot + (blind ? (urgent ? ". La persiana, en otra visita" : ". A continuación, Persianas Sol") : "")],
  ])}
  <div class="line actions">${button(urgent ? "Enviar fontanero hoy" : "Aprobar visita", "respond(true)", "approve")}${urgent ? "" : button("Pedir otra hora", "respond(false)")}${button("Ver en el plano", "view='plan';home='3ºA';room='';render()", "subtle")}</div></article>`;
}
function warrantyCard() {
  const item = items.find((i) => i.kind === "encimera");
  if (wa < 2 || !item) return "";
  if (warranty)
    return doneCard(warranty === 1 ? "Encimera de B 3ºA: Clara le ha explicado a Lucía por qué no entra en garantía." : "Encimera de B 3ºA: se repara como excepción. Lucía ya lo sabe.");
  return `<article class="box decision"><h3>¿Cubre la garantía esta encimera?</h3><p>B 3ºA, cocina. Lucía avisa de una raya. En el acta de entrega que firmó, la encimera figura sin marcas.</p><p class="note">Clara no rechaza nada por su cuenta. Si decides que no entra, se lo explica con el motivo y le ofrece hablar contigo.</p><div class="line actions">${button("No entra, explicárselo", "decideWarranty(1)", "approve")}${button("Reparar como excepción", "decideWarranty(2)")}</div></article>`;
}
function decideWarranty(n) {
  warranty = n;
  unread.add(1);
  const id = items.find((i) => i.kind === "encimera").id;
  historyWA.push(
    msg(
      n === 1
        ? `Sobre la raya de la encimera (#${id}): la garantía no la cubre.<br><br><b>Motivo:</b> en el acta de entrega que firmaste, la encimera figura sin marcas, así que no podemos tratarla como un defecto de obra.<br><br>Si no estás de acuerdo, puedes hablar con María.`
        : `Buenas noticias sobre la encimera (#${id}): aunque en el acta figura sin marcas, la promotora va a pulirla sin coste.${step("María, de posventa", "te propongo fecha esta semana")}`,
    ),
  );
  addEvent("Hoy", "María", n === 1 ? "Encimera: no entra en garantía. Motivo enviado a Lucía" : "Encimera: reparación aprobada como excepción");
  render();
}
function groupCard() {
  const day = groupDay();
  if (group) return doneCard(`5 citas enviadas para el ${day}. Cada comprador ha recibido la suya.`);
  return `<article class="box decision"><h3>5 viviendas, la misma avería, una sola visita</h3><p>Grifo de la cocina que gotea, edificio A. Aguaclara tiene libre la mañana del ${day} y los cinco compradores pueden.</p><ol class="slots">${[["1ºB", "09:00"], ["2ºB", "09:45"], ["3ºB", "10:30"], ["4ºB", "11:15"], ["5ºB", "12:00"]].map(([h, t]) => `<li><b>${t}</b>A ${h}</li>`).join("")}</ol><div class="line actions">${button("Aprobar las 5 citas", "group=1;render()", "approve")}</div></article>`;
}
function chaseCard() {
  if (chase) return doneCard(chase === 1 ? "Puerta de A 1ºC: pasa a Maderas Norte. El comprador ya tiene la nueva fecha." : "Puerta de A 1ºC: Carpintería Roble tiene 24 horas más. El comprador ya lo sabe.");
  return `<article class="box decision"><h3>Carpintería Roble no contesta</h3><p>Puerta de entrada que no cierra bien, A 1ºC.</p><ol class="trail"><li><b>Hace 48 h</b>Clara le envía el trabajo</li><li><b>Hace 24 h</b>Sin respuesta. Clara insiste</li><li><b>Hoy</b>Sigue sin contestar. Clara avisa al comprador del retraso y busca otro gremio</li></ol><p>Maderas Norte puede ir el ${groupDay()}.</p><div class="line actions">${button("Cambiar a Maderas Norte", "chase=1;render()", "approve")}${button("Esperar 24 h más", "chase=2;render()")}</div></article>`;
}
function decisionsView() {
  const n = pendingDecisions();
  return `<p class="lead">${n ? `Clara se ocupa de lo rutinario. ${n === 1 ? "Solo necesita que decidas una cosa." : `Solo necesita que decidas ${n} cosas.`}` : "No queda nada por decidir. Clara sigue con el resto."}</p><div class="decisions">${[
    [visitPending(), visitCard()],
    [warrantyPending(), warrantyCard()],
    [!group, groupCard()],
    [!chase, chaseCard()],
  ].sort((a, b) => b[0] - a[0]).map((c) => c[1]).join("")}</div>`;
}
function historyView() {
  if (!events.length)
    return `<p class="note wait">Aquí se guarda todo lo que pasa con cada aviso. Aparecerá cuando Lucía envíe el suyo.</p>`;
  const photos = events.filter((e) => e.image).length;
  return `<h3>B 3ºA · Aviso #${ref}</h3><p class="note">${events.length} ${events.length === 1 ? "registro" : "registros"} y ${photos} ${photos === 1 ? "foto" : "fotos"}, por si hay una reclamación.</p><ol class="events">${events.map((e) => `<li><small>${e.when} · ${e.who}</small><span>${e.text}</span>${e.image ? `<img src="${e.image}" alt="${e.image === "reparado.webp" ? "Techo reparado" : "Mancha de humedad"}">` : ""}</li>`).join("")}</ol>`;
}
function desk() {
  const n = pendingDecisions();
  const tabs = [["decisions", "Decisiones" + (n ? ` (${n})` : ""), 6], ["plan", "Plano", 9], ["history", "Historial", 10]];
  const options = [
    ["web", "Panel web", 0, "María revisa las incidencias, consulta los planos y coordina las visitas desde la oficina."],
    ["app", "App móvil", 8, "En obra, María lleva el mismo panel en el móvil. Usa la barra inferior para ver el plano o el historial."],
    ["telegram", "Telegram", 2, "María consulta pendientes y aprueba visitas por chat. Los cambios se reflejan en el panel y en la app."],
  ];
  const next = nextButton();
  const app = deskChannel === "app";
  const navigation = `<div class="${app ? "app-tabs" : "tabs"}">${tabs.map(([k, t, i]) =>
    `<button aria-pressed="${view === k}" onclick="view='${k}';render()">${app ? icon(i) : ""}${t}</button>`).join("")}</div>`;
  const content = deskChannel === "telegram" ? telegram() : { decisions: decisionsView, plan: planView, history: historyView }[view]();
  const screen = app ? `<div class="phone app-phone">${phoneStatus}
    <div class="contact line"><span class="avatar">${$(".brand svg").outerHTML}</span><b>Obra Clara · Las Encinas</b></div>
    <div class="app-content" data-view="${view}" tabindex="0">${content}</div>
    ${navigation}
  </div>` : content;
  return `<div>
    <div class="line top desk-head">
      <h2>Posventa · Las Encinas</h2>
      <div class="channels" role="group" aria-label="Canal de posventa">
        ${options.map(([id, label, i]) => `<button aria-pressed="${deskChannel === id}" onclick="deskChannel='${id}';render()">${icon(i)} ${label}</button>`).join("")}
      </div>
    </div>
    <p class="channel-note">${options.find(([id]) => id === deskChannel)[3]}</p>
    ${deskChannel === "web" ? navigation : ""}
    ${next ? `<div class="nextline">${next}</div>` : ""}
    ${deskChannel === "web" ? content : `<div class="scene inner">${screen}</div>`}
  </div>`;
}
