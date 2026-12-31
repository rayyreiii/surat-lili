# Little things for you ♡

Buka **`index.html`** untuk membaca seluruh surat, atau **`parcels.html`** untuk langsung ke 18 hadiah. Semuanya bisa dibuka tanpa undangan, kunci, atau instalasi. Untuk melihatnya secara offline, pilih **Code → Download ZIP**, ekstrak seluruh folder, lalu buka `index.html` di browser.

**Isi repositori ini publik.** Siapa pun bisa mengunduh surat, foto, video, dan audio. Jangan simpan rahasia di sini. Draf yang dulu tersimpan di browser tidak ikut tersalin ke Git.

## Perbarui fork

1. Simpan perubahanmu dalam commit. Buka fork milikmu di GitHub dan pilih cabang **main**.
2. Klik **Sync fork → Update branch**. Jika ada konflik, gabungkan perubahan di komputer agar hasil editmu tetap tersimpan.
3. Untuk menerbitkan situs di akunmu, buka **Settings → Pages → Deploy from a branch**, pilih **main** dan **/ (root)**, lalu **Save**. Setelah deploy selesai, buka alamat yang ditampilkan di Pages. Gunakan alamat biasa tanpa kode undangan. Tambahkan `#gifts` untuk langsung membuka ruang hadiah atau `#cats` untuk langsung ke adegan kucing di atap.

Jika memakai Git lokal dan salinanmu punya riwayat Git yang sama, jalankan dari folder fork. Tambahkan remote `upstream` sekali saja.

```sh
git remote add upstream https://github.com/Klosop/surat-lili.git
git fetch upstream
git switch main
git merge upstream/main
git push origin main
```

Jika salinanmu berasal dari unggahan ZIP tanpa riwayat Git yang sama, buat [fork dari repositori asli](https://github.com/Klosop/surat-lili/fork) dan pindahkan perubahanmu ke sana. Simpan salinan lama sampai semua perubahan sudah diperiksa.

## Edit bersama asisten kode

Mulai dari [custom.js](custom.js) dan letakkan media baru di folder `custom/`. File ini dijalankan setelah data awal dibaca. Hapus `//` pada contoh yang ingin dipakai dan sesuaikan nilainya. Gunakan jalur relatif seperti `custom/foto.png`. Nama file dan huruf besar kecil harus sama. Dengan begitu, perubahanmu terpisah dari pembaruan kode utama.

| Bagian | File |
| --- | --- |
| Nama, surat, playlist, dua foto Tahun Baru, kenangan, potret, pesan hadiah | [content.js](content.js) |
| Gambar hadiah berdasarkan ID | [gift-art.js](gift-art.js) |
| Urutan halaman, navigasi, foto dan video | [app.js](app.js) |
| Surat Tahun Baru yang menulis sendiri | [ink.js](ink.js) dan [ink.css](ink.css) |
| Dua kucing di atap, lampion dan rasi bintang | [rooftop.js](rooftop.js) dan [rooftop.css](rooftop.css) |
| Ruang hadiah, interaksi, progres, pesan terakhir | [gifts.js](gifts.js) dan [gifts.css](gifts.css) |
| Lili, langit dan cincin | [florist.js](florist.js), [universe.js](universe.js), [ring.js](ring.js) |

Nama di ucapan Tahun Baru dan di dalam hati mengikuti `window.letter.recipient`. Edit petunjuk interaksi lewat `window.letter.rooftop`.

`{name}` dan `{from}` memakai nilai `recipient` dan `sender`. Jaga ID hadiah agar cocok dengan logika interaksinya. Tas kecil berisi dua pakaian. Tas besar berisi kotak dengan 16 hadiah. Ketuk setiap hadiah untuk melihat detailnya.

## Pengujian opsional

Buka kedua halaman di browser. Periksa juga foto, putar lagu dan video, lalu buka hadiah satu per satu. Untuk menguji semua hadiah dan pesan terakhir secara otomatis, gunakan Node.js dan Playwright dari folder ini.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node verify-gifts.cjs
node verify-rooftop.cjs
node verify-letter.cjs
```

Untuk WebKit, pasang dengan `npx playwright install webkit` dan atur variabel lingkungan `BROWSER` ke `webkit` sebelum menjalankan tes. Tangkapan layar pengujian disimpan di `.private/unboxing/` dan diabaikan Git.
