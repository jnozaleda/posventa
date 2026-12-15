// Plano tipo de las viviendas A del edificio B y avisos situados por estancia.
const rooms = {
  terraza: { name: "Terraza", box: [10, 10, 260, 60], label: [140, 46], pin: [235, 40] },
  salon: { name: "Salón", box: [10, 70, 260, 190], label: [140, 150], pin: [140, 190] },
  cocina: { name: "Cocina", box: [270, 10, 200, 160], label: [370, 88], pin: [370, 124] },
  lavadero: { name: "Lavadero", box: [270, 170, 200, 55], label: [340, 204], pin: [436, 198] },
  recibidor: { name: "Recibidor", box: [270, 225, 200, 85], label: [350, 274], pin: [430, 268] },
  bano2: { name: "Baño pequeño", box: [10, 310, 195, 80], label: [96, 356], pin: [178, 372] },
  dorm2: { name: "Dormitorio 2", box: [10, 390, 195, 180], label: [107, 506], pin: [107, 540] },
  dorm3: { name: "Dormitorio 3", box: [250, 310, 220, 120], label: [372, 376], pin: [372, 408] },
  dormp: { name: "Dormitorio principal", box: [205, 430, 155, 140], label: [282, 466], pin: [282, 532] },
  banop: { name: "Baño principal", box: [360, 430, 110, 140], label: [402, 462], pin: [415, 526] },
};
const doors = [
  [190, 260, 34, 0], [270, 100, 34, 1], [290, 170, 30, 0], [205, 320, 30, 1],
  [205, 396, 30, 1], [250, 372, 30, 1], [211, 430, 32, 0], [360, 496, 30, 1],
  [470, 250, 36, 1],
];
const furniture =
  "M22 110h34v100H22zM22 120h24v80H22zM190 96h54v44h-54zM282 20h176v26H282zM300 26h16v14h-16zM410 33a8 8 0 1 0 16 0a8 8 0 1 0-16 0M432 33a6 6 0 1 0 12 0a6 6 0 1 0-12 0M18 318h72v20H18zM176 320a9 12 0 1 0 1 0M20 400h84v70H20zM20 400h16v70H20zM392 318h70v34h-70zM392 318h14v34h-14zM230 496h0M212 486h26v20h-26zM326 486h26v20h-26zM440 442h22v60h-22zM372 548a9 9 0 1 0 1 0";
// marks: [{ room, text, hot }]. mini: sin nombres, para los chats y las fichas.
function floorPlan({ marks = [], selected = "", mini = false, valve = false, title = "Plano de la vivienda" }) {
  const by = Object.fromEntries(marks.map((m) => [m.room, m]));
  const body = Object.entries(rooms)
    .map(([key, r]) => {
      const [x, y, w, h] = r.box,
        mark = by[key];
      const words = key === "dormp" || key === "banop" ? r.name.split(" ") : [r.name];
      const label = mini
        ? ""
        : `<text x="${r.label[0]}" y="${r.label[1]}">${words.map((t, i) => `<tspan x="${r.label[0]}" dy="${i ? 19 : 0}">${t}</tspan>`).join("")}</text>`;
      const size = mini ? 30 : 17;
      const [px, py] = mini ? [x + w / 2, y + h / 2] : r.pin;
      const pin = mark
        ? `<g class="mark${mark.hot ? " hot" : ""}"><circle cx="${px}" cy="${py}" r="${size}"/><text x="${px}" y="${py + size * 0.36}" font-size="${size}">${mark.text}</text></g>`
        : "";
      const cls = `room${mark ? " with" : ""}${selected === key ? " sel" : ""}`;
      return mini
        ? `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${pin}</g>`
        : `<g class="${cls}" data-room="${key}" role="button" tabindex="0" aria-pressed="${selected === key}" aria-label="${r.name}, ${mark ? mark.text + (mark.text === 1 ? " aviso abierto" : " avisos abiertos") : "sin avisos abiertos"}" onclick="pickRoom('${key}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pickRoom('${key}')}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/>${label}${pin}</g>`;
    })
    .join("");
  const gaps = doors
    .map(([x, y, n, v]) => `<path class="gap" d="M${x} ${y}${v ? "v" : "h"}${n}"/>`)
    .join("");
  const tap = valve
    ? `<g class="valve"><circle cx="436" cy="198" r="32"/><path d="M420 188h32M436 188v22M424 210h24" /></g>`
    : "";
  return `<svg class="plan${mini ? " mini" : ""}" viewBox="0 0 480 580" ${mini ? `role="img" aria-label="${title}"` : `role="group" aria-label="${title}"`}><path class="floor" d="M10 10H470V570H10Z"/><g>${body}</g><path class="furniture" d="${furniture}"/><path class="gap" d="M90 70h100"/><path class="gap" d="M270 264v42"/>${gaps}${tap}</svg>`;
}
let home = "",
  room = "",
  inspection = false;
