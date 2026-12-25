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
