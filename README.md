# Undangan Digital Feby & Jerry

Website undangan satu halaman bertema plum, blush, emas, dan olive.

## Mengubah isi
Semua data ada di bagian `weddingData` paling atas pada `script.js`: nama, orang tua, tanggal, lokasi, dress code, foto, nomor WhatsApp, dan musik. Jika nama atau tanggal berubah, sesuaikan juga judul dan pratinjau link di bagian `<head>` pada `index.html` serta gambar `images/og.jpg`.

- **Foto mempelai:** simpan di folder `images`, lalu isi `bridePhoto` dan `groomPhoto` (foto tegak 3:4). Jika kosong, tampil huruf inisial.
- **Galeri:** isi `gallery`, contoh `["images/1.jpg", "images/2.jpg"]`. Jika kosong, bagian galeri disembunyikan.
- **RSVP lewat WhatsApp (jika ucapan belum aktif):** isi `whatsappNumber`, contoh `62812xxxxxxxx`. Jika kosong, tamu memilih sendiri kontak tujuan di WhatsApp.
- **Musik:** ganti `music/lagu.mp3`. Gunakan lagu yang Anda punya izin pakainya.

## Mengaktifkan ucapan dan doa
1. Buat Google Sheet baru, lalu buka **Ekstensi > Apps Script**.
2. Hapus isi yang ada, tempel seluruh isi `ucapan-google-sheet.gs`, lalu simpan.
3. Klik **Deploy > New deployment**, pilih jenis **Web app**. Isi *Execute as*: **Me**, dan *Who has access*: **Anyone**.
4. Klik **Deploy**, beri izin, lalu salin alamat yang berakhiran `/exec` ke `wishesUrl` pada `script.js`.

Nama, kehadiran, dan ucapan masuk ke lembar "Ucapan". Untuk menyembunyikan ucapan, isi kolom **Sembunyikan** dengan `x`.

## Nama tamu
Buka `tamu.html` di web undangan, tempel daftar nama, lalu kirim lewat WhatsApp. Cara manual:

Tambahkan `?to=` di akhir link, contoh: `https://feby-jerry-wedding.github.io/?to=Bapak%20Andi%20%26%20Keluarga`

## Pratinjau link di WhatsApp
Alamat gambar pratinjau ada di `og:image` pada `index.html`. Ubah jika alamat web berganti.

## Langit lentera 3D
Kode sumbernya `langit.js`, sedangkan yang dipakai web adalah `langit.min.js` (sudah digabung dengan three.js). Setelah mengubah `langit.js`, pasang `three` dan `esbuild` lewat npm di folder lain, salin `langit.js` ke sana, lalu jalankan:

`npx esbuild langit.js --bundle --minify --format=esm --legal-comments=eof --outfile=langit.min.js`

Salin hasilnya kembali ke sini, lalu naikkan angka `?v=` pada `script.js` dan `index.html`.

## Stiker ucapan virtual (siap integrasi Payment Gateway CV)
Diletakkan di bawah bagian ucapan/kehadiran agar lebih halus dan terasa seperti memilih stiker/kado virtual. Atur di bagian `weddingData.gift` pada `script.js`:
- `enabled`: `true` untuk menampilkan bagian **Stiker ucapan**, `false` untuk menyembunyikan.
- `merchantName`: nama CV / penyelenggara pembayaran yang tampil di catatan checkout.
- `items`: daftar stiker beserta harga dan ikon (`rose`, `candle`, `star`, `bouquet`, `rings`, `cake`, `crown`, `castle`).
- `accounts`: daftar rekening manual opsional untuk tampilan *Atau kirim tanda kasih langsung*, contoh:
  `{ bank: "BCA", number: "1234567890", name: "Feby Rumailay" }`
- `paymentEndpoint`: URL backend Anda yang memanggil API payment gateway CV (Xendit, Midtrans, Duitku, Tripay, dll.).
  - **Request** (`POST application/json`): `{ orderId, itemId, itemName, unitPrice, qty, amount, method, senderName, anonymous, phone, message, couple }`
    (`method`: `QRIS`, `VA_BCA`, `VA_MANDIRI`, `VA_BNI`, `VA_BRI`, `EW_GOPAY`, `EW_OVO`, `EW_DANA`, `EW_SHOPEEPAY`)
  - **Response JSON**: `{ ok: true, checkoutUrl: "https://..." }` **atau** `{ ok: true, vaNumber: "...", qrUrl: "https://..." }`
  - Jangan pernah menaruh API key / secret key payment gateway langsung di `script.js` — proses pembuatan invoice harus selalu dilakukan di server/backend CV Anda.
