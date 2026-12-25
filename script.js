// =============================================
// DATA UNDANGAN: CUKUP EDIT BAGIAN INI
// =============================================
const weddingData = {
  bride: "Feby",
  brideFull: "Feby Rumailay",
  brideBorn: "Rumalait, 17 Februari 1997",
  brideOrder: "Putri pertama dari",
  brideParents: "Bapak Yohanis Rumailay & Ibu Elsye Hetharie",
  bridePhoto: "",            // contoh: "images/feby.jpg" (foto tegak 3:4)

  groom: "Jerry",
  groomFull: "Wilkhelman Y Rompah",
  groomBorn: "Sorong, 17 Mei 1999",
  groomOrder: "Putra ketiga dari",
  groomParents: "Bapak Alfianus Rompah & Ibu Deti Datu Bakka",
  groomPhoto: "",            // contoh: "images/jerry.jpg"

  eventName: "Pemberkatan Pernikahan",
  dateLabel: "Rabu, 17 Februari 2027",
  timeLabel: "Pukul 10.00 WIT – selesai",
  dateISO: "2027-02-17T10:00:00+09:00",   // WIT = +09:00
  venue: "GMS Masohi",
  address: "Jl. Geser No. 7 (belakang Kantor Kejaksaan Negeri Maluku Tengah), Namaelo, Kec. Kota Masohi, Kabupaten Maluku Tengah, Maluku",
  mapUrl: "https://maps.app.goo.gl/5AXbygaoDnNiTaEs9?g_st=ac",
  dressCode: [["Pink", "#e8a9b5"], ["Matcha", "#93a56b"], ["Burgundy", "#6d1f35"]],

  // Galeri tampil otomatis setelah diisi. Contoh: ["images/1.jpg", "images/2.jpg"]
  gallery: [],

  // Nomor penerima RSVP, contoh 62812xxxxxxxx. Jika kosong, tamu memilih sendiri kontak di WhatsApp.
  whatsappNumber: "",
  // Alamat Web App Google Apps Script (berakhiran /exec). Jika kosong, RSVP memakai WhatsApp
  // dan daftar ucapan disembunyikan. Cara membuatnya ada di README.
  wishesUrl: "https://script.google.com/macros/s/AKfycbz0nRuV_RpGiCnvefVKMGyP5Wv7jXmWu2tw4kE_bVUG2W6X_uNUkBaphW28g40FKBXc1A/exec",
  music: "music/lagu.mp3",

  // Stiker Ucapan Virtual (model checkout 3 langkah ala IndoInvite, siap dihubungkan ke Payment Gateway CV)
  gift: {
    enabled: true,
    // Nama CV / penyelenggara pembayaran yang tampil di catatan checkout (opsional)
    merchantName: "",
    // URL backend payment gateway CV Anda (mis. endpoint Xendit / Midtrans / Duitku / Tripay).
    // Jika kosong, alur pemilihan & pembayaran stiker tetap bisa dicoba dalam mode pratinjau.
    paymentEndpoint: "",
    // Koleksi stiker / kado virtual (icon: rose, candle, star, bouquet, rings, cake, crown, castle)
    items: [
      { id: "rose", name: "Mawar Blush", price: 35000, icon: "rose" },
      { id: "candle", name: "Lilin Doa", price: 50000, icon: "candle" },
      { id: "star", name: "Bintang Emas", price: 75000, icon: "star" },
      { id: "bouquet", name: "Buket Cinta", price: 100000, icon: "bouquet" },
      { id: "rings", name: "Cincin Abadi", price: 150000, icon: "rings" },
      { id: "cake", name: "Kue Bahagia", price: 250000, icon: "cake" },
      { id: "crown", name: "Mahkota Kasih", price: 500000, icon: "crown" },
      { id: "castle", name: "Kastil Impian", price: 1000000, icon: "castle" }
    ],
    // Rekening bank / e-wallet opsional untuk opsi "Atau kirim tanda kasih langsung"
    // Contoh: { bank: "BCA", number: "1234567890", name: "Feby Rumailay" }
    accounts: []
  }
};