// Avisos de ejemplo. Los de B 3ºA son los que escribe Lucía en el chat.
function homeNotices() {
  const mine = wa < 2 ? [] : items.map((i) => ({
    room: i.room,
    title: kinds[i.kind].title,
    trade: kinds[i.kind].trade,
    id: i.id,
    state: itemState(i),
    open: itemOpen(i),
    hot: urgent && i.kind === "humedad",
  }));
  return {
    "5ºA": [{ room: "dorm2", title: "Enchufe sin corriente", trade: "Electricidad", id: 1317, state: "Cita confirmada", open: true }],
    "4ºA": [
      { room: "banop", title: "Humedad en el techo", trade: "Fontanería", id: 1322, state: "Pendiente de cita", open: true },
      { room: "salon", title: "Persiana atascada", trade: "Carpintería", id: 1298, state: "Resuelto", open: false },
    ],
    "3ºA": mine,
    "2ºA": [
      { room: "banop", title: "Mancha de humedad", trade: "Fontanería", id: 1325, state: "Pendiente de cita", open: true },
      { room: "cocina", title: "Grifo que gotea", trade: "Fontanería", id: 1311, state: "Cita confirmada", open: true },
    ],
    "1ºA": [{ room: "lavadero", title: "Puerta que roza", trade: "Carpintería", id: 1306, state: "Cita confirmada", open: true }],
  };
}
function pickRoom(key) {
  room = room === key ? "" : key;
  render();
  $(`[data-room="${key}"]`)?.focus({ preventScroll: true });
}
function planView() {
  const all = homeNotices(),
    names = Object.keys(all);
  const current = home || (wa >= 2 ? "3ºA" : "all");
  const list = (current === "all" ? names : [current]).flatMap((h) =>
    all[h].map((n) => ({ ...n, home: h })),
  );
  const open = list.filter((n) => n.open);
  const marks = Object.keys(rooms)
    .map((key) => {
      const here = open.filter((n) => n.room === key);
      return { room: key, text: here.length, hot: here.some((n) => n.hot) };
    })
    .filter((m) => m.text);
  const shown = list.filter((n) => !room || n.room === room);
  const damp = names.filter((h) => all[h].some((n) => n.open && n.room === "banop" && n.trade === "Fontanería")).reverse();
  const linked = damp.length > 1 && (current === "all" || damp.includes(current));
  return `<div class="line top"><h3 class="grow">${current === "all" ? "Vertical A, edificio B" : "Vivienda B " + current + (current === "3ºA" ? " · Lucía" : "")}</h3><select aria-label="Vivienda" onchange="home=this.value;room='';render()">${[["all", "Toda la vertical A"], ...names.map((h) => [h, "B " + h])].map(([v, t]) => `<option value="${v}" ${v === current ? "selected" : ""}>${t}</option>`).join("")}</select></div>
  <div class="planbox"><div>${floorPlan({ marks, selected: room, title: "Plano con los avisos abiertos por estancia" })}<p class="note">Toca una estancia para ver sus avisos. Plano de ejemplo.</p></div>
  <div><h3>${room ? rooms[room].name : "Avisos por estancia"}${room ? button("Ver todas", "room='';render()", "subtle") : ""}</h3>
  ${shown.length ? `<ul class="notices">${Object.keys(rooms).flatMap((key) => shown.filter((n) => n.room === key)).map((n) => `<li class="${n.open ? "" : "off"}${n.hot ? " hot" : ""}"><b>${rooms[n.room].name}</b><span>${n.title}</span><small>${current === "all" ? "B " + n.home + " · " : ""}#${n.id} · ${n.trade} · ${n.state}</small></li>`).join("")}</ul>` : `<p class="note">${room ? "Sin avisos en esta estancia." : "Esta vivienda no tiene avisos."}</p>`}
  ${linked ? `<div class="box insight"><h3 class="line">${icon(4)} Posible causa común</h3><p>Humedad en el baño principal de ${damp.length} viviendas en vertical: ${damp.join(", ").replace(/, ([^,]*)$/, " y $1")}. Podría ser la bajante. Tiene que confirmarlo un técnico.</p>${inspection ? '<p class="closed" role="status">✓ Inspección solicitada a Aguaclara</p>' : button("Pedir inspección de la bajante", "inspection=true;render()", "approve")}</div>` : ""}</div></div>`;
}
