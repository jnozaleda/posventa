// La primera hoja sigue la plantilla de la demo. Los chats siguen usando la cartera ficticia.
function openExcel() {
  const dialog = $("dialog");
  dialog.innerHTML = `<div class="line"><h2 class="grow">Analizar Excel</h2>${button("Cerrar", "$('dialog').close()", "subtle")}</div>
 <p>Selecciona un .xlsx anonimizado. El análisis se hace en este navegador y dura hasta que recargues la página.</p>
 <div class="file">
 <input hidden type="file" id="book" accept=".xlsx" aria-label="Libro de incidencias">
 ${button(icon(3) + "Elegir archivo", "$('#book').click()", "upload")}
 ${button("Probar con el ejemplo", "analyze()")}
 <a href="posventa.xlsx" download>Descargar plantilla con 247 avisos ↓</a></div>
 <p class="note">Primera hoja · Hasta 2 MB y 5.000 filas. Usa las columnas Referencia, Promoción, Mes (hasta seis meses seguidos), Oficio y Estado (Abierta o Resuelta).</p>
 <p class="note">Los chats siguen usando datos ficticios.</p>
 <div role="status"></div>`;
  $("#book").onchange = (e) => {
    if (e.target.files.length) analyze(e.target.files[0]);
  };
  // El visor de Claude no permite descargas desde la página.
  if (window.top !== window) dialog.querySelector("a[download]").remove();
  dialog.showModal();
}
function normalizeBook([headers = [], ...lines]) {
  const text = (x) => String(x ?? "").trim();
  const normalize = (x) =>
    text(x)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const fields = headers.map(normalize);
  const indexes = ["referencia", "promocion", "mes", "oficio", "estado"].map(
    (k) => fields.indexOf(k),
  );
  if (indexes.includes(-1))
    throw Error("Faltan columnas. Descarga la plantilla para ver el formato.");
  if (!lines.length || lines.length > 5000)
    throw Error("Elige un libro con entre 1 y 5.000 incidencias.");
  const escape = (value) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const parsed = lines.map((row, i) => {
    const [id, project, month, trade, state] = indexes.map((n) => text(row[n]));
    const m = monthNames.findIndex(
      (x) => normalize(x).slice(0, 3) === normalize(month).slice(0, 3),
    );
    const status = normalize(state);
    if (
      !id ||
      !project ||
      !trade ||
      m < 0 ||
      !["abierta", "resuelta"].includes(status)
    )
      throw Error(
        "Revisa la fila " +
          (i + 2) +
          ". Completa las cinco columnas según la plantilla.",
      );
    return [
      id,
      escape(project),
      m,
      escape(trade),
      Number(status === "abierta"),
    ];
  });
  // Busca los seis meses seguidos más recientes que cubren todo el libro.
  const present = [...new Set(parsed.map((r) => r[2]))];
  const window = baseMonths
    .concat(baseMonths.map((m) => (m + 6) % 12))
    .map((_, back) => monthWindow((today.getMonth() - back + 12) % 12))
    .find((w) => present.every((m) => w.includes(m)));
  if (!window) throw Error("El libro debe cubrir como máximo seis meses seguidos.");
  parsed.forEach((r) => (r[2] = window.indexOf(r[2])));
  return { data: parsed, months: window };
}
async function analyze(file) {
  const dialog = $("dialog"),
    status = dialog.querySelector("[role=status]");
  const actions = dialog.querySelectorAll(".file button");
  actions.forEach((el) => (el.disabled = true));
  status.textContent = "Analizando incidencias…";
  $("#book").value = "";
  try {
    if (file && (!/\.xlsx$/i.test(file.name) || file.size > 2000000))
      throw Error("Selecciona un archivo .xlsx de hasta 2 MB.");
    let sheet;
    try {
      // El ejemplo usa los mismos avisos que la plantilla, con los meses al día.
      sheet = file
        ? await readXlsxFile(file)
        : [
            ["Referencia", "Promoción", "Mes", "Oficio", "Estado"],
            ...base.map(([id, project, m, trade, open]) => [
              id,
              project,
              short(baseMonths[m]),
              trade,
              open ? "Abierta" : "Resuelta",
            ]),
          ];
    } catch {
      throw Error(
        "No se pudo leer el libro. Comprueba el archivo o prueba con la plantilla.",
      );
    }
    if (!dialog.open || !status.isConnected) return;
    const { data, months } = normalizeBook(sheet);
    imported = { data, months, label: file ? "Excel local" : "Excel de ejemplo" };
    site = ins = 0;
    dialog.close();
    go(0);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    actions.forEach((el) => (el.disabled = false));
  }
}