(() => {
const D = weddingData, $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Isi teks */
all("[data-t]").forEach(e => { e.textContent = D[e.dataset.t]; });
all("[data-i]").forEach(e => { e.textContent = D[e.dataset.i][0]; });
const guest = (new URLSearchParams(location.search).get("to") || "").trim();
if (guest) { $("guestName").textContent = guest; $("rsvpName").value = guest; }
const [day, num, ...rest] = D.dateLabel.replace(",", "").split(" ");
[["span", day], ["b", num], ["span", rest.join(" ")]].forEach(([t, v]) => { const e = document.createElement(t); e.textContent = v; $("heroDate").append(e); });
D.dressCode.forEach(([name, color]) => { const li = document.createElement("li"), i = document.createElement("i"); i.style.background = color; li.append(i, name); $("dress").append(li); });

/* Foto */
const photo = (src, alt) => { const i = new Image(); i.src = src; i.alt = alt; i.onerror = () => i.remove(); return i; };
if (D.bridePhoto) $("bridePhoto").append(photo(D.bridePhoto, D.brideFull));
if (D.groomPhoto) $("groomPhoto").append(photo(D.groomPhoto, D.groomFull));
if (D.gallery.length) {
  $("galeri").hidden = $("navGaleri").hidden = false;
  D.gallery.forEach((s, i) => $("photos").append(photo(s, `Foto ${D.bride} dan ${D.groom} ${i + 1}`)));
}

/* Peta & kalender */
const place = `${D.venue}, ${D.address}`, start = new Date(D.dateISO);
$("mapLink").href = D.mapUrl || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(place);
const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
$("calLink").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: `Pernikahan ${D.bride} & ${D.groom}`, dates: `${stamp(start)}/${stamp(new Date(+start + 3 * 36e5))}`, location: place });

/* Hitung mundur */
let timer;
function tick() {
  const s = Math.floor((start - Date.now()) / 1000);
  if (s <= 0) { clearInterval(timer); $("countdown").classList.add("done"); $("countdown").textContent = "Hari bahagia kami telah tiba"; return; }
  [["days", s / 86400], ["hours", s / 3600 % 24], ["minutes", s / 60 % 60], ["seconds", s % 60]].forEach(([id, v]) => { $(id).textContent = String(Math.floor(v)).padStart(2, "0"); });
}
timer = setInterval(tick, 1000); tick();

/* Musik: mulai saat undangan dibuka, berhenti saat tab ditinggalkan */
const audio = new Audio(); audio.preload = "none"; audio.loop = true; audio.volume = .7; audio.src = D.music;
const btn = $("music"), sync = () => btn.setAttribute("aria-pressed", String(!audio.paused));
["play", "pause"].forEach(n => audio.addEventListener(n, sync));
audio.addEventListener("error", () => { btn.hidden = true; });
const play = () => audio.play().catch(sync);
btn.onclick = () => audio.paused ? play() : audio.pause();
let resume = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { resume = !audio.paused; audio.pause(); } else if (resume) play();
});

/* Kelopak bunga: hanya di sampul dan halaman pembuka, di belakang teks */
const cv = document.createElement("canvas"), g = cv.getContext("2d"); cv.className = "petals";
let W, H, P = [], visible = true;
const colors = ["#f3c9cf", "#e3a5b0", "#f4dfc6", "#e6c88e"], rnd = (a, b) => a + Math.random() * (b - a);
const fit = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; };
if (!calm) {
  $("intro").prepend(cv); fit(); addEventListener("resize", fit);
  P = Array.from({ length: innerWidth < 700 ? 14 : 24 }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(5, 11), a: rnd(0, 6), s: rnd(0, 6), v: rnd(.5, 1.3), c: colors[Math.random() * 4 | 0] }));
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(cv);
  (function draw() {
    requestAnimationFrame(draw);
    if (!visible) return;
    g.clearRect(0, 0, W, H); g.globalAlpha = .75;
    P.forEach(p => {
      p.s += .025; p.a += .012; p.y += p.v; p.x += Math.sin(p.s) * .6;
      if (p.y > H + 15) { p.y = -15; p.x = rnd(0, W); }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.abs(Math.cos(p.s)) * .6 + .4);
      g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.r); g.bezierCurveTo(p.r, -p.r * .6, p.r * .8, p.r * .7, 0, p.r); g.bezierCurveTo(-p.r * .8, p.r * .7, -p.r, -p.r * .6, 0, -p.r); g.fill(); g.restore();
    });
  })();
}

/* Muncul saat digulir */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: .12 });
all(".rv").forEach(e => seen.observe(e));

