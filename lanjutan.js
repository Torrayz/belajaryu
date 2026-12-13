// Proyek lanjutan tetap memakai pemeriksa dan editor yang sama.
const flow = ['nowrap', 'wrap', 'wrap-reverse'],
  weights = ['400', '500', '600', '700', '800'];
lab(
  'fluid',
  'Judul adaptif',
  'Gunakan clamp(1.5rem, 1rem + 2.5vw, 2.5rem) dan ketebalan 800. Ukuran judul harus 24px, 32px, dan 40px di lebar uji.',
  `<article class="catatan">
  <small>JURNAL VISUAL</small>
  <h2>Desain untuk ruang kecil</h2>
  <p>Bagaimana bila layar berubah?</p>
</article>`,
  `.catatan h2 {
  font-size: 20px;
  font-weight: 500;
  line-height: 1.15;
  margin: 8px 0;
}
.catatan {
  max-width: 420px;
  background: #ffdd74;
  border-radius: 20px;
  padding: 28px;
}
.catatan p { margin: 0; }`,
  [
    [
      '.catatan h2',
      'font-size',
      'Skala',
      ['20px', 'clamp(1rem, 5vw, 2rem)', 'clamp(1.5rem, 1rem + 2.5vw, 2.5rem)'],
      'clamp(1.5rem, 1rem + 2.5vw, 2.5rem)',
    ],
    ['.catatan h2', 'font-weight', 'Ketebalan', weights, '800'],
  ],
  'Uji ukuran di 320px, 640px, dan 960px. Untuk nilai tengah, jumlahkan 1rem dan 2.5vw.',
);
lab(
  'rasio',
  'Sampul kelas',
  'Buat rasio gambar 16 / 9 dengan radius 16px.',
  `<article>
  <div class="sampul"></div>
  <h2>Seni geometri</h2>
  <p>Kelas ilustrasi digital</p>
</article>`,
  `.sampul {
  aspect-ratio: 1 / 1;
  border-radius: 0px;
  background:
    radial-gradient(circle at 75% 27%, #ffe280 0 13%, transparent 13.5%),
    linear-gradient(35deg, #6842d2 45%, transparent 45.5%),
    linear-gradient(-40deg, #ff7889 45%, #e1dbff 45.5%);
}
article { width: min(100%, 290px); }
h2 { margin: 15px 0 6px; }
p { margin: 0; }`,
  [
    ['.sampul', 'aspect-ratio', 'Rasio', ['1 / 1', '4 / 3', '16 / 9', '3 / 4'], '16 / 9'],
    ['.sampul', 'border-radius', 'Sudut sampul', 'px', '16px'],
  ],
  'Tulis lebar dan tinggi sebagai rasio tanpa satuan. Biarkan tinggi otomatis agar browser dapat menghitungnya.',
);
lab(
  'panjang',
  'Nama berkas panjang',
  'Atur min-width nama menjadi 0px, izinkan pemenggalan anywhere, dan cegah tombol menyusut.',
  `<div class="file">
  <span class="nama">PanduanTampilanPendaftaranKelasDesainResponsif_VersiAkhir.pdf</span>
  <button>Unduh</button>
</div>`,
  `.nama {
  min-width: auto;
  overflow-wrap: normal;
}
button {
  flex-shrink: 1;
  padding: 10px 16px;
  color: white;
  background: #6434df;
  border-radius: 8px;
}
.file {
  width: min(100%, 330px);
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
  background: #fff;
  border-radius: 18px;
}`,
  [
    ['.nama', 'min-width', 'Batas lebar', ['auto', '0px', '180px'], '0px'],
    ['.nama', 'overflow-wrap', 'Pemenggalan', ['normal', 'anywhere'], 'anywhere'],
    ['button', 'flex-shrink', 'Penyusutan tombol', ['1', '0'], '0'],
  ],
  'Perubahan butuh tiga bagian. Sesuaikan batas ukuran otomatis, cara memenggal isi, dan faktor penyusutan tombol.',
);
lab(
  'pilihan',
  'Pilihan jadwal',
  'Beri label tinggi minimum 48px, atur isi ke tengah secara vertikal dan beri jarak pilihan 12px.',
  `<fieldset>
  <legend>Pilih jadwal Sabtu</legend>
  <label><input type="radio" name="jam"> Pagi · 09.00</label>
  <label><input type="radio" name="jam"> Malam · 19.00</label>
</fieldset>`,
  `label {
  display: flex;
  min-height: 20px;
  align-items: flex-start;
  gap: 8px;
  background: white;
  padding: 0 14px;
  border-radius: 12px;
}
fieldset {
  display: grid;
  gap: 2px;
  width: min(100%, 300px);
  border: 0;
}
legend { font-weight: 700; margin-bottom: 12px; }
label:has(:checked) { outline: 2px solid #673ce9; }
input { accent-color: #673ce9; }`,
  [
    ['label', 'min-height', 'Tinggi minimum', 'px', '48px'],
    ['label', 'align-items', 'Perataan', ['flex-start', 'center', 'flex-end'], 'center'],
    ['fieldset', 'gap', 'Jarak opsi', 'px', '12px'],
  ],
  'Coba klik teks waktu, lalu pindahkan pilihan memakai tombol panah. Seluruh label adalah area klik.',
);
lab(
  'ringkasan',
  'Ringkasan kesalahan',
  'Tambahkan garis tepi 3px, ruang dalam 20px, dan garis bawah pada teks kesalahan.',
  `<section>
  <h2>Periksa dua isian</h2>
  <a href="#email">Lengkapi email</a>
  <a href="#nama">Isi nama lengkap</a>
</section>
<label>Email <input id="email"></label>
<label>Nama <input id="nama"></label>`,
  `section {
  border-width: 1px;
  padding: 6px;
  border-color: #a82040;
  border-style: solid;
  background: #fff;
  margin-bottom: 16px;
}
a {
  text-decoration-line: none;
  color: #a82040;
  display: block;
}
section, label { width: min(100%, 300px); }
label { margin-top: 10px; }
input { width: 100%; padding: 8px; }
h2 { margin: 0 0 8px; font-size: 18px; }`,
  [
    ['section', 'border-width', 'Tebal garis', 'px', '3px'],
    ['section', 'padding', 'Ruang dalam', 'px', '20px'],
    ['a', 'text-decoration-line', 'Garis teks', ['none', 'underline', 'overline'], 'underline'],
  ],
  'Beri garis tepi pada keseluruhan ringkasan, lalu uji tautan di dalamnya.',
);
lab(
  'metrik',
  'Kartu metrik',
  'Tampilkan persentase dengan ukuran 40px dan ketebalan 800. Beri jarak 8px antarbagian.',
  `<article>
  <span>Sukses tanpa bantuan</span>
  <strong>80%</strong>
  <small>12 dari 15 percobaan</small>
</article>`,
  `strong {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.2;
}
article {
  display: grid;
  gap: 0px;
  width: min(100%, 270px);
  padding: 24px;
  background: #bdf6df;
  color: #153e34;
  border-radius: 16px;
}
small { font-size: 14px; }`,
  [
    ['strong', 'font-size', 'Ukuran angka', 'px', '40px'],
    ['strong', 'font-weight', 'Ketebalan', weights, '800'],
    ['article', 'gap', 'Jarak elemen', 'px', '8px'],
  ],
  'Bedakan persentase dari informasi pendukung. Jaga label dan penyebut tetap terbaca.',
);
lab(
  'toolbar',
  'Toolbar katalog',
  'Izinkan toolbar membungkus baris, beri gap 12px, dan tetapkan tinggi minimal tombol 44px.',
  `<div class="cari">
  <input type="search" placeholder="Cari kelas" aria-label="Cari kelas">
  <button>Filter kelas</button>
</div>`,
  `.cari {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
  width: 100%;
}
button {
  min-height: 24px;
  padding: 0 16px;
  background: #6037df;
  color: white;
  border-radius: 10px;
  white-space: nowrap;
}
input {
  flex: 1 1 220px;
  min-width: 180px;
  border: 1px solid #6a678d;
  border-radius: 10px;
  padding: 12px;
  font: inherit;
}`,
  [
    ['.cari', 'flex-wrap', 'Bungkus baris', flow, 'wrap'],
    ['.cari', 'gap', 'Jarak item', 'px', '12px'],
    ['button', 'min-height', 'Tinggi minimum', 'px', '44px'],
  ],
  'Pilih wrap lalu bandingkan toolbar pada lebar 320px dan 640px.',
);
lab(
  'tabel',
  'Tabel perbandingan',
  'Ratakan harga ke kanan. Pakai angka tabular-nums dan padding 12px pada sel harga.',
  `<table>
  <caption>Biaya kelas</caption>
  <thead><tr><th scope="col">Kelas</th><th scope="col">Harga</th></tr></thead>
  <tbody>
    <tr><th scope="row">Ilustrasi</th><td>Rp90.000</td></tr>
    <tr><th scope="row">UX</th><td>Rp150.000</td></tr>
    <tr><th scope="row">CSS</th><td>Rp220.000</td></tr>
  </tbody>
</table>`,
  `td {
  text-align: left;
  font-variant-numeric: normal;
  padding: 6px;
}
table {
  width: min(100%, 384px);
  border-collapse: collapse;
  background: white;
}
th, td { border-bottom: 1px solid #ddd; }
th { text-align: left; padding: 12px; }
thead { background: #ded6ff; }
thead th:last-child { text-align: right; }
caption { margin-bottom: 12px; font-weight: 700; }`,
  [
    ['td', 'text-align', 'Perataan', ['left', 'center', 'right'], 'right'],
    [
      'td',
      'font-variant-numeric',
      'Gaya angka',
      ['normal', 'tabular-nums', 'proportional-nums'],
      'tabular-nums',
    ],
    ['td', 'padding', 'Ruang dalam', 'px', '12px'],
  ],
  'Semua harga berada pada td. Gunakan angka dengan lebar seragam agar nilai lebih mudah dibandingkan.',
);
lab(
  'checkout',
  'Ringkasan pesanan',
  'Berikan jarak 16px antarelemen. Jadikan latar tombol #5030c8 dengan teks putih dan tinggi minimal 48px.',
  `<section>
  <h2>Periksa pesanan</h2>
  <div>Desain CSS · 1 kursi<br>Sabtu, pukul 19.00 WIB</div>
  <details><summary>Rincian harga</summary>Kelas Rp240.000<br>Biaya layanan Rp10.000</details>
  <button>Bayar Rp250.000</button>
</section>`,
  `section {
  display: grid;
  gap: 4px;
  width: min(100%, 320px);
  padding: 24px;
  background: #fff;
  border-radius: 20px;
}
button {
  background-color: #dedbe9;
  color: #27223b;
  min-height: 32px;
  border-radius: 10px;
}
h2 { margin: 0; }
summary { cursor: pointer; color: #5030c8; }`,
  [
    ['section', 'gap', 'Jarak isi', 'px', '16px'],
    ['button', 'background-color', 'Latar tombol', 'color', '#5030c8'],
    ['button', 'color', 'Teks tombol', 'color', '#ffffff'],
    ['button', 'min-height', 'Tinggi minimum', 'px', '48px'],
  ],
  'Gunakan kontras untuk memperjelas aksi utama. Ini tampilan simulasi tanpa transaksi.',
);
labs.push(
  labs.splice(
    labs.findIndex((l) => l.id === 'bebas'),
    1,
  )[0],
);
