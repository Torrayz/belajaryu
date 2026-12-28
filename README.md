# RuangUI

Belajar UI/UX dan CSS dalam bahasa Indonesia. Pilih materi, coba perubahan di Playground, lalu uji pemahamanmu lewat soal kasus, potongan kode, dan perhitungan.

## Akses fitur akun

Repositori ini berisi versi belajar mandiri. Untuk meminta akses ke integrasi akun, sinkronisasi progres, peringkat, atau dashboard admin, [hubungi Torrayz](https://github.com/Torrayz) atau [buka permintaan akses](https://github.com/Torrayz/belajaryu/issues/new?title=Permintaan%20akses%20fitur%20akun%20RuangUI). GitHub Issues bisa dibaca publik. Jangan tulis email pribadi, kata sandi, kunci, atau data peserta di sana.

## Mulai belajar

Buka RuangUI di browser modern. Pilih modul atau mulai dari Eksplorasi.

| Bagian | Yang bisa kamu lakukan |
| --- | --- |
| Belajar | Pilih 15 modul dengan 45 materi dan 45 kuis, simpan catatan, dan pelajari 19 papan ilustrasi. Materi lanjutan mencakup CSS modern, UX inklusif, dan performa web. |
| Eksplorasi | Bandingkan desain dalam 10 kasus UX, ulangi pilihan yang keliru, buat kartu di Studio gaya, atau latih ingatan dengan 110 kartu istilah. |
| Lab interaktif | Susun bentuk di enam level Flexbox, perbaiki lima masalah formulir, dan geser nilai LCP, INP, dan CLS untuk menginterpretasikan data contoh. |
| Playground | Kerjakan 22 tantangan menggunakan kode atau kontrol visual. Cek hasil per syarat, lihat contoh, lalu unduh HTML. Gunakan Eksperimen bebas untuk menyunting isi dan gaya sekaligus. |
| Ujian | Pilih dari bank 60 soal dalam lima topik atau coba tantangan harian. Periksa penjelasan tiap jawaban dan ulangi soal yang belum dikuasai. |
| Pustaka | Cari 110 istilah dan 92 sumber. Gunakan Ctrl+K atau Cmd+K untuk pencarian global. |

Untuk belajar Flexbox, buka **Eksplorasi → Lab interaktif → Susun Flexbox**. Cocokkan tiga bentuk dengan target. Coba ganti `flex-direction` dari `row` ke `column` dan amati apa yang berubah saat `justify-content` tetap sama. Setelah berhasil, salin CSS dan coba pada komponenmu di Playground.

### Ujian mandiri

- Pilih 5, 10, atau 20 soal campuran dengan porsi sama dari setiap topik. Untuk mendalami satu topik, pilih 5, 10, atau 12 soal. Tantangan harian menyediakan satu soal per topik dan berganti sesuai tanggal setempat.
- Batas waktu opsional memberi satu menit per soal untuk seluruh sesi. Waktu terus berjalan saat halaman ditutup. Jika tenggat sudah lewat, hasil dihitung saat kamu kembali ke menu Ujian.
- Tandai soal yang masih diragukan, lalu buka peta soal untuk berpindah nomor. Untuk jawaban angka, desimal bisa ditulis memakai koma atau titik.
- Setiap soal bernilai satu poin. Pilihan jamak harus tepat dan lengkap. Nilai akhir dihitung dari persentase jawaban benar dan dibulatkan ke bilangan bulat terdekat.
- Unduh hasil sebagai teks atau pilih **Ulangi** untuk berlatih lagi pada soal yang salah atau kosong. Buka tautan materi di tiap pembahasan untuk mempelajari alasannya.

### Menyimpan progres

Progres, catatan, draf, sesi aktif, dan 30 hasil ujian terbaru tersimpan di `localStorage` browser pada kunci `ruangui-data`. Tema tersimpan terpisah di `ruangui-mode`. Aplikasi bekerja tanpa akun atau database server. Setiap browser, alamat situs, dan perangkat memiliki penyimpanan sendiri. Menghapus data browser bisa menghilangkan progres.

Gunakan menu profil dan **Unduh progres** untuk membuat salinan JSON, kemudian **Pulihkan progres** di perangkat lain untuk membacanya kembali. Pemulihan menggantikan data lama setelah konfirmasi. Hindari membagikan berkas berisi catatan pribadi. Browser dapat membatasi penyimpanan saat membuka berkas lokal.

Ujian ditujukan untuk latihan mandiri. Kunci jawaban dan pemeriksa ada di JavaScript. Penilaian resmi membutuhkan pemeriksaan jawaban dan penyimpanan hasil di server.

## Pengembangan

Untuk hosting statis, jalankan `npm run build` dan terbitkan hanya isi `dist/`. Rute memakai fragmen URL seperti `#ujian`, `#eksplorasi/lab/flex` dan `#playground/responsif`.

| Berkas | Peran |
| --- | --- |
| `materi.js`, `pendalaman.js`, `pustaka.js` | Modul, kuis, glosarium, dan rujukan |
| `latihan.js`, `lanjutan.js` | Editor, kontrol visual, dan pemeriksa latihan |
| `eksplorasi.js`, `lab.js` | Kasus desain, kartu hafalan, Studio gaya, dan Lab interaktif |
| `soal.js`, `ujian.js` | Bank soal, pengacakan, penilaian, dan riwayat ujian |
| `progres.js` | Validasi data, unduhan, dan pemulihan progres |
| `app.js`, `icons.js` | Navigasi, pencarian, dan tampilan materi |
| `style.css`, `interaksi.css`, `ujian.css` | Tema, tata letak responsif, dan interaksi |

Pertahankan urutan ID materi, soal, dan opsi lama agar hasil serta cadangan lama tetap sesuai. Tambahkan modul berisi tiga pelajaran di akhir dan cek keterkaitan soal, sumber, serta latihan. Pemeriksa latihan menilai kriteria tertulis. Uji kualitas desain secara menyeluruh bersama pengguna.

### Pengujian

Gunakan Node.js 20 atau lebih baru untuk tes.

```sh
npm ci
npm test
npm run build
```

Tes memakai jsdom dan PostCSS untuk memeriksa navigasi, solusi CSS, kontrol visual, eksplorasi, semua soal ujian, hitung mundur, pemulihan sesi, ekspor, dan penyimpanan. Simulator Core Web Vitals menggunakan data contoh. Pengukuran performa situs sesungguhnya memerlukan alat seperti PageSpeed Insights.

Saat menguji di browser, buka halaman utama pada lebar 320px, 768px, dan 1280px. Uji navigasi dengan Tab dan tema gelap. Pada latihan Grid responsif, periksa satu kolom pada 320px serta dua kolom pada 480px dan 640px. Periksa hasil HTML dari Playground, coba ujian dengan batas waktu, muat ulang halaman, lalu pulihkan progres dari berkas cadangan.

## Sumber

Materi awal dan papan ilustrasi diadaptasi dari *Panduan Visual UI & Frontend untuk Torrayz*. Referensi pendalaman termasuk MDN, web.dev, W3C WAI, GOV.UK, dan USWDS tersedia di **Pustaka → Referensi**. Lisensi Plus Jakarta Sans ada di [assets/jakarta-license.txt](assets/jakarta-license.txt).
