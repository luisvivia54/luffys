/**
 * Luffy's Workshop — guarda cada Carta a Santa en la pestaña "Cartas".
 * Pégalo en la hoja: Extensiones → Apps Script. Luego Implementar → Nueva implementación →
 * Aplicación web (Ejecutar como: yo · Quién tiene acceso: cualquier usuario).
 * No guarda el nombre de la niña o niño. Sí guarda su mensaje a Santa (columna P).
 */
const HOJA = "Cartas";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.consentimientos || !d.consentimientos.cartaPorWhatsApp) {
      return ContentService.createTextOutput("sin consentimiento");
    }
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
    const deseos = (d.deseos || []).map((x) => x.nombre).slice(0, 5);
    while (deseos.length < 5) deseos.push("");
    const a = d.adulto || {};
    hoja.appendRow([
      new Date(d.fecha || Date.now()), d.id || "", (d.nino && d.nino.edad) || "", ...deseos, d.algoMas || "",
      a.zona || "", a.presupuesto || "", a.parentesco || "", a.nombre || "",
      "'" + String(a.whatsapp || ""), d.consentimientos.promociones ? "Sí" : "No",
      String(d.mensaje || "").slice(0, 300),
    ]);
    return ContentService.createTextOutput("ok");
  } catch (err) {
    return ContentService.createTextOutput("error: " + err);
  } finally {
    lock.releaseLock();
  }
}

/** Para probar desde el editor: ▶ Ejecutar → probar. Agrega una fila de ejemplo que puedes borrar. */
function probar() {
  doPost({ postData: { contents: JSON.stringify({
    fecha: new Date().toISOString(), id: "PRUEBA", nino: { edad: 8 },
    deseos: [{ nombre: "Calendario squishies" }], algoMas: "", mensaje: "Querido Santa: este año aprendí a andar en bici.", adulto: { zona: "Tec CCM", presupuesto: "", parentesco: "Mamá", nombre: "Prueba", whatsapp: "525500000000" },
    consentimientos: { cartaPorWhatsApp: true, promociones: false },
  }) } });
}
