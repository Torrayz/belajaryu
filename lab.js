const flexGoals = [
  ['Pusatkan kelompok di tengah bidang. Pertahankan urutan kiri ke kanan.', 'row', 'center', 'center'],
  [
    'Sisakan jarak yang sama di antara bentuk, dari tepi kiri sampai tepi kanan. Letakkan di bawah.',
    'row',
    'space-between',
    'flex-end',
  ],
  [
    'Susun dari atas ke bawah pada sisi kanan. Beri ruang yang sama, termasuk di kedua ujung.',
    'column',
    'space-evenly',
    'flex-end',
  ],
  [
    'Letakkan kelompok di kiri bawah dengan segitiga di paling kiri.',
    'row-reverse',
    'flex-end',
    'flex-end',
  ],
  [
    'Mulai dari bawah dan sebar bentuk sampai tepi atas di tengah bidang.',
    'column-reverse',
    'space-between',
    'center',
  ],
  [
    'Balik urutan mendatar di tepi atas lalu bagi ruang kosong sama besar, termasuk di tepi luar.',
    'row-reverse',
    'space-evenly',
    'flex-start',
  ],
];
const auditIssues = [
  [
    'Nama kolom',
    'Placeholder hilang setelah mengetik. Tambahkan label tetap di atas kolom agar konteks masih terbaca.',
    'Alamat email',
    'Email peserta',
    15,
  ],
  [
    'Pesan kesalahan',
    'Jelaskan kolom yang salah dan cara mengatasinya. Pesan berkode saja menyulitkan pengguna.',
    'Error 422',
    'Lengkapi alamat email, misalnya ana@contoh.id.',
    16,
  ],
  [
    'Petunjuk',
    'Terjemahkan istilah teknis menjadi tindakan yang mudah dipahami.',
    'Lakukan verifikasi via surel pascaregistrasi.',
    'Buka email setelah mendaftar untuk mengonfirmasi akun.',
    41,
  ],
  [
    'Kontras harga',
    'Teks abu muda mudah terlewat pada latar putih. Gunakan teks gelap agar harga terbaca sebelum mendaftar.',
    'Total Rp180.000',
    'Total Rp180.000',
    22,
  ],
  ['Aksi utama', 'Sebutkan hasil klik dan berikan area sentuh yang cukup.', 'OK', 'Daftar kelas', 0],
];
function readLab(input) {
  const filter = (key, list) =>
    Array.isArray(input?.[key])
      ? [...new Set(input[key].filter((n) => Number.isInteger(n) && n >= 0 && n < list.length))]
      : [];
  return { flex: filter('flex', flexGoals), audit: filter('audit', auditIssues) };
}
function interactiveLab(mode) {
  if (!['flex', 'audit', 'performa'].includes(mode)) mode = 'flex';
  const tools = [
    ['flex', 'Susun Flexbox'],
    ['audit', 'Bedah formulir'],
    ['performa', 'Performa web'],
  ];
  $('#activity').innerHTML =
    `<div class="toolPicker">${tools.map(([slug, name]) => `<a href="#eksplorasi/lab/${slug}" ${slug === mode ? 'aria-current="page"' : ''}>${name}</a>`).join('')}</div><div id="labBody"></div>`;
  if (mode === 'audit') return auditGame();
  if (mode === 'performa') return vitalGame();
  flexGame();
}
function flexGame() {
  const box = $('#labBody');
  let level = flexGoals.findIndex((_, id) => !state.lab.flex.includes(id));
  if (level < 0) level = 0;
  const rules = ['flex-direction', 'justify-content', 'align-items'];
  const options = [
    ['row', 'row-reverse', 'column', 'column-reverse'],
    ['flex-start', 'center', 'flex-end', 'space-between', 'space-evenly'],
    ['flex-start', 'center', 'flex-end'],
  ];
  const shapes = `<i></i><i></i><i></i>`;
  function draw() {
    const [hint, ...target] = flexGoals[level];
    box.innerHTML = `<div class="between flexTitle"><h2>Susun tiga bentuk</h2><span>${state.lab.flex.length} dari ${flexGoals.length} level selesai</span></div>
    <div class="levelList">${flexGoals.map((_, i) => `<button data-level="${i}" ${level === i ? 'aria-current="step"' : ''}>${state.lab.flex.includes(i) ? icon('done', 15) : ''}Level ${i + 1}</button>`).join('')}</div>
    <p>${hint}</p><div class="flexWindows">
    <div><h3>Target</h3><div class="shapeArea" id="goalShapes" aria-hidden="true">${shapes}</div></div>
    <div><h3>Susunanmu</h3><div class="shapeArea" id="yourShapes" aria-hidden="true">${shapes}</div></div></div>
    <div class="flexSettings">${rules.map((rule, i) => `<label>${rule}<select data-rule="${i}">${options[i].map((v) => `<option>${v}</option>`).join('')}</select>${icon('down', 16)}</label>`).join('')}</div>
    <div class="between labBottom"><div id="flexHint" aria-live="polite"></div><div class="actions"><button id="copyFlex" class="btn alt slim">${icon('copy', 15)}Salin CSS</button><button class="btn primary slim" id="flexCheck">Cek susunan</button></div></div>`;
    const selects = $$('[data-rule]');
    const vals = () => selects.map((el) => el.value);
    const status = $('#flexHint'),
      button = $('#flexCheck');
    let solved = false;
    function render() {
      rules.forEach((r, i) => {
        $('#goalShapes').style.setProperty(r, target[i]);
        $('#yourShapes').style.setProperty(r, selects[i].value);
      });
      status.textContent = selects[0].value.startsWith('row')
        ? 'Sumbu utama mendatar.'
        : 'Sumbu utama vertikal.';
      button.textContent = 'Cek susunan';
      solved = false;
    }
    selects.forEach((s) => (s.onchange = render));
    render();
    $$('[data-level]').forEach(
      (b) =>
        (b.onclick = () => {
          level = +b.dataset.level;
          draw();
        }),
    );
    $('#copyFlex').onclick = () =>
      copyIt(
        '.baris {\n  display: flex;\n  gap: 8px;\n  ' +
          rules.map((r, i) => r + ': ' + vals()[i] + ';').join('\n  ') +
          '\n}',
      );
    button.onclick = () => {
      if (solved) {
        const next = flexGoals.findIndex((_, i) => !state.lab.flex.includes(i));
        if (next < 0) {
          location.hash = 'eksplorasi/lab/audit';
          return;
        }
        level = next;
        draw();
        return;
      }
      const wrong = vals().findIndex((v, i) => v !== target[i]);
      if (wrong !== -1) {
        status.textContent = [
          'Periksa arah dan urutan bentuk lewat flex-direction.',
          'Atur pembagian ruang di sumbu utama dengan justify-content.',
          'Geser di sumbu silang dengan align-items.',
        ][wrong];
        selects[wrong].focus({ preventScroll: true });
        return;
      }
      if (!state.lab.flex.includes(level)) {
        state.lab.flex.push(level);
        save();
        $('[data-level="' + level + '"]').innerHTML = icon('done', 15) + 'Level ' + (level + 1);
      }
      $('.flexTitle span').textContent =
        state.lab.flex.length + ' dari ' + flexGoals.length + ' level selesai';
      status.textContent = 'Tepat! Susunanmu sama dengan target.';
      solved = true;
      button.textContent =
        state.lab.flex.length === flexGoals.length ? 'Bedah formulir' : 'Level berikutnya';
    };
  }
  draw();
}
function auditGame() {
  let active = -1;
  const box = $('#labBody');
  function draw() {
    const fixed = state.lab.audit,
      done = fixed.length === auditIssues.length,
      tip = auditIssues[active];
    box.innerHTML = `<div class="auditGame"><div class="auditMock"><div class="paperForm"><span class="sub">SIMULASI PENDAFTARAN</span><h2>Ilustrasi digital</h2>
  ${auditIssues.map(([name, , , after], i) => `<button class="auditPart p${i} ${fixed.includes(i) ? 'fixed' : ''}" data-fault="${i}" aria-pressed="${i === active}">${i === 0 ? `${fixed.includes(i) ? '<b>Email peserta</b>' : ''}<span>${fixed.includes(i) ? 'ana@' : 'Alamat email'}</span>` : escapeText(fixed.includes(i) ? after : auditIssues[i][2])}</button>`).join('')}</div></div>
  <div class="examPanel"><span class="sub">${fixed.length} dari 5 perbaikan</span><h2>${done ? 'Formulir sudah diperbaiki' : 'Temukan masalah UX'}</h2><p>${done ? 'Pilih lagi bagian formulir untuk membaca alasannya atau ulangi dari awal.' : 'Pilih bagian formulir yang bisa diperjelas. Pelajari masalahnya lalu terapkan perbaikannya.'}</p>
  <progress value="${fixed.length}" max="5" aria-label="Perbaikan formulir"></progress>
  <div class="auditReason" aria-live="polite">${tip ? `<h3>${tip[0]}</h3><p>${tip[1]}</p>${fixed.includes(active) ? '<strong>Perbaikan diterapkan</strong>' : '<button id="repair" class="btn primary slim">Terapkan perbaikan</button>'}<a class="try-link" href="#materi/${tip[4]}">${icon('book', 17)}${lessons[tip[4]].title}</a>` : ''}</div>
  ${done ? '<button class="btn alt slim" id="resetAudit">Ulangi latihan</button>' : ''}</div></div>`;
    $$('[data-fault]').forEach(
      (b) =>
        (b.onclick = () => {
          active = +b.dataset.fault;
          draw();
          ($('#repair') || $('[data-fault="' + active + '"]')).focus({ preventScroll: true });
        }),
    );
    if ($('#repair'))
      $('#repair').onclick = () => {
        if (!state.lab.audit.includes(active)) state.lab.audit.push(active);
        save();
        draw();
        $('[data-fault="' + active + '"]').focus({ preventScroll: true });
      };
    if (done)
      $('#resetAudit').onclick = () => {
        active = -1;
        state.lab.audit = [];
        save();
        draw();
      };
  }
  draw();
}
const vitals = [
  [
    'LCP',
    'Konten utama terlihat',
    'detik',
    0,
    6,
    0.1,
    2.5,
    4,
    'Periksa gambar utama dan waktu penemuan berkasnya.',
    42,
  ],
  [
    'INP',
    'Respons interaksi',
    'ms',
    0,
    800,
    10,
    200,
    500,
    'Telusuri pekerjaan yang memblokir pembaruan tampilan.',
    44,
  ],
  [
    'CLS',
    'Stabilitas visual',
    '',
    0,
    0.5,
    0.01,
    0.1,
    0.25,
    'Sisihkan ruang media dan cek perubahan ukuran font.',
    43,
  ],
];
function vitalRating(i, val) {
  return val <= vitals[i][6] ? 0 : val <= vitals[i][7] ? 1 : 2;
}
function vitalGame() {
  const box = $('#labBody'),
    labels = ['Baik', 'Perlu perbaikan', 'Buruk'];
  box.innerHTML = `<h2>Simulator Core Web Vitals</h2><p class="labIntro">Gunakan data contoh persentil ke-75. Geser setiap nilai untuk melihat kategori dan prioritas perbaikan. Simulator ini tidak mengukur situs yang sedang dibuka.</p>
 <div class="actions">${['Gambar berat', 'Klik lambat', 'Layout bergeser', 'Semua baik'].map((name, i) => `<button class="btn alt slim" data-scenario="${i}">${name}</button>`).join('')}</div>
 <div class="vitalGrid">${vitals.map(([id, caption, unit, min, max, step, good, bad, tip, ref], i) => `<section class="examPanel"><div class="between"><h3>${id}</h3><span class="rating"></span></div><p>${caption}</p><output for="metric${i}"></output><input id="metric${i}" aria-label="${id} ${unit}" type="range" min="${min}" max="${max}" step="${step}"><small>Baik hingga ${String(good).replace('.', ',')} ${unit}</small><a class="try-link" href="#materi/${ref}">${icon('book', 16)}Materi ${id}</a></section>`).join('')}</div>
 <div class="analysisBar" role="status"></div>`;
  const sliders = $$('.vitalGrid input');
  function update() {
    const actions = [];
    sliders.forEach((el, i) => {
      const v = +el.value,
        level = vitalRating(i, v),
        row = el.closest('section');
      $('output', row).textContent = v.toLocaleString('id-ID') + ' ' + vitals[i][2];
      $('.rating', row).textContent = labels[level];
      $('.rating', row).dataset.rating = level;
      if (level) actions.push(vitals[i][8]);
    });
    $('.analysisBar').textContent =
      actions.join(' ') ||
      'Ketiga metrik masuk kategori baik. Lanjutkan dengan membandingkan data ponsel dan desktop.';
  }
  function scenario(i) {
    const values = [
      [4.7, 130, 0.04],
      [2, 610, 0.09],
      [2.2, 180, 0.32],
      [2.1, 150, 0.06],
    ][i];
    sliders.forEach((el, k) => (el.value = values[k]));
    update();
  }
  sliders.forEach((el) => (el.oninput = update));
  $$('[data-scenario]').forEach((el) => (el.onclick = () => scenario(+el.dataset.scenario)));
  scenario(0);
}
