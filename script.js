// =============================================
// DATA UNDANGAN: CUKUP EDIT BAGIAN INI
// =============================================
const weddingData = {
  bride: "Feby",
  brideFull: "Feby Rumailay",
  brideBorn: "Rumailay, 17 Februari 1997",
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
  music: "music/lagu.mp3"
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
    try { sky = (await import("./langit.min.js?v=1")).createSky($("sky"), calm); sky.setCount(wishes.length); } catch { $("sky").remove(); }
  }, { rootMargin: "900px" });
  near.observe($("wishes"));
}

async function sendWish() {
  const btn = $("rsvpSend"), note = $("formNote");
  btn.disabled = true; btn.textContent = "Mengirim…";
  try {
    // Tanpa header JSON, supaya browser tidak mengirim preflight yang ditolak Apps Script
    await callWishes({ method: "POST", body: JSON.stringify({ nama: $("rsvpName").value.trim(), hadir: document.querySelector("[name=status]:checked").value, ucapan: $("rsvpMessage").value.trim(), situs: $("rsvpSite").value }) });
    const wished = $("rsvpMessage").value.trim();
    $("rsvpMessage").value = "";
    note.textContent = "Terima kasih, konfirmasi Anda sudah kami terima.";
    if (wished) {
      if ($("wishList").firstChild) $("wishList").firstChild.classList.add("new");
      $("wishes").scrollIntoView({ behavior: calm ? "instant" : "smooth" });
      if (sky && !calm) setTimeout(() => sky.launch(), 700);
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
})();