/* Navigasi bawah */
const links = all("#nav a").filter(a => !a.hidden);
const mark = () => {
  let cur = links[0];
  links.forEach(a => { if (document.querySelector(a.getAttribute("href")).getBoundingClientRect().top < innerHeight / 2) cur = a; });
  links.forEach(a => { a.classList.toggle("on", a === cur); a === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
};
addEventListener("scroll", mark, { passive: true });

/* Buka undangan */
let opened = false;
$("intro").addEventListener("click", () => {
  if (opened) return; opened = true; play();
  const show = () => {
    $("intro").hidden = true; $("invitation").hidden = $("nav").hidden = false;
    if (!calm) { $("home").prepend(cv); fit(); }
    scrollTo({ top: 0, behavior: "instant" }); mark();
  };
  if (calm) return show();
  const gate = document.createElement("div"); gate.className = "gate"; gate.innerHTML = "<i></i><i></i>"; document.body.append(gate);
  setTimeout(() => { show(); gate.classList.add("open"); }, 700);
  setTimeout(() => gate.remove(), 2200);
});

/* RSVP dan ucapan: tersimpan di Google Sheet, atau lewat WhatsApp jika wishesUrl kosong */
if (D.wishesUrl) {
  $("rsvpTitle").textContent = "Kehadiran dan ucapan";
  $("rsvpSend").textContent = "Kirim";
  $("wishes").hidden = false;
}
$("formNote").textContent = D.wishesUrl ? "Nama dan ucapan Anda akan tampil di bawah. Status kehadiran hanya dilihat mempelai." : D.whatsappNumber ? "WhatsApp akan terbuka dengan pesan yang sudah terisi." : `WhatsApp akan terbuka. Pilih kontak ${D.bride} atau ${D.groom}, lalu kirim.`;
let wishes = [], shown = 9, sky;
function renderWishes() {
  $("wishTitle").textContent = wishes.length ? `${wishes.length} ucapan dan doa` : "";
  $("wishNote").hidden = wishes.length > 0;
  $("wishNote").textContent = "Jadilah yang pertama menuliskan ucapan dan doa.";
  $("wishList").replaceChildren(...wishes.slice(0, shown).map(w => {
    const li = document.createElement("li"), name = document.createElement("strong"), text = document.createElement("p"), time = document.createElement("time");
    name.textContent = w.nama; text.textContent = w.ucapan;
    if (w.waktu) time.textContent = new Date(w.waktu).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    li.append(text, name, time); return li;
  }));
  $("wishMore").hidden = wishes.length <= shown;
  if (sky) sky.setCount(wishes.length);
}
$("wishMore").onclick = () => { shown += 20; renderWishes(); };
async function callWishes(options) {
  const r = await (await fetch(D.wishesUrl, options)).json();
  if (!r.ok) throw new Error("ditolak");
  wishes = r.daftar; renderWishes();
}
if (D.wishesUrl) callWishes().catch(() => { $("wishNote").textContent = "Ucapan belum dapat dimuat. Coba muat ulang halaman ini."; });

/* Langit lentera 3D: baru dimuat saat tamu mendekati bagian ucapan. Tanpa WebGL, latar langit biasa tetap tampil. */
if (D.wishesUrl) {
  const near = new IntersectionObserver(async e => {
    if (!e.some(x => x.isIntersecting)) return;
    near.disconnect();
    try { sky = (await import("./langit.min.js?v=2")).createSky($("sky"), calm); sky.setCount(wishes.length); } catch { $("sky").remove(); }
  }, { rootMargin: "900px" });
  near.observe($("wishes"));
}

async function sendWish() {
  const btn = $("rsvpSend"), note = $("formNote");
  const prevLen = wishes.length, prevFirst = wishes[0] ? JSON.stringify(wishes[0]) : "";
  btn.disabled = true; btn.textContent = "Mengirim…";
  try {
    // Tanpa header JSON, supaya browser tidak mengirim preflight yang ditolak Apps Script
    await callWishes({ method: "POST", body: JSON.stringify({ nama: $("rsvpName").value.trim(), hadir: document.querySelector("[name=status]:checked").value, ucapan: $("rsvpMessage").value.trim(), situs: $("rsvpSite").value }) });
    const wished = $("rsvpMessage").value.trim();
    const isNew = wishes.length > prevLen || (wishes[0] && JSON.stringify(wishes[0]) !== prevFirst);
    $("rsvpMessage").value = "";
    note.textContent = "Terima kasih, konfirmasi Anda sudah kami terima.";
    if (wished) {
      if (isNew && $("wishList").firstChild) $("wishList").firstChild.classList.add("new");
      $("wishes").scrollIntoView({ behavior: calm ? "instant" : "smooth" });
      if (isNew && sky && !calm) setTimeout(() => sky.launch(), 700);
    }
  } catch { note.textContent = "Belum terkirim. Periksa koneksi internet, lalu coba lagi."; }
  btn.disabled = false; btn.textContent = "Kirim";
}

$("rsvpForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!$("rsvpName").value.trim()) { $("rsvpName").value = ""; $("rsvpName").reportValidity(); return; }
  if (D.wishesUrl) return sendWish();
  const msg = $("rsvpMessage").value.trim(), status = document.querySelector("[name=status]:checked").value;
  const text = `Konfirmasi undangan ${D.bride} & ${D.groom}\nNama: ${$("rsvpName").value.trim()}\nKehadiran: ${status}` + (msg ? `\nUcapan: ${msg}` : "");
  open(`https://wa.me/${D.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});

/* Stiker Ucapan Virtual (checkout 3 langkah siap integrasi payment gateway CV) */
const G = D.gift;
if (G && G.enabled && Array.isArray(G.items) && G.items.length) {
  $("gift").hidden = false;
  const rp = n => "Rp" + Number(n || 0).toLocaleString("id-ID");
  const STICKER_SVG = {
    rose: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 34v22" stroke="#66754d" stroke-width="3.2" stroke-linecap="round"/><path d="M32 45c-6-1-11-5-12-10 6 0 11 4 12 10z" fill="#93a56b"/><path d="M32 48c6-1 11-5 12-10-6 0-11 4-12 10z" fill="#66754d"/><circle cx="32" cy="23" r="13" fill="#d9adb0"/><path d="M22 21c0-6 5-10 10-10s10 4 10 10c0 7-5 12-10 12s-10-5-10-12z" fill="#e8a9b5"/><path d="M27 21a5 5 0 0 1 10 0c0 4-3 6-5 6s-5-2-5-6z" fill="#7b3049"/><path d="M30 20a2.5 2.5 0 0 1 5 0c0 2-1.5 3-2.5 3s-2.5-1-2.5-3z" fill="#d9adb0"/><circle cx="48" cy="14" r="2" fill="#e9c98a"/><circle cx="17" cy="16" r="1.5" fill="#e9c98a"/></svg>`,
    candle: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="18" r="12" fill="#e9c98a" opacity=".32"/><path d="M32 8c5 6 7 10 7 14a7 7 0 0 1-14 0c0-4 2-8 7-14z" fill="#e9c98a"/><path d="M32 14c2.5 3.2 3.5 5.4 3.5 7.5a3.5 3.5 0 0 1-7 0c0-2.1 1-4.3 3.5-7.5z" fill="#fff6dc"/><rect x="21" y="29" width="22" height="24" rx="5" fill="#f8f1ea" stroke="#d9adb0" stroke-width="2"/><path d="M21 34c3 3 6-2 10 1s7-3 12 0" stroke="#e9c98a" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="54" rx="15" ry="3.5" fill="#7b3049"/></svg>`,
    star: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="20" fill="#e9c98a" opacity=".2"/><path d="M32 8l5.5 16.5L54 30l-13.2 9.6L45.8 56 32 45.8 18.2 56l5-16.4L10 30l16.5-5.5z" fill="#e9c98a" stroke="#c39a5c" stroke-width="1.8" stroke-linejoin="round"/><path d="M32 16l3.2 9.6 9.8 3.4-7.6 5.6 2.8 9.4-8.2-5.8-8.2 5.8 2.8-9.4-7.6-5.6 9.8-3.4z" fill="#fff6dc" opacity=".8"/><circle cx="15" cy="14" r="2.2" fill="#e8a9b5"/><circle cx="50" cy="16" r="1.8" fill="#d9adb0"/><circle cx="51" cy="48" r="2" fill="#e9c98a"/></svg>`,
    bouquet: `<svg viewBox="0 0 64 64" fill="none"><path d="M22 36l10 21 10-21z" fill="#f1e1dc" stroke="#c39a5c" stroke-width="1.8" stroke-linejoin="round"/><path d="M23 36c6 3 12 3 18 0" stroke="#7b3049" stroke-width="3" stroke-linecap="round"/><path d="M27 44c2-2 8-2 10 0" stroke="#e9c98a" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="28" r="6" fill="#93a56b"/><circle cx="44" cy="28" r="6" fill="#93a56b"/><circle cx="32" cy="18" r="8" fill="#e8a9b5"/><circle cx="22" cy="25" r="7" fill="#7b3049"/><circle cx="42" cy="25" r="7" fill="#d9adb0"/><circle cx="32" cy="28" r="7" fill="#fff6dc" stroke="#d9adb0" stroke-width="1.5"/><circle cx="32" cy="28" r="2.8" fill="#e9c98a"/><circle cx="22" cy="25" r="2.2" fill="#e8a9b5"/><circle cx="42" cy="25" r="2.2" fill="#7b3049"/></svg>`,
    rings: `<svg viewBox="0 0 64 64" fill="none"><path d="M36 10l6 6-6 6-6-6z" fill="#fff6dc" stroke="#c39a5c" stroke-width="1.5" stroke-linejoin="round"/><circle cx="24" cy="36" r="13" stroke="#c39a5c" stroke-width="4.5"/><circle cx="24" cy="36" r="13" stroke="#e9c98a" stroke-width="2"/><circle cx="40" cy="36" r="13" stroke="#7b3049" stroke-width="4.5"/><circle cx="40" cy="36" r="13" stroke="#d9adb0" stroke-width="2"/><path d="M32 25.5a13 13 0 0 1 2.2 4" stroke="#e9c98a" stroke-width="4.5" stroke-linecap="round"/><path d="M16 14l1.2 3.4 3.4 1.2-3.4 1.2L16 23.2l-1.2-3.4-3.4-1.2 3.4-1.2z" fill="#e9c98a"/></svg>`,
    cake: `<svg viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="54" rx="22" ry="4" fill="#c39a5c" opacity=".45"/><rect x="13" y="34" width="38" height="19" rx="4" fill="#f8f1ea" stroke="#d9adb0" stroke-width="1.8"/><rect x="20" y="19" width="24" height="16" rx="4" fill="#fffaf6" stroke="#d9adb0" stroke-width="1.8"/><path d="M13 40c4 3 7-2 11 1s7-3 11 0 7-3 11 0 5-1 5-1" stroke="#e8a9b5" stroke-width="3" stroke-linecap="round"/><path d="M20 24c4 3 7-2 12 1s8-2 12-1" stroke="#e9c98a" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="14" r="4" fill="#7b3049"/><circle cx="25" cy="16" r="2.8" fill="#e8a9b5"/><circle cx="39" cy="16" r="2.8" fill="#93a56b"/><circle cx="32" cy="14" r="1.2" fill="#e9c98a"/></svg>`,
    crown: `<svg viewBox="0 0 64 64" fill="none"><path d="M11 42L8 21l14 10 10-16 10 16 14-10-3 21z" fill="#e9c98a" stroke="#c39a5c" stroke-width="2" stroke-linejoin="round"/><rect x="11" y="42" width="42" height="8" rx="3.5" fill="#7b3049" stroke="#c39a5c" stroke-width="1.8"/><circle cx="8" cy="19" r="3" fill="#e8a9b5"/><circle cx="32" cy="13" r="3.5" fill="#fff6dc" stroke="#c39a5c" stroke-width="1.5"/><circle cx="56" cy="19" r="3" fill="#e8a9b5"/><circle cx="22" cy="46" r="2" fill="#e9c98a"/><circle cx="32" cy="46" r="2.5" fill="#e8a9b5"/><circle cx="42" cy="46" r="2" fill="#e9c98a"/></svg>`,
    castle: `<svg viewBox="0 0 64 64" fill="none"><circle cx="15" cy="14" r="2" fill="#e9c98a"/><circle cx="50" cy="16" r="2.2" fill="#e9c98a"/><path d="M12 53V31h8v22M44 53V31h8v22" fill="#f1e1dc" stroke="#7b3049" stroke-width="1.8" stroke-linejoin="round"/><rect x="20" y="25" width="24" height="28" fill="#fffaf6" stroke="#7b3049" stroke-width="1.8"/><path d="M10 31l6-11 6 11zM42 31l6-11 6 11z" fill="#d9adb0" stroke="#7b3049" stroke-width="1.6" stroke-linejoin="round"/><path d="M23 25l9-13 9 13z" fill="#7b3049"/><path d="M32 12V7" stroke="#c39a5c" stroke-width="2" stroke-linecap="round"/><path d="M32 7l6 2-6 2" fill="#e9c98a"/><path d="M27 53v-9a5 5 0 0 1 10 0v9z" fill="#e8a9b5" stroke="#7b3049" stroke-width="1.6"/><path d="M8 53h48" stroke="#c39a5c" stroke-width="2.5" stroke-linecap="round"/></svg>`
  };
  const artOf = icon => STICKER_SVG[icon] || STICKER_SVG.rose;

  const METHOD_LABEL = {
    QRIS: "QRIS",
    VA_BCA: "BCA Virtual Account",
    VA_MANDIRI: "Mandiri Virtual Account",
    VA_BNI: "BNI Virtual Account",
    VA_BRI: "BRI Virtual Account",
    EW_GOPAY: "GoPay",
    EW_OVO: "OVO",
    EW_DANA: "DANA",
    EW_SHOPEEPAY: "ShopeePay"
  };
  const copyText = async (text, btn) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    if (!btn || btn.classList.contains("ok")) return;
    const old = btn.innerHTML;
    btn.classList.add("ok"); btn.textContent = "Tersalin";
    setTimeout(() => { btn.classList.remove("ok"); btn.innerHTML = old; }, 1800);
  };
  const renderAccountItem = acc => {
    const li = document.createElement("li"), info = document.createElement("div");
    const bank = document.createElement("div"); bank.className = "gift-acc-bank"; bank.textContent = acc.bank;
    const num = document.createElement("div"); num.className = "gift-acc-num"; num.textContent = acc.number;
    const name = document.createElement("div"); name.className = "gift-acc-name"; name.textContent = "a.n. " + acc.name;
    info.append(bank, num, name);
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "gift-copy";
    btn.innerHTML = '<svg aria-hidden="true"><use href="#i-copy"/></svg>Salin';
    btn.onclick = () => copyText(String(acc.number).replace(/\s+/g, ""), btn);
    li.append(info, btn);
    return li;
  };

  /* Preview 3 stiker unggulan di kartu utama */
  [G.items[0], G.items[3] || G.items[1], G.items[4] || G.items[2]].filter(Boolean).forEach(item => {
    const s = document.createElement("span"); s.innerHTML = artOf(item.icon); $("giftShowcase").append(s);
  });

  $("giftCardNote").textContent = G.paymentEndpoint
    ? `Pembelian stiker diproses aman melalui ${G.merchantName || "payment gateway resmi"}.`
    : "Sistem pembayaran otomatis (Payment Gateway CV) sedang disiapkan — Anda tetap bisa mencoba alur pemilihan stikernya.";
  $("giftTerms").textContent = G.paymentEndpoint
    ? `Transaksi diproses melalui ${G.merchantName || "payment gateway resmi"}. Pastikan stiker, jumlah, dan metode pembayaran sudah sesuai.`
    : "Mode pratinjau: belum ada transaksi nyata yang diproses sampai endpoint Payment Gateway CV dihubungkan.";
  $("giftSumTo").textContent = `${D.bride} & ${D.groom}`;

  if (Array.isArray(G.accounts) && G.accounts.length) {
    $("giftDirect").hidden = false;
    G.accounts.forEach(acc => $("giftAccounts").append(renderAccountItem(acc)));
  }

  let step = 1, selected = G.items[0], qty = 1, lastFocus = null;
  const totalOf = () => selected.price * qty;
  const itemCards = G.items.map(item => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "gift-sticker"; b.setAttribute("role", "radio"); b.dataset.id = item.id;
    const art = document.createElement("span"); art.className = "gs-art"; art.setAttribute("aria-hidden", "true"); art.innerHTML = artOf(item.icon);
    const nm = document.createElement("span"); nm.className = "gs-name"; nm.textContent = item.name;
    const pr = document.createElement("span"); pr.className = "gs-price"; pr.textContent = rp(item.price);
    const bt = document.createElement("span"); bt.className = "gs-btn"; bt.textContent = "Pilih";
    b.append(art, nm, pr, bt);
    b.onclick = () => { selected = item; qty = 1; $("giftErr1").textContent = ""; syncSelection(); };
    $("giftStickers").append(b);
    return b;
  });

  const syncSelection = () => {
    itemCards.forEach(b => {
      const on = b.dataset.id === selected.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", String(on));
      b.querySelector(".gs-btn").textContent = on ? "Terpilih" : "Pilih";
    });
    const label = `${selected.name} × ${qty}`, tot = totalOf();
    $("giftPickedName").textContent = selected.name;
    $("giftPickedUnit").textContent = `${rp(selected.price)} / stiker`;
    $("giftQtyVal").textContent = String(qty);
    $("giftQtyMinus").disabled = qty <= 1;
    $("giftQtyPlus").disabled = qty >= 20;
    $("giftTotal").textContent = $("giftChipAmt").textContent = $("giftSumAmt").textContent = rp(tot);
    $("giftChipName").textContent = label;
    $("giftSumItem").textContent = label;
    $("giftChipIcon").innerHTML = artOf(selected.icon);
  };
  $("giftQtyMinus").onclick = () => { if (qty > 1) { qty--; syncSelection(); } };
  $("giftQtyPlus").onclick = () => { if (qty < 20) { qty++; syncSelection(); } };
  $("giftAnon").addEventListener("change", e => {
    $("giftName").disabled = e.target.checked;
    if (e.target.checked) $("giftErr2").textContent = "";
  });
  $("giftSenderForm").addEventListener("submit", e => { e.preventDefault(); $("giftNext").click(); });
  if (guest && !$("giftName").value) $("giftName").value = guest;
  syncSelection();

  const titles = ["", "Pilih stiker", "Data pengirim", "Metode pembayaran", "Instruksi pembayaran"];
  const setStep = n => {
    step = n;
    $("giftModalTitle").textContent = titles[n];
    all("#giftModal .gift-pane").forEach(p => { p.hidden = Number(p.dataset.step) !== n; });
    all("#giftSteps li").forEach((li, i) => {
      li.classList.toggle("on", i + 1 === n);
      li.classList.toggle("done", i + 1 < n);
    });
    $("giftSteps").hidden = n === 4;
    $("giftFoot").hidden = n === 4;
    $("giftBack").hidden = n === 1;
    $("giftNext").disabled = false;
    $("giftNext").textContent = n === 1 ? "Lanjutkan" : n === 2 ? "Pilih Pembayaran" : "Bayar Sekarang";
    const body = document.querySelector("#giftModal .gift-body");
    if (body) body.scrollTop = 0;
  };

  const openModal = () => {
    lastFocus = document.activeElement;
    setStep(1);
    $("giftModal").hidden = false;
    document.body.classList.add("modal-open");
    $("giftModal").querySelector(".gift-close").focus();
  };
  const closeModal = () => {
    $("giftModal").hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  };
  $("openGift").onclick = openModal;
  all("[data-gift-close]").forEach(el => { el.onclick = closeModal; });
  addEventListener("keydown", e => { if (e.key === "Escape" && !$("giftModal").hidden) closeModal(); });
  $("giftEditAmt").onclick = () => setStep(1);
  $("giftBack").onclick = () => { if (step > 1) setStep(step - 1); };

  const mkRow = (label, value) => {
    const d = document.createElement("div"), s = document.createElement("span"), b = document.createElement("b");
    s.textContent = label; b.textContent = value; d.append(s, b); return d;
  };
  const showResult = ({ wait, title, desc, order, methodLabel, vaNumber, qrUrl, checkoutUrl, icon }) => {
    const wrap = $("giftResult"); wrap.replaceChildren();
    const ic = document.createElement("div"); ic.className = "gift-res-ic" + (wait ? " wait" : "");
    ic.innerHTML = wait ? artOf(icon) : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const h = document.createElement("h4"); h.textContent = title;
    const p = document.createElement("p"); p.textContent = desc;
    wrap.append(ic, h, p);

    const safeUrl = u => { try { const parsed = new URL(u, location.href); return /^https?:$/.test(parsed.protocol) ? parsed.href : ""; } catch { return ""; } };
    const safeQr = safeUrl(qrUrl), safeCheckout = safeUrl(checkoutUrl);
    if (safeQr) {
      const img = document.createElement("img"); img.className = "gift-qr"; img.src = safeQr; img.alt = "Kode QR pembayaran QRIS";
      wrap.append(img);
    }
    if (vaNumber) {
      const va = document.createElement("div"); va.className = "gift-va";
      const lbl = document.createElement("span"); lbl.textContent = methodLabel;
      const num = document.createElement("strong"); num.textContent = vaNumber;
      const cp = document.createElement("button"); cp.type = "button"; cp.className = "gift-copy";
      cp.innerHTML = '<svg aria-hidden="true"><use href="#i-copy"/></svg>Salin Nomor';
      cp.onclick = () => copyText(vaNumber, cp);
      va.append(lbl, num, cp); wrap.append(va);
    }

    const box = document.createElement("div"); box.className = "gift-res-box";
    box.append(
      mkRow("No. Referensi", order.orderId),
      mkRow("Stiker", `${order.itemName} × ${order.qty}`),
      mkRow("Pengirim", order.senderName),
      mkRow("Metode", methodLabel),
      mkRow("Total", rp(order.amount))
    );
    if (order.message) box.append(mkRow("Pesan", order.message));
    wrap.append(box);

    if (wait && Array.isArray(G.accounts) && G.accounts.length) {
      const ul = document.createElement("ul"); ul.className = "gift-accounts";
      G.accounts.forEach(acc => ul.append(renderAccountItem(acc)));
      wrap.append(ul);
    }

    const acts = document.createElement("div"); acts.className = "gift-res-acts";
    if (safeCheckout) {
      const pay = document.createElement("a"); pay.className = "btn dark"; pay.href = safeCheckout; pay.target = "_blank"; pay.rel = "noopener";
      pay.textContent = "Buka Halaman Pembayaran";
      acts.append(pay);
    } else if (wait) {
      const waText = `Halo ${D.bride} & ${D.groom}, saya ingin mengirim stiker ucapan *${order.itemName}* × ${order.qty} (${rp(order.amount)}) melalui ${methodLabel}.\nNama: ${order.senderName}\nRef: ${order.orderId}` + (order.message ? `\nPesan: ${order.message}` : "");
      const wa = document.createElement("a"); wa.className = "btn dark";
      wa.href = `https://wa.me/${D.whatsappNumber}?text=${encodeURIComponent(waText)}`; wa.target = "_blank"; wa.rel = "noopener";
      wa.textContent = "Konfirmasi lewat WhatsApp";
      acts.append(wa);
    }
    const done = document.createElement("button"); done.type = "button"; done.className = "btn ghost"; done.textContent = "Selesai";
    done.onclick = closeModal;
    acts.append(done);
    wrap.append(acts);
    setStep(4);
  };

  const submitGift = async () => {
    const anon = $("giftAnon").checked;
    const senderName = anon ? "Hamba Tuhan (Anonim)" : $("giftName").value.trim();
    const method = (document.querySelector('[name="giftMethod"]:checked') || {}).value || "QRIS";
    const methodLabel = METHOD_LABEL[method] || method;
    const order = {
      orderId: `FJ-${Date.now().toString(36).toUpperCase()}`,
      itemId: selected.id,
      itemName: selected.name,
      unitPrice: selected.price,
      qty,
      amount: totalOf(),
      method,
      senderName,
      anonymous: anon,
      phone: $("giftPhone").value.trim(),
      message: $("giftMsg").value.trim(),
      couple: `${D.bride} & ${D.groom}`
    };

    $("giftErr3").textContent = "";
    if (!G.paymentEndpoint) {
      showResult({
        wait: true,
        icon: selected.icon,
        title: "Siap Dihubungkan ke Gateway",
        desc: "Alur pengiriman stiker ucapan sudah berjalan. Setelah backend Payment Gateway CV Anda aktif, isi weddingData.gift.paymentEndpoint di script.js untuk menerima pembayaran otomatis.",
        order,
        methodLabel
      });
      return;
    }

    $("giftNext").disabled = true; $("giftNext").textContent = "Memproses…";
    try {
      const res = await fetch(G.paymentEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.message || "Gagal membuat transaksi.");
      const checkoutUrl = data.checkoutUrl || data.invoiceUrl || "";
      if (checkoutUrl && /^https?:\/\//i.test(checkoutUrl)) {
        showResult({
          wait: false,
          title: "Transaksi Dibuat",
          desc: "Silakan lanjutkan pembayaran pada halaman resmi payment gateway.",
          order,
          methodLabel,
          checkoutUrl
        });
        open(checkoutUrl, "_blank", "noopener");
      } else {
        showResult({
          wait: false,
          title: "Menunggu Pembayaran",
          desc: `Selesaikan pembayaran melalui ${methodLabel} sesuai instruksi di bawah ini.`,
          order,
          methodLabel,
          vaNumber: data.vaNumber || "",
          qrUrl: data.qrUrl || ""
        });
      }
    } catch (err) {
      $("giftErr3").textContent = err.message || "Belum dapat terhubung ke server pembayaran. Coba lagi.";
      $("giftNext").disabled = false; $("giftNext").textContent = "Bayar Sekarang";
    }
  };

  $("giftNext").onclick = () => {
    if (step === 1) {
      $("giftErr1").textContent = "";
      setStep(2);
    } else if (step === 2) {
      const anon = $("giftAnon").checked;
      if (!anon && !$("giftName").value.trim()) {
        $("giftErr2").textContent = "Mohon isi nama pengirim atau centang Anonim.";
        $("giftName").focus();
        return;
      }
      $("giftErr2").textContent = "";
      $("giftSumFrom").textContent = anon ? "Anonim" : $("giftName").value.trim();
      setStep(3);
    } else if (step === 3) {
      submitGift();
    }
  };
}
})();
