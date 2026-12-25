# Undangan Digital Feby & Jerry

Website undangan satu halaman bertema plum, blush, emas, dan olive.

## Mengubah isi
Semua data ada di bagian `weddingData` paling atas pada `script.js`: nama, orang tua, tanggal, lokasi, dress code, foto, nomor WhatsApp, dan musik. Jika nama atau tanggal berubah, sesuaikan juga judul dan pratinjau link di bagian `<head>` pada `index.html` serta gambar `images/og.jpg`.

- **Foto mempelai:** simpan di folder `images`, lalu isi `bridePhoto` dan `groomPhoto` (foto tegak 3:4). Jika kosong, tampil huruf inisial.
- **Galeri:** isi `gallery`, contoh `["images/1.jpg", "images/2.jpg"]`. Jika kosong, bagian galeri disembunyikan.
- **RSVP:** isi `whatsappNumber`, contoh `62812xxxxxxxx`. Jika kosong, tamu memilih sendiri kontak tujuan di WhatsApp.
- **Musik:** ganti `music/lagu.mp3`. Gunakan lagu yang Anda punya izin pakainya.

## Nama tamu
Tambahkan `?to=` di akhir link, contoh: `https://feby-jerry-wedding.github.io/?to=Bapak%20Andi%20%26%20Keluarga`

## Pratinjau link di WhatsApp
Alamat gambar pratinjau ada di `og:image` pada `index.html`. Ubah jika alamat web berganti.
