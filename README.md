# Little things for you ♡

[**Unduh pratinjau ruang hadiah (.zip)**](https://github.com/Klosop/surat-lili/raw/refs/heads/review/Surat-Lili.zip)

## Cara membuka

1. Unduh ZIP di atas, lalu ekstrak dan buka **Buka-Hadiah.html** di browser. Pakai laptop kalau ponsel hanya menampilkan isi file sebagai teks.
2. Tempel **tautan pribadi** yang kamu terima lewat chat, termasuk bagian setelah tanda `#`. Pilih **Buka 27 hadiah**. Tetap terhubung ke internet agar foto dan video bisa dimuat.
3. Pilih kotak di rak atau di atas meja. Buka juga kedua tas untuk menemukan sisanya. Geser hadiah untuk melihat detail, lalu pilih **Sudah kulihat ♡**. Kotak 01 dan 05 berisi produk dengan kemasan asli yang tetap tersegel.
4. Satu lampu menyala untuk setiap hadiah yang sudah dibuka. Ketuk rangkaian lampunya untuk melihat **Daftar hadiah**. Ketuk **Langsung buka** kalau ingin melewati animasi bungkusnya.
5. Pilih **Dari awal** untuk melihat seluruh surat. Pilih **Kembali** untuk mengeditnya.

## Menyimpan masukan

Draf di file ini terpisah dari draf di situs. Untuk melanjutkan draf sebelumnya, gunakan **File → Buka draf atau surat** dan pilih file draf yang sudah kamu unduh. Setelah mengedit, pilih **Kirim draf → Unduh file draf (.txt)**. Kirim file itu lewat chat pribadi.

Jaga kerahasiaan tautan undangan. Siapa pun yang memilikinya bisa membuka surat. Jangan menaruh tautan, hasil ekspor, atau foto di komentar GitHub.

---

## Kode sumber

Cabang `review` memakai [versi a669deb](https://github.com/Klosop/surat-lili/commit/a669deba9fecd863922f408053df8981fe7a6fce). Unduhan mengambil media terenkripsi langsung dari versi tersebut. Kamu bisa menggunakannya selama GitHub Pages sedang diperbarui.

- [Interaksi hadiah dan penghitung](src/site/gifts.js) · [Tampilan](src/site/gifts.css)
- [Lili](src/site/florist.js) · [Blus 3D](src/site/liora.js) · [Kotak cincin](src/site/ring.js)
- [Navigasi surat](src/site/app.js) · [Editor](src/editor-controls.js) · [Media](src/pages-media.js)

Folder `src/site` berisi kode untuk ditinjau. Teks personal, foto, video, dan kunci undangan tetap berada di luar kode publik. Dua baris pesan terakhir ditampilkan sebagai referensi data dalam salinan kode ini. Pratinjau memuat versi lengkap dari paket terenkripsi.

Untuk membuat ulang file pratinjau dari cabang ini, jalankan `node build-review.mjs` dengan Node.js 20 atau lebih baru. Jalankan `node verify-review.cjs` untuk menguji 27 hadiah dan pesan terakhir dengan Playwright dan Chromium. Variabel `INVITATION_FILE` dapat menunjuk ke file lokal berisi tautan undangan. Simpan file itu di luar repositori.
