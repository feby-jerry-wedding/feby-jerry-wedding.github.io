/**
 * Penyimpan RSVP dan ucapan undangan ke Google Sheet.
 * Tempel seluruh isi file ini di Google Sheet: Ekstensi > Apps Script.
 * Untuk menyembunyikan ucapan: isi kolom "Sembunyikan" dengan x, atau hapus barisnya.
 * @OnlyCurrentDoc
 */
const JUDUL = ["Waktu", "Nama", "Kehadiran", "Ucapan", "Sembunyikan"];

function lembar_() {
  const buku = SpreadsheetApp.getActiveSpreadsheet();
  let s = buku.getSheetByName("Ucapan");
  if (!s) { s = buku.insertSheet("Ucapan"); s.appendRow(JUDUL); s.setFrozenRows(1); }
  return s;
}

function baris_(s) {
  const n = s.getLastRow() - 1;
  return n > 0 ? s.getRange(2, 1, n, JUDUL.length).getValues() : [];
}

// Hanya nama, ucapan, dan waktu yang dikirim ke web. Kehadiran tetap pribadi.
function daftar_(s) {
  return baris_(s)
    .filter(b => String(b[3]).trim() && !String(b[4]).trim())
    .slice(-500).reverse()
    .map(b => ({ nama: String(b[1]), ucapan: String(b[3]), waktu: new Date(b[0]).getTime() || 0 }));
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ ok: true, daftar: daftar_(lembar_()) });
}

function doPost(e) {
  const kunci = LockService.getScriptLock();
  try {
    kunci.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const nama = String(d.nama || "").trim().slice(0, 80);
    const ucapan = String(d.ucapan || "").trim().slice(0, 600);
    const hadir = d.hadir === "Hadir" ? "Hadir" : "Belum dapat hadir";
    if (!nama || d.situs) return json_({ ok: false });
    const s = lembar_();
    const sama = baris_(s).some(b => String(b[1]) === nama && String(b[2]) === hadir && String(b[3]) === ucapan);
    // Tanda petik di depan membuat isi selalu dibaca sebagai teks, bukan rumus.
    if (!sama) s.appendRow([new Date(), "'" + nama, hadir, ucapan ? "'" + ucapan : "", ""]);
    SpreadsheetApp.flush();
    return json_({ ok: true, daftar: daftar_(s) });
  } catch (err) {
    return json_({ ok: false });
  } finally {
    kunci.releaseLock();
  }
}
