// Setiap kasus menguji satu tujuan agar pembaca bisa menjelaskan pilihannya.
const cases = [
  [
    'Hierarki aksi',
    'Pengunjung ingin langsung mendaftar kelas. Tampilan mana yang memperjelas langkah utama?',
    0,
    1,
    'Berikan penekanan visual pada satu tindakan utama. Label yang spesifik memberi tahu pengguna apa yang terjadi setelah menekan tombol.',
    (ok) =>
      `<small>Kelas intensif</small><b>Dasar ilustrasi</b><div class="mockrow"><i class="pilldemo ${ok ? '' : 'boldbtn'}">Bagikan</i><i class="pilldemo boldbtn">${ok ? 'Daftar kelas' : 'Lanjut'}</i></div>`,
  ],
  [
    'Formulir',
    'Setelah email terisi, pengguna perlu tahu kolom mana yang sedang diedit. Mana yang lebih jelas?',
    15,
    0,
    'Label “Email peserta” tetap tampak setelah seseorang mengetik. Contoh atau placeholder dapat menghilang waktu kolom terisi.',
    (ok) =>
      `<b>Data peserta</b>${ok ? '<small>Email peserta</small>' : ''}<div class="fakeinput">dina@contoh.id</div>`,
  ],
  [
    'Kontras',
    'Seorang pembaca di luar ruangan ingin melihat jam mulai tanpa memperbesar layar. Mana yang lebih mudah dibaca?',
    22,
    1,
    'Teks gelap di atas putih memberi kontras lebih tinggi. Periksa pasangan warna dengan alat ukur, terutama untuk informasi kecil seperti waktu.',
    (ok) =>
      `<small>Jadwal mendatang</small><b>Lokakarya UI</b><span class="timetext" style="color:${ok ? '#383249' : '#c2bbd9'}">Sabtu, 09.30 WIB</span>`,
  ],
  [
    'Pemulihan',
    'Pencarian berhasil dijalankan, tetapi semua kelas tersaring. Mana yang membantu pengguna keluar dari jalan buntu?',
    16,
    1,
    'Hasil kosong bisa terjadi ketika dua filter bertentangan. Jelaskan alasannya dan sediakan akses untuk memperluas hasil.',
    (ok) =>
      `<small>Sabtu · Kelas gratis</small><b>${ok ? 'Tidak ada kelas yang cocok' : 'Tidak ada data'}</b><span class="pilldemo">${ok ? 'Hapus filter' : 'Muat ulang'}</span>`,
  ],
  [
    'Jarak',
    'Pada kartu profil, nama dan jabatan harus terbaca sebagai satu kelompok. Pilih pengaturan yang mendukungnya.',
    4,
    0,
    'Jarak kecil menghubungkan nama dengan jabatan, sementara ruang yang lebih besar memisahkan informasi identitas dari tindakan.',
    (ok) =>
      `<div class="mockrow"><div class="rounduser">N</div><div><b>Nadia</b><small style="display:block;margin-top:${ok ? 2 : 27}px">Desainer produk</small></div></div><div class="pilldemo" style="margin-top:${ok ? 18 : 0}px">Lihat karya</div>`,
  ],
  [
    'Umpan balik',
    'Sistem menolak kata sandi karena terlalu pendek. Apa yang paling membantu orang memperbaiki isian?',
    16,
    0,
    'Sebutkan syarat yang gagal, kaitkan pesan dengan input, dan pertahankan nilai lain yang sudah benar.',
    (ok) =>
      `<small>Kata sandi</small><div class="fakeinput" style="border-color:#b02a45">••••••</div><span class="badcopy">${ok ? 'Gunakan minimal 8 karakter.' : 'Kesalahan 422'}</span>`,
  ],
  [
    'Perbandingan',
    'Pengguna harus membandingkan tiga tarif. Format mana yang memudahkan mata memindai besar angka?',
    34,
    1,
    'Gunakan satuan dan format angka konsisten. Perataan kanan menjajarkan satuan, puluhan, dan ratusan sehingga mudah dibandingkan.',
    (ok) =>
      `<b>Harga kelas</b>${['Basic', 'Plus', 'Pro'].map((t, i) => `<div class="pricepair"><span>${t}</span><span style="text-align:${ok ? 'right' : 'left'}">${(ok ? ['Rp95.000', 'Rp150.000', 'Rp1.200.000'] : ['95 rb', 'Rp 150000', '1,2 juta'])[i]}</span></div>`).join('')}`,
  ],
  [
    'Status',
    'Pengguna perlu membedakan pesanan terbayar dan yang masih tertunda tanpa bergantung pada warna. Mana yang tepat?',
    7,
    0,
    'Padukan warna dengan nama status yang eksplisit. Ini juga membantu saat layar kurang terang atau saat dicetak hitam putih.',
    (ok) =>
      `<b>Pesanan</b><div class="pricepair">Kelas UI <span class="paid">${ok ? '✓ Lunas' : '●'}</span></div><div class="pricepair">Kelas CSS <span class="pending">${ok ? 'Menunggu' : '●'}</span></div>`,
  ],
  [
    'Konfirmasi',
    'Peserta perlu memeriksa biaya akhir sebelum membayar. Pilih ringkasan dengan konsekuensi paling jelas.',
    35,
    1,
    'Tampilkan total termasuk biaya tambahan, nama aksi, dan cara meninjau pilihan sebelum melakukan transaksi.',
    (ok) =>
      `<small>Pesanan · 1 kursi</small><b>Kelas CSS</b><span>${ok ? 'Termasuk biaya layanan' : 'Biaya tambahan berlaku'}</span><i class="pilldemo boldbtn">${ok ? 'Bayar Rp250.000' : 'Lanjut'}</i>`,
  ],
  [
    'Navigasi keyboard',
    'Fokus keyboard sedang berada pada tombol “Tinjau”. Mana yang memperlihatkan posisinya?',
    23,
    0,
    'Tanda fokus yang terlihat memperjelas tombol mana yang akan dijalankan. Pastikan garisnya tidak terpotong atau tertutup.',
    (ok) =>
      `<small>Langkah terakhir</small><b>Periksa data</b><div class="mockrow"><i class="pilldemo">Kembali</i><i class="pilldemo ${ok ? 'keyfocus' : ''}">Tinjau</i></div>`,
  ],
];
const exploreModes = [
  ['pilih', 'Pilih desain', 'layers'],
  ['studio', 'Studio gaya', 'sliders'],
  ['kartu', 'Kartu istilah', 'dictionary'],
  ['lab', 'Lab interaktif', 'grid'],
];
function explore(part, tool) {
  const mode = exploreModes.some(([slug]) => slug === part) ? part : 'pilih';
  title('Eksplorasi');
  main.innerHTML = `<div class="exbar between"><h1>Eksplorasi</h1><div class="exnav">${exploreModes.map(([slug, name, ico]) => `<a href="#eksplorasi/${slug}" ${mode === slug ? 'aria-current="page"' : ''}>${icon(ico, 18)}${name}</a>`).join('')}</div></div><section id="activity"></section>`;
  if (mode === 'pilih') compareUI();
  else if (mode === 'studio') studio();
  else if (mode === 'lab') interactiveLab(tool);
  else flashCards();
}
function compareUI() {
  const box = $('#activity');
  let n = cases.findIndex((_, i) => state.answers[i] === undefined);
  if (n < 0) return summary();
  round();
  function round() {
    const [topic, task, id, good, reason, render] = cases[n],
      selected = state.answers[n],
      done = selected !== undefined;
    box.innerHTML = `<div class="duel-head"><div class="sub">Kasus ${n + 1} dari ${cases.length} · ${topic}</div><h2>${task}</h2></div>
  <div class="duel">${[0, 1]
    .map(
      (
        ix,
      ) => `<button type="button" class="variant ${done ? (ix === good ? 'rightpick' : selected === ix ? 'wrongpick' : '') : ''}" data-pick="${ix}" ${done ? 'disabled' : ''}>
   <span class="mockview"><span class="mockdemo">${render(ix === good)}</span></span>
   <span class="pickline">${icon(done && ix === good ? 'done' : done && ix === selected ? 'close' : 'circle', 19)}${done && ix === selected ? 'Pilihanmu' : 'Desain'} ${ix === 0 ? 'A' : 'B'}${done && ix === good ? ' · Sesuai tujuan' : ''}</span></button>`,
    )
    .join('')}</div>
  <div role="status" tabindex="-1" class="why">${done ? `<h3>${selected === good ? 'Tepat!' : 'Coba perhatikan desain ' + (good ? 'B' : 'A') + '.'}</h3><p>${reason}</p><div class="between"><a href="#materi/${id}">${icon('book', 18)} ${lessons[id].title}</a><button class="btn primary" id="nextcase">${Object.keys(state.answers).length === cases.length ? 'Lihat hasil' : 'Kasus berikutnya'}</button></div>` : 'Pilih salah satu desain untuk melihat pembahasannya.'}</div>
  <div class="steps" role="group" aria-label="Daftar kasus">${cases.map(([topic, , , correct], i) => `<button data-step="${i}" class="${state.answers[i] === undefined ? '' : state.answers[i] === correct ? 'success' : 'retry'}" aria-label="Kasus ${i + 1}, ${topic}" ${n === i ? 'aria-current="step"' : ''}>${state.answers[i] === undefined ? i + 1 : icon(state.answers[i] === correct ? 'check' : 'close', 16)}</button>`).join('')}</div>`;
    $$('[data-pick]').forEach(
      (btn) =>
        (btn.onclick = () => {
          if (done) return;
          state.answers[n] = Number(btn.dataset.pick);
          save();
          round();
          $('.why').focus();
        }),
    );
    $$('[data-step]').forEach(
      (btn) =>
        (btn.onclick = () => {
          n = +btn.dataset.step;
          round();
          $('[data-step][aria-current]').focus({ preventScroll: true });
        }),
    );
    if (done)
      $('#nextcase').onclick = () => {
        n = cases.findIndex((_, i) => state.answers[i] === undefined);
        if (n === -1) summary();
        else round();
        main.scrollIntoView?.({ block: 'start' });
      };
  }
  function summary() {
    const missed = cases.map((_, i) => i).filter((i) => state.answers[i] !== cases[i][3]);
    box.innerHTML = `<div class="summarybox"><img src="assets/kawan.svg" alt=""><h2>${cases.length - missed.length} dari ${cases.length} pilihan tepat</h2><p>${missed.length ? 'Baca pembahasan atau ulangi kasus yang masih sulit.' : 'Kamu sudah menuntaskan semua kasus. Coba terapkan prinsipnya di Studio gaya.'}</p><div class="actions"><button class="btn primary" id="restart">${missed.length ? 'Ulangi yang keliru' : 'Main lagi'}</button><a class="btn alt" href="#eksplorasi/studio">Studio gaya</a></div></div><h3>Pembahasan kasus</h3>${cases.map(([topic, task, id, , ,], i) => `<button class="reviewcase" data-review="${i}">${icon(missed.includes(i) ? 'reset' : 'done', 19)}${topic}</button>`).join('')}`;
    $('#restart').onclick = () => {
      if (!missed.length) state.answers = {};
      else missed.forEach((i) => delete state.answers[i]);
      save();
      compareUI();
    };
    $$('[data-review]').forEach(
      (b) =>
        (b.onclick = () => {
          n = +b.dataset.review;
          round();
          main.scrollIntoView?.();
        }),
    );
  }
}
function flashCards() {
  const box = $('#activity');
  let session = terms.filter(([t]) => !state.known.includes(t));
  // Campur urutan agar sesi pendek juga mencakup istilah di akhir alfabet.
  for (let i = session.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [session[i], session[j]] = [session[j], session[i]];
  }
  let flipped = false;
  function showTerm() {
    const next = session[0];
    box.innerHTML = `<div class="flashpad"><div class="sub">${state.known.length} dari ${terms.length} istilah dikuasai</div><progress max="${terms.length}" value="${state.known.length}" aria-label="Istilah dikuasai"></progress>
  ${
    next
      ? `<button class="flashcard" id="flip"><span>${icon('dictionary', 28)}${flipped ? next[0] : 'Apa arti istilah ini?'}</span><strong class="${flipped ? 'definition' : ''}">${escapeText(flipped ? next[1] : next[0])}</strong><span>${icon('reset', 16)}${flipped ? 'Balik kartu' : 'Lihat jawaban'}</span></button>
  <div class="actions"><button class="btn alt" id="later">Pelajari lagi</button><button class="btn primary" id="known" ${flipped ? '' : 'disabled'}>${icon('check', 18)}Sudah ingat</button></div><a class="flashlink" href="#materi/${next[2]}">${icon('book', 18)}${lessons[next[2]].title}</a>`
      : `<h2>Semua kartu selesai!</h2><button id="again" class="btn primary">Ulangi sesi kartu</button>`
  }</div>`;
    if (!next) {
      $('#again').onclick = () => {
        state.known = [];
        save();
        flashCards();
      };
      return;
    }
    $('#flip').onclick = () => {
      flipped = !flipped;
      showTerm();
      $('#flip').focus({ preventScroll: true });
    };
    $('#later').onclick = () => {
      session.push(session.shift());
      flipped = false;
      showTerm();
      $('#flip').focus({ preventScroll: true });
    };
    $('#known').onclick = () => {
      if (!flipped) return;
      state.known.push(next[0]);
      save();
      session.shift();
      flipped = false;
      showTerm();
      $('#flip')?.focus({ preventScroll: true });
    };
  }
  showTerm();
}
const presets = [
  {
    label: 'Pop',
    bg: '#ffdb60',
    ink: '#271e45',
    radius: 18,
    pad: 24,
    size: 30,
    border: 2,
    shadow: 'Tegas',
    font: 'Sans',
  },
  {
    label: 'Editorial',
    bg: '#fff7eb',
    ink: '#392018',
    radius: 2,
    pad: 28,
    size: 36,
    border: 1,
    shadow: 'Tanpa',
    font: 'Serif',
  },
  {
    label: 'Minimal',
    bg: '#ffffff',
    ink: '#28213f',
    radius: 20,
    pad: 26,
    size: 28,
    border: 0,
    shadow: 'Halus',
    font: 'Sans',
  },
  {
    label: 'Malam',
    bg: '#2a2151',
    ink: '#e7dcff',
    radius: 26,
    pad: 24,
    size: 30,
    border: 1,
    shadow: 'Halus',
    font: 'Sans',
  },
];
function studioCSS(v) {
  const shadow =
    v.shadow === 'Halus'
      ? '0 12px 35px #20164a24'
      : v.shadow === 'Tegas'
        ? '6px 6px 0 currentColor'
        : 'none';
  return `.poster {
  box-sizing: border-box;
  max-width: 360px;
  width: 100%;
  color: ${v.ink};
  background: ${v.bg};
  border: ${v.border}px solid currentColor;
  padding: ${v.pad}px;
  border-radius: ${v.radius}px;
  box-shadow: ${shadow};
  font: 16px/1.5 ${v.font === 'Serif' ? 'Georgia, serif' : 'system-ui, sans-serif'};
}
.poster small {
  font-weight: 700;
  letter-spacing: .1em;
}
.poster h2 {
  letter-spacing: -.04em;
  margin: 16px 0 6px;
  line-height: 1.15;
  font-size: ${v.size}px;
}
.poster p { margin: 0 0 20px; }
.poster button {
  background: ${v.ink};
  color: ${v.bg};
  border: 0;
  font: inherit;
  font-weight: 700;
  border-radius: ${Math.round(v.radius * 0.6)}px;
  padding: 10px 18px;
}`;
}
const posterHTML = `<article class="poster">
  <small>LOKAKARYA · SABTU</small>
  <h2>Bermain Bentuk</h2>
  <p>Mulai dari bentuk sederhana, lalu susun ilustrasi pertamamu.</p>
  <button>Daftar kelas</button>
</article>`;
function studio() {
  const box = $('#activity');
  let v = { ...presets[0], ...state.style };
  const sliders = [
    ['radius', 'Sudut', 0, 42],
    ['pad', 'Padding', 8, 42],
    ['size', 'Judul', 20, 44],
    ['border', 'Garis', 0, 5],
  ];
  const sets = [
    ['font', 'Huruf', ['Sans', 'Serif']],
    ['shadow', 'Bayangan', ['Halus', 'Tegas', 'Tanpa']],
  ];
  box.innerHTML = `<div class="studio"><div class="styling"><div class="between"><h2>Racik kartu kelas</h2>${buttonIcon('reset', 'Kembali ke gaya Pop', 'id="restore"')}</div>
  <div class="presets">${presets.map((p, i) => `<button data-preset="${i}" style="background:${p.bg};color:${p.ink}" aria-label="Gaya ${p.label}">${p.label}</button>`).join('')}</div>
  <div class="tones">${[
    ['bg', 'Latar'],
    ['ink', 'Teks'],
  ]
    .map(
      ([k, name]) =>
        `<label>${name}<span><input type="color" data-val="${k}"><output></output></span></label>`,
    )
    .join('')}</div>
  ${sliders.map(([k, label, min, max]) => `<label class="adjust">${label}<input type="range" min="${min}" max="${max}" data-val="${k}"><output></output></label>`).join('')}
  ${sets.map(([k, label, opts]) => `<div class="pickset"><span>${label}</span><div>${opts.map((o) => `<button data-key="${k}" data-set="${o}">${o}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="studioresult"><div class="artboard"><div id="drawing"></div></div><div class="ratio-bar" role="status"></div>
  <div class="actions"><button class="btn alt slim" id="viewcss">${icon('code', 17)}Lihat CSS</button><button class="btn primary slim" id="remix">Edit di Playground</button></div></div></div>`;
  const shadow = $('#drawing').attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style></style>${posterHTML}`;
  const mock = $('button', shadow);
  mock.onclick = () => {
    mock.textContent = mock.textContent === 'Daftar kelas' ? 'Terdaftar ✓' : 'Daftar kelas';
    mock.setAttribute('aria-pressed', String(mock.textContent !== 'Daftar kelas'));
  };
  function refresh() {
    state.style = { ...v };
    save();
    $('style', shadow).textContent = studioCSS(v);
    $$('[data-val]').forEach((el) => {
      const k = el.dataset.val;
      el.value = v[k];
      el.nextElementSibling.textContent = v[k] + (el.type === 'range' ? 'px' : '');
    });
    $$('[data-set]').forEach((b) => b.setAttribute('aria-pressed', v[b.dataset.key] === b.dataset.set));
    $$('[data-preset]').forEach((b) =>
      b.setAttribute(
        'aria-pressed',
        Object.keys(v).every((k) => v[k] === presets[+b.dataset.preset][k]),
      ),
    );
    const rgb = (x) =>
      'rgb(' +
      x
        .slice(1)
        .match(/../g)
        .map((t) => parseInt(t, 16))
        .join(',') +
      ')';
    const ratio = contrast({ color: rgb(v.ink), backgroundColor: rgb(v.bg) });
    $('.ratio-bar').textContent =
      'Kontras ' +
      ratio.toFixed(2).replace('.', ',') +
      ' ∶ 1 · ' +
      (ratio >= 4.5 ? 'Lolos AA untuk teks biasa' : 'Naikkan kontras hingga 4,5 ∶ 1');
  }
  $$('[data-preset]').forEach(
    (b) =>
      (b.onclick = () => {
        v = { ...presets[b.dataset.preset] };
        refresh();
      }),
  );
  $('#restore').onclick = () => {
    v = { ...presets[0] };
    refresh();
  };
  $$('[data-set]').forEach(
    (b) =>
      (b.onclick = () => {
        v[b.dataset.key] = b.dataset.set;
        refresh();
      }),
  );
  $$('[data-val]').forEach(
    (el) =>
      (el.oninput = () => {
        v[el.dataset.val] = el.type === 'color' ? el.value : +el.value;
        refresh();
      }),
  );
  $('#viewcss').onclick = () => {
    show(
      'CSS kartu kelas',
      `<pre>${escapeText(studioCSS(v))}</pre><button class="btn primary slim" id="cssCopy">Salin CSS</button>`,
    );
    $('#cssCopy').onclick = () =>
      copyIt(studioCSS(v)).then((ok) => {
        if (ok) pop.close();
      });
  };
  $('#remix').onclick = () => openFree(studioCSS(v), posterHTML);
  refresh();
}
