# RuangUI

Belajar UI/UX dan CSS dalam bahasa Indonesia. Mulai dengan membandingkan dua desain, baca alasan di balik pilihan yang tepat, lalu ubah kodenya di Playground.

[Unduh RuangUI untuk belajar offline](https://github.com/Torrayz/belajaryu/raw/refs/heads/main/ruangui-offline.zip)

## Cara memakai

Ekstrak ZIP, lalu buka `RuangUI/index.html` di browser modern. Jika sudah mengkloning repositori ini, buka `index.html` di direktori utama. Semua aset inti ada di repositori. Hanya tautan dokumentasi luar yang memerlukan internet.

| Bagian | Yang bisa kamu lakukan |
| --- | --- |
| Belajar | Pilih dari 12 modul, baca 36 materi, kerjakan kuis, simpan catatan, dan pelajari 19 papan ilustrasi. |
| Eksplorasi | Bandingkan desain dalam 10 kasus UX, ulangi pilihan yang keliru, buat kartu di Studio gaya, atau latih ingatan dengan 100 kartu istilah. |
| Playground | Kerjakan 22 tantangan menggunakan kode atau kontrol visual. Cek hasil per syarat, lihat contoh, lalu unduh HTML. Gunakan Eksperimen bebas untuk menyunting isi dan gaya sekaligus. |
| Glosarium dan referensi | Cari 100 istilah dan 66 sumber tambahan. Tekan Ctrl+K atau Cmd+K untuk pencarian global. |

Coba alur pertama ini. Pilih **Eksplorasi**, buka **Studio gaya**, pilih preset Editorial, dan ubah ukuran judul. Lihat rasio kontras lalu pilih **Edit di Playground**. Di tab CSS, ubah padding untuk melihat pengaruhnya pada lebar teks.

### Menyimpan progres

Jawaban, penanda, catatan, dan draf tersimpan di penyimpanan lokal browser. Browser dapat membatasi penyimpanan saat membuka berkas lokal. Gunakan menu profil dan **Unduh progres** untuk menyimpan salinan JSON. Pilih **Pulihkan progres** di perangkat lain untuk membacanya kembali. Pemulihan menggantikan progres lama setelah konfirmasi. Hindari membagikan berkas ini jika berisi catatan pribadi.

## Pengembangan

RuangUI merupakan website statis. Tidak ada proses build untuk menjalankan aplikasi. Untuk hosting statis, sajikan `index.html`, file JavaScript dan CSS di direktori utama, direktori `assets/`, serta `ruangui-offline.zip`. Rute memakai fragmen URL seperti `#eksplorasi/studio` dan `#playground/responsif`.

| Berkas | Peran |
| --- | --- |
| `materi.js`, `pustaka.js` | Modul, kuis, glosarium, dan rujukan |
| `latihan.js`, `lanjutan.js` | Editor, kontrol visual, dan pemeriksa latihan |
| `eksplorasi.js` | Kasus pilihan desain, kartu hafalan, Studio gaya |
| `progres.js` | Validasi data, unduhan, dan pemulihan progres |
| `app.js`, `icons.js` | Navigasi, pencarian, dan tampilan materi |
| `style.css`, `interaksi.css` | Tema, tata letak responsif, dan interaksi |

Pertahankan urutan ID materi lama saat memperluas kurikulum. Tambahkan satu modul dengan tiga pelajaran di akhir dan cek keterkaitan soal, sumber, serta latihan. Pemeriksa latihan memeriksa kriteria yang tertulis, sehingga penilaian keseluruhan desain tetap perlu dilakukan bersama pengguna.

### Pengujian dan paket offline

Gunakan Node.js 20 atau lebih baru untuk tes. Python 3 diperlukan untuk menyusun ulang ZIP.

```sh
npm ci
npm test
npm run offline
```

Tes menggunakan jsdom dan PostCSS untuk memeriksa navigasi, soal, solusi CSS, kontrol visual, sesi eksplorasi, ekspor, dan penyimpanan. Untuk kasus yang membutuhkan mesin layout, tes memeriksa aturan media, perhitungan ukuran huruf, dan pemakaian token. Pemeriksaan visual tetap perlu dilakukan di browser.

Saat menguji di browser, buka halaman utama pada 320px, 768px, dan 1280px. Uji navigasi dengan Tab dan tema gelap. Pada latihan Grid responsif, periksa satu kolom pada 320px serta dua kolom pada 480px dan 640px. Cek hasil HTML dari Playground setelah dibuka kembali, lalu ulangi pemulihan progres dengan berkas cadangan.

## Sumber

Materi awal dan papan ilustrasi diadaptasi dari *Panduan Visual UI & Frontend untuk Torrayz*. Sumber pendalaman seperti MDN, web.dev, W3C WAI, dan GOV.UK tersedia di halaman Referensi. Lisensi Plus Jakarta Sans ada di [assets/jakarta-license.txt](assets/jakarta-license.txt).
