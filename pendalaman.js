// Blok tambahan menggunakan ID lanjutan agar progres sebelumnya tetap berlaku.
modules.push(
  ['CSS Modern', 'CSS', 28, '#e3ddff', 'Gunakan selektor relasional, layer, dan konteks komponen.'],
  ['UX Inklusif', 'Aksesibilitas', 25, '#fee6bb', 'Uji alur keyboard, nama kontrol, dan instruksi.'],
  ['Performa Web', 'UI/UX', 30, '#cef4ec', 'Selidiki waktu muat, stabilitas, dan respons interaksi.'],
);
function deepLesson(
  title,
  refs,
  lab,
  intro,
  detail,
  practice,
  brief,
  example,
  question,
  answer,
  wrongA,
  wrongB,
  why,
) {
  const key = 'baru' + lessons.length;
  briefs[key] = brief;
  lesson(title, 0, key, lab, refs, intro, detail, practice, question, answer, wrongA, wrongB, why);
  lessons.at(-1).example = example;
}
deepLesson(
  'Menata induk dengan :has()',
  'x-has x-supports x-nesting',
  'pilihan',
  'Saat jadwal dipilih, tampilkan garis di sekeliling opsi agar hubungan antara waktu dan tombol radio terlihat. Selektor .opsi:has(> input:checked) cocok dengan .opsi jika anak langsungnya berupa input terpilih. Tanpa tanda >, input yang berada beberapa tingkat di bawah juga bisa cocok.',
  'Biarkan radio asli terlihat dan beri label. Tambahkan penekanan ekstra lewat @supports selector(:has(*)) bila diperlukan. Spesifisitas :has() mengikuti argumen paling spesifik di dalamnya, sehingga menyisipkan selektor ID dapat membuat aturan lain sulit menimpa. Di dalam aturan bersarang, &:hover merujuk elemen yang sama, sedangkan & :hover merujuk turunannya.',
  'Pilih jadwal lewat klik dan tombol panah. Di tab CSS, hapus sementara gaya label:has(:checked) dan cek apakah pilihan masih bisa dikenali dari kontrol asli.',
  'Tampilkan pilihan jadwal dengan radio bawaan. Tambahkan bingkai pada label yang dipilih dan penanda berbeda pada fokus keyboard.',
  `label { display: flex; gap: 8px; }
@supports selector(:has(*)) {
  label:has(> input:checked) {
    outline: 2px solid #6234de;
    background: #f2edff;
  }
}`,
  'Masukan radio sekarang dibungkus elemen span di dalam label. Selektor mana yang masih bisa menemukan label terpilih?',
  'label:has(input:checked)',
  'label > input:checked',
  'label:has(> input:checked)',
  'Spasi atau relasi keturunan memungkinkan penelusuran lintas tingkat. Tanda > membatasi kecocokan pada anak langsung.',
);
deepLesson(
  'Mengatur urutan dengan @layer',
  'x-layer x-property cascade',
  'token',
  'Bayangkan tombol merek kalah dari selektor panjang di pustaka komponen. Deklarasikan urutan @layer vendor, dasar, tema lebih dulu. Untuk aturan normal dalam origin penulis, layer yang disebut belakangan memiliki prioritas lebih tinggi. Browser baru membandingkan spesifisitas di dalam tingkat yang setara.',
  'Periksa aturan yang tidak masuk layer karena deklarasi normal tersebut menang terhadap deklarasi normal di layer bernama. Prioritas antar-layer berbalik saat !important digunakan. Untuk nilai yang perlu tipe tertentu, @property dapat menetapkan syntax, inherits, dan initial-value. Gunakan nilai awal mandiri seperti 8px untuk panjang. Token CSS biasa tetap berguna bila validasi tipe tidak diperlukan.',
  'Di latihan token, pindahkan aturan tombol ke layer dasar lalu tambahkan warna lain di layer tema. Bandingkan jika satu aturannya dipindah keluar dari semua layer.',
  'Pisahkan gaya dasar dan gaya tema. Ganti warna aksi lewat satu variabel. Uji tema kedua dan periksa kembali kontras teksnya.',
  `@layer dasar, tema;
@layer dasar {
  button { background: teal; }
}
@layer tema {
  button { background: var(--aksi); }
}
@property --aksi {
  syntax: "<color>";
  inherits: true;
  initial-value: #6234de;
}`,
  'Dalam origin penulis, aturan normal di luar layer dan aturan normal di layer tema bersaing. Mana yang menang?',
  'Aturan di luar layer',
  'Layer tema selalu menang',
  'Yang memiliki warna paling gelap',
  'Deklarasi normal di luar layer memiliki prioritas di atas layer bernama. Menambah spesifisitas di layer tema tidak menyelesaikan konflik ini.',
);
deepLesson(
  'Komponen yang mengikuti wadah',
  'x-container x-logical x-subgrid',
  'responsif',
  'Lebar layar dapat sama saat kartu dipasang di sidebar selebar 280px atau kolom utama selebar 680px. Pasang container-type: inline-size pada pembungkus. Gunakan @container untuk menata keturunan saat ukuran pembungkus melewati ambang. Satuan 1cqi mewakili satu persen dari ukuran inline wadah kueri yang sesuai.',
  'Gunakan padding-inline-start agar ruang mengikuti arah baca. Untuk susunan banyak kartu, subgrid dapat menyelaraskan judul, isi, dan aksi melalui baris yang diwarisi dari Grid induk. Pastikan kartu adalah item Grid yang merentang baris terkait, misalnya grid-row: span 3. Pilih mekanisme sesuai hubungan antarelemen.',
  'Salin contoh ke Eksperimen bebas dengan pembungkus .panel yang berisi .galeri. Ubah lebar panel tanpa mengganti viewport. Bandingkan dengan latihan media query.',
  'Buat galeri berubah menjadi dua kolom saat panelnya cukup lebar. Uji di sidebar, kolom utama, dan konten dengan arah baca berbeda.',
  `.panel { container: panel / inline-size; width: 100%; }
.galeri { display: grid; padding-inline-start: 1rem; }
@container panel (min-width: 30rem) {
  .galeri { grid-template-columns: 1fr 1fr; }
}`,
  'Berapa nilai 3cqi jika ukuran inline wadah kueri yang sesuai 500px?',
  '15px',
  '150px',
  '3px',
  'Satu persen dari 500px adalah 5px. Tiga unit berarti 15px.',
);
deepLesson(
  'Urutan fokus dan jalan pintas',
  'x-skip x-order x-keyboard',
  'form',
  'Coba mencapai tombol Simpan tanpa mouse. Catat jumlah penekanan Tab sebelum kolom pertama. Pada situs yang mengulang menu panjang, letakkan tautan Lewati navigasi di awal halaman dan arahkan ke area utama. Bila disembunyikan secara visual, tampilkan saat fokus tiba.',
  'Urutan fokus mengikuti struktur dokumen dalam kondisi normal. Mengubah urutan dengan Grid atau Flexbox dapat membuat posisi terlihat melompat. Susun HTML sesuai urutan tugas. Bedakan fokus sementara dari pilihan yang sudah aktif. Pada komponen khusus, atribut role saja tidak membangun perilaku keyboard.',
  'Uji tautan lewati navigasi pada RuangUI dengan Tab dari awal halaman lalu Enter. Periksa tujuan Tab berikutnya dan pastikan fokus terlihat pada kontrol formulir.',
  'Pengguna keyboard dapat mencapai konten utama tanpa melintasi semua tautan menu. Fokus berikutnya mengikuti isi halaman.',
  `<a class="lewati" href="#utama">Lewati navigasi</a>
<nav aria-label="Utama">…</nav>
<main id="utama" tabindex="-1">
  <h1>Daftar kelas</h1>
  <button>Filter kelas</button>
</main>`,
  'Mengapa tabindex="-1" dapat diberikan pada area utama yang menjadi tujuan tautan?',
  'Agar dapat menerima fokus lewat pemindahan fokus tanpa menjadi pemberhentian Tab rutin',
  'Agar semua anaknya keluar dari urutan Tab',
  'Agar otomatis membacakan seluruh isi halaman',
  'Nilai negatif memungkinkan fokus terprogram atau lewat navigasi fragmen sambil membiarkan urutan Tab reguler menuju kontrol interaktif.',
);
deepLesson(
  'Nama, deskripsi, dan dialog',
  'x-name x-label x-dialog S08',
  'panel',
  'Pada daftar alamat dengan beberapa tombol Ubah, pengguna perlu tahu alamat mana yang akan diedit. Jika teks tombol terlihat, sertakan label itu dalam nama aksesibel. Misalnya “Ubah alamat rumah”. Jika tombol hanya bergambar, berikan nama aksi lewat teks tersembunyi yang dapat dibaca teknologi bantu atau aria-label.',
  'Gunakan aria-labelledby untuk merujuk nama yang sudah ada dan aria-describedby untuk keterangan tambahan. Saat dialog dibuka, uji judulnya, posisi fokus awal, cakupan Tab, dan cara keluar. Setelah ditutup, arahkan fokus ke pemicu atau tujuan logis baru. Gunakan dialog untuk tugas yang benar-benar memerlukan perhatian.',
  'Buka dialog pencarian melalui tombol di header. Periksa judul, Tab maju dan mundur, serta pengembalian fokus saat menekan Escape. Bandingkan dengan pertanyaan FAQ yang terbuka tanpa mengunci latar.',
  'Beri nama tombol Ubah sesuai konteks. Pastikan tindakan dapat dipanggil dengan label terlihat dan dialog tidak kehilangan fokus.',
  `<button aria-label="Ubah alamat rumah"
        aria-describedby="catatan">Ubah</button>
<p id="catatan">Perubahan berlaku untuk pesanan berikutnya.</p>`,
  'Atribut mana yang menambahkan penjelasan pendukung dari paragraf yang sudah ada?',
  'aria-describedby',
  'aria-hidden',
  'aria-pressed',
  'aria-describedby menunjuk ID deskripsi tambahan. Nama utama kontrol tetap dibutuhkan.',
);
deepLesson(
  'Instruksi yang mudah diikuti',
  'x-cognitive x-plain forms',
  'ringkasan',
  'Peserta pendaftaran harus mengingat banyak detail sambil berpindah layar. Tunjukkan pilihan kelas dan jam pada tahap konfirmasi. Beri instruksi dekat kolom yang relevan dan mulai dengan tindakan yang perlu dilakukan. Pisahkan dua tugas yang berbeda menjadi dua langkah.',
  'Gunakan uji baca singkat. Minta peserta menjelaskan apa yang akan terjadi setelah mereka menekan tombol. Jika jawabannya berbeda, perbaiki teks dan uji kembali. Panduan W3C tentang kebutuhan kognitif melengkapi kriteria WCAG. Menggunakan kalimat pendek saja belum membuktikan aksesibilitas.',
  'Pilih satu pesan galat dan tulis ulang menjadi tindakan dengan contoh format. Periksa apakah pembaca bisa menemukan kolom yang dimaksud tanpa kembali menghafal instruksi.',
  'Pertahankan informasi kelas pilihan di ringkasan. Sediakan tautan kembali untuk memperbaiki data dan jelaskan kapan pendaftaran terkirim.',
  `Sebelum
Terjadi kegagalan validasi data.

Sesudah
Masukkan tanggal lahir dengan format hari/bulan/tahun.
Contoh 25/08/1999.`,
  'Apa langkah paling langsung untuk menguji kejelasan label konfirmasi?',
  'Minta pengguna menjelaskan hasil yang mereka harapkan sebelum menekan tombol',
  'Tanyakan apakah warna merek menarik',
  'Hitung jumlah ikon di layar',
  'Meminta pengguna memprediksi akibat tindakan membantu menemukan perbedaan antara pemahaman mereka dan perilaku aplikasi.',
);
deepLesson(
  'Waktu tampil konten terbesar',
  'x-lcp x-images x-lazy',
  'rasio',
  'Largest Contentful Paint (LCP) mengukur waktu tampil kandidat konten terbesar di area pandang awal. Kandidatnya dapat berupa blok teks atau foto utama. Untuk mengetahui elemen penyebabnya, periksa jejak performa halaman. Target baik pada persentil ke-75 adalah maksimal 2,5 detik.',
  'Bila gambar utama adalah kandidat LCP, bantu browser menemukannya di HTML awal. Gunakan srcset untuk menawarkan beberapa lebar intrinsik dan sizes untuk menjelaskan perkiraan lebar tampilan. Pertimbangkan fetchpriority="high" untuk kandidat yang benar-benar kritis. Tunda pemuatan gambar yang berada jauh di bawah layar. Periksa dampak perubahan dengan pengukuran berulang.',
  'Buka simulator performa dan atur LCP ke 4,2 detik. Tentukan kandidat konten terbesar pada halaman pilihanmu dan tulis langkah untuk memeriksa kapan permintaan berkasnya dimulai.',
  'Tampilkan sampul utama dari HTML awal, jaga rasio intrinsik, dan siapkan ukuran berkas yang sesuai untuk layar kecil.',
  `<img src="sampul-960.jpg"
  srcset="sampul-480.jpg 480w, sampul-960.jpg 960w"
  sizes="(max-width: 600px) 100vw, 480px"
  width="960" height="540" fetchpriority="high"
  alt="Sampul kelas ilustrasi digital">`,
  'Di mana penggunaan loading="lazy" umumnya paling masuk akal?',
  'Gambar galeri yang jauh di bawah area pandang awal',
  'Foto utama yang segera terlihat',
  'Semua gambar wajib memakai lazy',
  'Gambar di luar layar bisa dimuat mendekati waktu dibutuhkan. Menunda gambar utama berisiko memperburuk LCP.',
);
deepLesson(
  'Mengurangi pergeseran layout',
  'x-cls x-fonts ratio',
  'rasio',
  'Bayangkan kamu hendak menekan Bayar tetapi banner muncul di atas tombol tepat sebelum jarimu menyentuh layar. Cumulative Layout Shift (CLS) menangkap pergeseran tak terduga melalui skor tanpa satuan. Nilai baik pada persentil ke-75 maksimal 0,1.',
  'Ruang gambar dapat dicadangkan dari atribut width dan height yang sesuai dimensi asli. Siapkan ukuran tempat untuk banner dinamis. Perhatikan font pengganti saat font utama belum tersedia. Font dengan lebar karakter yang jauh berbeda mampu mengubah pembungkusan baris meski memakai font-display: swap. Periksa rekaman saat jaringan diperlambat.',
  'Ubah CLS di simulator dari 0,08 menjadi 0,26. Catat dua bagian halaman yang bisa bergeser. Di Playground, ganti rasio sampul dan amati posisi judul di bawahnya.',
  'Sediakan ruang sampul sebelum unduhan selesai. Tinjau tampilan judul panjang dengan font pengganti dan font utama.',
  `.sampul {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.pengumuman { min-block-size: 4rem; }`,
  'Setelah font merek dimuat, judul berubah dari dua baris menjadi tiga. Apa yang perlu diperiksa?',
  'Perbedaan metrik font pengganti dan font utama',
  'Jumlah tautan di footer',
  'Warna teks saat hover',
  'Metrik huruf memengaruhi lebar baris dan tinggi teks. Perubahan ini dapat menggeser elemen lain.',
);
deepLesson(
  'Respons interaksi dan data pengguna',
  'x-inp x-speed x-vitals',
  'toolbar',
  'Interaction to Next Paint (INP) menggambarkan respons terhadap klik, ketukan, atau keyboard selama kunjungan. Waktu tunggu masukan, pemrosesan, dan penundaan hingga tampilan diperbarui ikut berpengaruh. Respons interaksi yang lambat bisa terjadi setelah halaman selesai dimuat.',
  'Beri umpan balik awal, pecah pekerjaan berat, lalu ukur kembali dengan tugas yang sama. Nilai baik pada persentil ke-75 adalah INP hingga 200ms, LCP hingga 2,5 detik, dan CLS hingga 0,1. Pisahkan data ponsel dan desktop. Pemeriksaan laboratorium berguna untuk diagnosis, sedangkan data lapangan mewakili pengalaman kunjungan nyata.',
  'Di simulator, atur INP ke 350ms dan pertahankan dua metrik lain dalam kategori baik. Tentukan satu interaksi yang perlu direkam dan pekerjaan mana yang bisa ditunda. Bandingkan dengan kasus semua metrik baik.',
  'Ketika pengguna menerapkan filter, tampilkan status tindakan dengan segera. Periksa waktu tunggu, durasi pemrosesan, dan waktu menuju pembaruan layar.',
  `Contoh satu interaksi
Menunggu masukan        90 ms
Memproses filter       120 ms
Menunggu gambar ulang   40 ms
Total                  250 ms`,
  'Data lapangan ponsel menunjukkan INP 190ms, LCP 3,1 detik, dan CLS 0,09. Apa prioritas awal?',
  'Selidiki waktu tampil konten terbesar',
  'Kurangi CLS terlebih dahulu karena lebih besar dari nol',
  'Ketiganya sudah masuk kategori baik',
  'LCP melampaui batas baik 2,5 detik. Bandingkan hasil sebelum dan sesudah untuk jenis perangkat yang sama.',
);
terms.push(
  ['Cascade layer', 'Lapisan bernama atau anonim yang mengatur prioritas kelompok aturan CSS.', 37],
  ['Logical properties', 'Properti CSS yang mengikuti arah tulisan dan alur dokumen.', 38],
  ['Subgrid', 'Grid turunan yang berbagi trek baris atau kolom dengan Grid induk.', 38],
  ['Skip link', 'Tautan untuk melewati blok berulang menuju konten utama.', 39],
  ['Accessible name', 'Nama sebuah elemen yang tersedia bagi teknologi bantu.', 40],
  ['Plain language', 'Bahasa yang membantu pembaca menemukan, memahami, dan menggunakan informasi.', 41],
  ['LCP', 'Waktu tampil konten terbesar yang memenuhi syarat di area pandang awal.', 42],
  ['CLS', 'Skor pergeseran tata letak tak terduga selama masa hidup halaman.', 43],
  ['INP', 'Metrik untuk menilai respons interaksi hingga layar diperbarui.', 44],
  [
    'Core Web Vitals',
    'Tiga metrik pengalaman web yang mencakup waktu muat, interaksi, dan stabilitas visual.',
    44,
  ],
);
terms.sort((a, b) => a[0].localeCompare(b[0], 'id'));
