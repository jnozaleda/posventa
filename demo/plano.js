// Adaptaciones esquemáticas de dos viviendas. Coordenadas de pantalla, sin escala.
const roomNames = {
  salon: "Salón comedor", cocina: "Cocina", terraza: "Terraza",
  banop: "Baño 1 (principal)", bano2: "Baño 2",
  dormp: "Dormitorio principal", dorm2: "Dormitorio 2", dorm3: "Dormitorio 3",
  recibidor: "Entrada", pasillo: "Pasillo",
};
function zone(key, path, x, y, px, py) {
  return { name: roomNames[key], path, label: [x,y], pin: [px,py] };
}
const familyPlan = {
  bounds: "0 0 540 540",
  rooms: {
    terraza: zone("terraza", "M10 10H530V530H380V98H10Z", 200,61, 455,293),
    cocina: zone("cocina", "M10 98H114V264H10Z", 62,161, 62,203),
    salon: zone("salon", "M114 98H380V256H218V264H114Z", 260,176, 260,215),
    recibidor: zone("recibidor", "M10 264H114V326H10Z", 49,301, 92,295),
    pasillo: zone("pasillo", "M114 264H218V362H270V396H114Z", 164,304, 165,344),
    bano2: zone("bano2", "M218 256H304V362H218Z", 261,289, 261,328),
    banop: zone("banop", "M304 256H380V362H304Z", 342,289, 342,328),
    dorm3: zone("dorm3", "M10 326H114V530H10Z", 62,384, 62,445),
    dorm2: zone("dorm2", "M114 396H246V530H114Z", 180,430, 180,483),
    dormp: zone("dormp", "M270 362H380V530H246V396H270Z", 313,416, 313,474),
  },
  gaps: "M10 277v35M49 264h35M114 278v33M144 264h42M218 315v30M324 362h31M114 344v32M140 396h35M270 368v22M170 98h90M380 143v73",
  furniture: "M20 242V110H99V132H40V242ZM59 115h26v12H59ZM277 115h90v85h-23v-62h-67ZM153 155h35v69h-35ZM135 158h12v23h-12ZM135 195h12v23h-12ZM228 266h66v6h-66ZM314 266h56v6h-56ZM20 471h84v50H20ZM20 508h84M125 511h110M256 509h114M396 26h116v78H396ZM454 375a42 42 0 1 1-1 0Z",
};
const compactPlan = {
  bounds: "0 0 540 390",
  rooms: {
    terraza: zone("terraza", "M10 260H530V380H10Z", 246,327, 320,320),
    salon: zone("salon", "M10 60H166V260H10Z", 88,137, 88,177),
    cocina: zone("cocina", "M166 128H248V211H326V260H166Z", 207,161, 207,201),
    recibidor: zone("recibidor", "M166 60H313V94H390V128H166Z", 225,100, 292,93),
    bano2: zone("bano2", "M248 128H326V211H248Z", 287,155, 287,186),
    banop: zone("banop", "M326 128H400V260H326Z", 363,172, 363,211),
    dormp: zone("dormp", "M390 103H530V260H400V128H390Z", 465,148, 465,208),
    dorm2: zone("dorm2", "M313 10H530V103H390V94H313Z", 408,48, 492,56),
  },
  gaps: "M225 60h33M166 88v30M181 128h30M268 128h30M340 94h30M390 106v19M400 147v30M48 260h76M198 260h52M427 260h70",
  furniture: "M24 153h22v71h72v21H24ZM53 78h70v30H53ZM178 239h132v11H178ZM256 240v10M282 240v10M336 235h54v14h-54ZM416 245h98v-63h-18v50h-80ZM327 22h23v60h-23ZM40 320a32 32 0 1 0 64 0a32 32 0 1 0-64 0M409 296h93v50h-93Z",
};
// Lucía y los demás pisos de su vertical comparten la misma distribución.
const rooms = familyPlan.rooms;
// marks: [{ room, text, hot }]. mini: sin nombres, para los chats y las fichas.
function floorPlan({ marks = [], selected = "", mini = false, layout = familyPlan, title = "Plano de la vivienda" }) {
  const by = Object.fromEntries(marks.map((m) => [m.room, m]));
  const body = Object.entries(layout.rooms)
    .map(([key, r]) => {
      const mark = by[key];
      const words = key.startsWith("dorm") ? r.name.split(" ") : [key === "banop" ? "Baño 1" : r.name];
      const label = mini
        ? ""
        : `<text x="${r.label[0]}" y="${r.label[1]}">${words.map((t, i) => `<tspan x="${r.label[0]}" dy="${i ? 19 : 0}">${t}</tspan>`).join("")}</text>`;
      const size = mini ? 30 : 17;
      const [px, py] = r.pin;
      const pin = mark
        ? `<g class="mark${mark.hot ? " hot" : ""}"><circle cx="${px}" cy="${py}" r="${size}"/><text x="${px}" y="${py + size * 0.36}" font-size="${size}">${mark.text}</text></g>`
        : "";
      const cls = `room${mark ? " with" : ""}${selected === key ? " sel" : ""}`;
      return mini
        ? `<g class="${cls}"><path d="${r.path}"/>${pin}</g>`
        : `<g class="${cls}" data-room="${key}" role="button" tabindex="0" aria-pressed="${selected === key}" aria-label="${r.name}, ${mark ? mark.text + (mark.text === 1 ? " aviso abierto" : " avisos abiertos") : "sin avisos abiertos"}" onclick="pickRoom('${key}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();pickRoom('${key}')}"><path d="${r.path}"/>${label}${pin}</g>`;
    })
    .join("");
  return `<svg class="plan${mini ? " mini" : ""}" viewBox="${layout.bounds}" ${mini ? `role="img" aria-label="${title}"` : `role="group" aria-label="${title}"`}><g>${body}</g><path class="furniture" d="${layout.furniture}"/><path class="gap" d="${layout.gaps}"/></svg>`;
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
    "1ºA": [{ room: "recibidor", title: "Puerta que roza", trade: "Carpintería", id: 1306, state: "Cita confirmada", open: true }],
  };
}
function pickRoom(key) {
  room = room === key ? "" : key;
  render();
  $(`[data-room="${key}"]`)?.focus({ preventScroll: true });
}
function planView() {
  const compact = home === "C";
  const layout = compact ? compactPlan : familyPlan;
  const rooms = layout.rooms;
  const all = compact ? {
    C: [
      { room: "terraza", title: "Baldosa suelta", trade: "Albañilería", id: 1301, state: "Pendiente de cita", open: true },
      { room: "bano2", title: "Grifo que gotea", trade: "Fontanería", id: 1302, state: "Cita confirmada", open: true },
    ],
  } : homeNotices(),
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
  const linked = (!room || room === "banop") && damp.length > 1 && (current === "all" || damp.includes(current));
  return `<div class="tabs layouts" aria-label="Distribución">
    <button aria-pressed="${!compact}" onclick="home=room='';render()">B · 3 dormitorios</button>
    <button aria-pressed="${compact}" onclick="home='C';room='';render()">C · 2 dormitorios</button>
  </div>
  <div class="line top">
    ${compact ? '<h3>Vivienda C 5ºA</h3>' : `<select aria-label="Vivienda" onchange="home=this.value;room='';render()">${[["all", "Toda la vertical A · B"], ...names.map((h) => [h, "B " + h + (h === "3ºA" ? " · Lucía" : "")])].map(([v, t]) => `<option value="${v}" ${v === current ? "selected" : ""}>${t}</option>`).join("")}</select>`}
    <select aria-label="Estancia" onchange="room=this.value;render()"><option value="">Todas las estancias (${open.length})</option>${Object.entries(rooms).map(([key,r]) => `<option value="${key}" ${key === room ? "selected" : ""}>${r.name} (${open.filter(n => n.room === key).length})</option>`).join("")}</select>
  </div>
  <div class="planbox"><div>${floorPlan({ layout, marks, selected: room, title: "Plano con los avisos abiertos por estancia" })}<p class="note">Toca una estancia para filtrar. Los números indican avisos abiertos. Esquema sin escala.</p></div>
  <div><h3>${room ? rooms[room].name : "Avisos por estancia"}${room ? button("Ver todas", "room='';render()", "subtle") : ""}</h3>
  ${shown.length ? `<ul class="notices">${Object.keys(rooms).flatMap((key) => shown.filter((n) => n.room === key)).map((n) => `<li class="${n.open ? "" : "off"}${n.hot ? " hot" : ""}"><b>${rooms[n.room].name}</b><span>${n.title}</span><small>${current === "all" ? "B " + n.home + " · " : ""}#${n.id} · ${n.trade} · ${n.state}</small></li>`).join("")}</ul>` : `<p class="note">${room ? "Sin avisos en esta estancia." : "Esta vivienda no tiene avisos."}</p>`}
  ${linked ? `<div class="box insight"><h3 class="line">${icon(4)} Posible causa común</h3><p>Humedad en el baño principal de ${damp.length} viviendas en vertical: ${damp.join(", ").replace(/, ([^,]*)$/, " y $1")}. Podría ser la bajante. Tiene que confirmarlo un técnico.</p>${inspection ? '<p class="closed" role="status">✓ Inspección solicitada a Aguaclara</p>' : button("Pedir inspección de la bajante", "inspection=true;render()", "approve")}</div>` : ""}</div></div>`;
}
