const labs = [];
function lab(id, title, task, html, start, controls, hint) {
  labs.push({ id, title, task, html, start, controls, hint });
}
// [selector, properti, label, tipe atau pilihan, nilai target]
const gridHtml = `<div class="galeri">
  <div>Warna</div>
  <div>Layout</div>
  <div>Huruf</div>
  <div>Ikon</div>
  <div>Jarak</div>
  <div>Bentuk</div>
</div>`;
const tiles = `.galeri div {
  background: #e4dcff;
  color: #3b236a;
  padding: 20px 4px;
  border-radius: 10px;
  text-align: center;
  font-weight: 700;
}
.galeri div:nth-child(3n+2) {
  background: #bcf3df;
}
.galeri div:nth-child(3n) {
  background: #ffe1bf;
}`;
lab(
  'kartu',
  'Styling kartu',
  'Beri kartu padding 24px, radius 16px, dan warna latar #ffffff.',
  `<article class="kartu">
  <small>DESAIN ANTARMUKA</small>
  <h2>Ruang kreatif</h2>
  <p>Tempat untuk menjelajahi warna, tipografi, dan bentuk.</p>
  <button>Lihat kelas</button>
</article>`,
  `.kartu {
  background-color: #eee8ff;
  padding: 12px;
  border-radius: 8px;
  width: min(100%, 320px);
  box-shadow: 0 8px 24px #30235915;
}
.kartu small {
  color: #6344bf;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
}
.kartu h2 {
  margin: 12px 0 6px;
}
.kartu p {
  margin: 0 0 20px;
  color: #52516b;
}
.kartu button {
  background: #6940e9;
  color: white;
  padding: 10px 18px;
  border-radius: 10px;
}`,
  [
    ['.kartu', 'padding', 'Ruang dalam', 'px', '24px'],
    ['.kartu', 'border-radius', 'Sudut kartu', 'px', '16px'],
    ['.kartu', 'background-color', 'Latar kartu', 'color', '#ffffff'],
  ],
  'Ubah tiga deklarasi pertama pada .kartu. Gunakan px sesudah angka dan # di depan kode warna.',
);
lab(
  'tombol',
  'Tombol utama',
  'Buat tombol utama berwarna #673de6 dengan teks putih dan radius 12px.',
  `<div class="aksi">
  <button class="kedua">Batal</button>
  <button class="utama">Simpan</button>
</div>`,
  `.utama {
  background-color: #dedbeb;
  color: #292442;
  border-radius: 4px;
}
.aksi {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
button {
  padding: 14px 24px;
  font-weight: 700;
}
.kedua {
  border-radius: 12px;
  background: white;
  border: 1px solid #c6c3d2;
}
button:focus-visible {
  outline: 3px solid #312452;
  outline-offset: 3px;
}`,
  [
    ['.utama', 'background-color', 'Latar tombol', 'color', '#673de6'],
    ['.utama', 'color', 'Teks tombol', 'color', '#ffffff'],
    ['.utama', 'border-radius', 'Sudut tombol', 'px', '12px'],
  ],
  'Edit .utama agar perubahan hanya berlaku pada tombol Simpan.',
);
lab(
  'flex',
  'Susunan Flexbox',
  'Susun label dalam baris, ratakan ke tengah dan beri jarak 16px.',
  `<div class="baris">
  <span>Desain</span>
  <span>Web</span>
  <span>Riset</span>
</div>`,
  `.baris {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 6px;
  flex-wrap: wrap;
  width: 100%;
}
.baris span {
  background: #6541c9;
  color: white;
  border-radius: 30px;
  padding: 10px 15px;
  text-align: center;
}`,
  [
    ['.baris', 'flex-direction', 'Arah', ['column', 'row', 'row-reverse'], 'row'],
    [
      '.baris',
      'justify-content',
      'Perataan',
      ['flex-start', 'center', 'flex-end', 'space-between'],
      'center',
    ],
    ['.baris', 'gap', 'Jarak label', 'px', '16px'],
  ],
  'Gunakan row untuk arah mendatar dan center untuk menempatkan label di tengah sumbu utama.',
);
const columns = ['repeat(1, 1fr)', 'repeat(2, 1fr)', 'repeat(3, 1fr)', 'repeat(4, 1fr)'];
lab(
  'grid',
  'Galeri Grid',
  'Buat tiga kolom sama lebar dengan jarak antarpetak 16px.',
  gridHtml,
  `.galeri {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  width: 100%;
}
${tiles}`,
  [
    ['.galeri', 'grid-template-columns', 'Jumlah kolom', columns, columns[2]],
    ['.galeri', 'gap', 'Jarak petak', 'px', '16px'],
  ],
  'Pakai repeat(3, 1fr) untuk membagi ruang menjadi tiga kolom yang sama.',
);
lab(
  'teks',
  'Hierarki tipografi',
  'Gunakan ukuran judul 32px, ketebalan 700 dan tinggi baris paragraf 1.5.',
  `<article>
  <h2>Catatan desain</h2>
  <p>Tipografi membantu pembaca mengenali judul dan mengikuti setiap baris dalam sebuah paragraf dengan nyaman.</p>
</article>`,
  `h2 {
  font-size: 18px;
  font-weight: 400;
  margin: 0;
  line-height: 1.2;
}
p {
  line-height: 1.1;
  font-size: 16px;
  margin: 12px 0 0;
}
article {
  max-width: 340px;
  padding: 24px;
  background: white;
  border-radius: 16px;
}`,
  [
    ['h2', 'font-size', 'Ukuran judul', 'px', '32px'],
    ['h2', 'font-weight', 'Ketebalan', ['400', '500', '600', '700', '800'], '700'],
    ['p', 'line-height', 'Tinggi baris', ['1.1', '1.25', '1.5', '1.75', '2'], '1.5'],
  ],
  'Tulis nilai line-height tanpa satuan. Untuk font 16px, tinggi baris yang dituju adalah 24px.',
);
lab(
  'warna',
  'Kontras warna',
  'Pilih dua warna solid untuk teks dan latar dengan rasio minimal 4,5 banding 1.',
  `<div class="contoh">
  <strong>Temukan inspirasimu.</strong>
  <p>Bisakah kamu membaca tulisan ini dengan mudah?</p>
</div>`,
  `.contoh {
  color: #ab98eb;
  background-color: #faf5ff;
  font-size: 16px;
  border-radius: 18px;
  max-width: 340px;
  padding: 24px;
}
p {
  margin: 8px 0 0;
}`,
  [
    ['.contoh', 'color', 'Warna teks', 'color', '#432877'],
    ['.contoh', 'background-color', 'Warna latar', 'color', '#faf5ff'],
  ],
  'Coba gelapkan warna teks. Rasio diukur pada warna teks dan latar solid elemen .contoh.',
);
lab(
  'form',
  'Kolom formulir',
  'Beri input padding 12px, radius 8px, dan garis tepi selebar 2px.',
  `<div class="form">
  <label for="email">Alamat email</label>
  <input type="email" id="email"
    placeholder="nama@contoh.id"
    aria-describedby="bantu">
  <small id="bantu">Gunakan email yang aktif.</small>
</div>`,
  `input {
  padding: 4px;
  border-radius: 0px;
  border-width: 1px;
  border-style: solid;
  border-color: #746d90;
  font: inherit;
  width: 100%;
}
input:focus-visible {
  outline: 3px solid #7340ee;
  outline-offset: 2px;
}
.form {
  display: grid;
  width: min(100%, 304px);
  gap: 10px;
}
label { font-weight: 700; }`,
  [
    ['input', 'padding', 'Ruang dalam', 'px', '12px'],
    ['input', 'border-radius', 'Sudut input', 'px', '8px'],
    ['input', 'border-width', 'Tebal garis', 'px', '2px'],
  ],
  'Atur input secara langsung. Klik label untuk memeriksa hubungan label dan kontrol.',
);
lab(
  'panel',
  'Panel FAQ',
  'Beri setiap panel padding 16px dan jarak vertikal antarpertanyaan 12px.',
  `<section>
  <details open>
    <summary>Apa itu UI?</summary>
    <p>Antarmuka yang kita gunakan saat berinteraksi dengan produk.</p>
  </details>
  <details>
    <summary>Apa itu UX?</summary>
    <p>Pengalaman seseorang saat memakai produk.</p>
  </details>
</section>`,
  `section {
  display: grid;
  gap: 4px;
  width: min(100%, 360px);
}
details {
  padding: 6px;
  background: white;
  border-radius: 10px;
}
summary {
  cursor: pointer;
  font-weight: 700;
}
details[open] summary {
  color: #6940d8;
}
p { margin: 8px 0 0; }`,
  [
    ['details', 'padding', 'Ruang dalam', 'px', '16px'],
    ['section', 'gap', 'Jarak panel', 'px', '12px'],
  ],
  'Gap diterapkan pada induk section dan padding pada masing-masing details.',
);
lab(
  'pesan',
  'Pesan kesalahan',
  'Beri pesan garis kiri 5px, padding 20px, dan latar #fff0ef.',
  `<div class="pesan" role="alert">
  <strong>Email belum lengkap</strong>
  <p>Masukkan alamat yang memuat @, misalnya nama@contoh.id.</p>
</div>`,
  `.pesan {
  background-color: #ffffff;
  padding: 10px;
  border-left-width: 1px;
  border-left-style: solid;
  border-color: #bf3748;
  color: #802036;
  border-radius: 8px;
  max-width: 340px;
}
p { margin: 6px 0 0; }`,
  [
    ['.pesan', 'border-left-width', 'Garis kiri', 'px', '5px'],
    ['.pesan', 'padding', 'Ruang dalam', 'px', '20px'],
    ['.pesan', 'background-color', 'Latar pesan', 'color', '#fff0ef'],
  ],
  'Ubah border-left-width untuk menebalkan satu tepi saja.',
);
lab(
  'geser',
  'Kontrol rentang',
  'Ubah warna aksen ke #693bcc dan tinggi elemen input menjadi 44px.',
  `<label>Volume
  <input type="range" min="0"
    max="100" value="65">
</label>`,
  `input {
  accent-color: #767082;
  height: 24px;
  width: 100%;
  margin: 0;
}
label {
  display: grid;
  width: min(100%, 300px);
  font-weight: 700;
  gap: 10px;
}`,
  [
    ['input', 'accent-color', 'Warna aksen', 'color', '#693bcc'],
    ['input', 'height', 'Tinggi input', 'px', '44px'],
  ],
  'Gunakan accent-color untuk menata kontrol bawaan yang didukung browser.',
);
lab(
  'gerak',
  'Transisi tombol',
  'Atur durasi 200ms dengan perlambatan ease-out pada mode gerak normal.',
  `<button>Coba fokus di sini</button>`,
  `button {
  transition-property: transform;
  transition-duration: 600ms;
  transition-timing-function: linear;
  padding: 16px 24px;
  background: #653be8;
  color: white;
  border-radius: 12px;
}
button:hover, button:focus-visible {
  transform: translateY(-6px);
  outline: 3px solid #392268;
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  button { transition: none; }
  button:hover, button:focus-visible {
    transform: none;
  }
}`,
  [
    ['button', 'transition-duration', 'Durasi', ['150ms', '200ms', '300ms', '600ms'], '200ms'],
    [
      'button',
      'transition-timing-function',
      'Percepatan',
      ['linear', 'ease-in', 'ease-out', 'ease-in-out'],
      'ease-out',
    ],
  ],
  'Edit aturan button yang pertama. Biarkan aturan prefers-reduced-motion tetap tersedia.',
);
lab(
  'responsif',
  'Grid responsif',
  'Buat satu kolom di 320px dan dua kolom sama lebar di 640px. Gunakan batas 480px.',
  gridHtml,
  `.galeri {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  width: 100%;
}
@media (min-width: 480px) {
  .galeri {
    grid-template-columns: repeat(3, 1fr);
  }
}
${tiles}`,
  [
    ['.galeri', 'grid-template-columns', 'Layar kecil', columns, columns[0]],
    ['.galeri', 'grid-template-columns', 'Mulai 480px', columns, columns[1], 1],
  ],
  'Aturan pertama berlaku pada layar kecil. Aturan di dalam @media menimpanya saat lebarnya minimal 480px.',
);
lab(
  'token',
  'Design token',
  'Pakai variabel --aksi untuk mengubah warna tombol dan teks label menjadi #6234de. Atur --sudut ke 18px.',
  `<article>
  <strong>KELAS PILIHAN</strong>
  <h2>Desain sistem</h2>
  <button>Mulai</button>
</article>`,
  `:root {
  --aksi: #244aa8;
  --sudut: 6px;
}
article {
  background: white;
  padding: 24px;
  border-radius: var(--sudut);
  width: min(100%, 300px);
}
strong { color: var(--aksi); }
button {
  background: var(--aksi);
  border-radius: var(--sudut);
  color: white;
  padding: 12px 22px;
}`,
  [
    [':root', '--aksi', 'Warna aksi', 'color', '#6234de'],
    [':root', '--sudut', 'Sudut', 'px', '18px'],
  ],
  'Edit kedua nilai di :root. Properti var(--aksi) mengambil nilai yang sama di dua elemen.',
);
lab(
  'bebas',
  'Eksperimen bebas',
  'Buat antarmuka sendiri dengan HTML dan CSS. Skrip, tautan navigasi, dan konten eksternal dinonaktifkan.',
  `<section>
  <h2>Halo, dunia!</h2>
  <p>Ini desain pertamaku.</p>
</section>`,
  `section {
  padding: 24px;
  color: #3d2468;
  background: #ffdf70;
  border: 2px solid currentColor;
  border-radius: 16px;
  box-shadow: 5px 5px currentColor;
}
h2 { margin: 0; }
p { margin: 8px 0 0; }`,
  [],
  '',
);

function field(css, c, val) {
  const [sel, prop, , , , nth = 0] = c;
  // Match the full selector and ignore comments while retaining offsets into the original CSS.
  const mask = css.replace(/\/\*[\s\S]*?\*\//g, (m) => ' '.repeat(m.length));
  const matches = [...mask.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
    (m) => m[1].trim().replace(/\s+/g, ' ') === sel,
  );
  const block = matches[nth];
  if (!block) return val === undefined ? '' : css;
  const start = block.index + block[0].indexOf('{') + 1;
  const body = block[2],
    original = css.slice(start, start + body.length);
  const re = new RegExp(
    '(^|;)(\\s*' + prop + '\\s*:\\s*)([^;!]*?)(\\s*(?:!important\\s*)?)(?=;|$)',
    'gi',
  );
  const found = [...body.matchAll(re)].at(-1);
  if (val === undefined) return found?.[3].trim() || '';
  if (!found)
    return (
      css.slice(0, start) +
      '\n  ' +
      prop +
      ': ' +
      val +
      ';\n' +
      original +
      css.slice(start + body.length)
    );
  const pos = start + found.index + found[1].length + found[2].length;
  return css.slice(0, pos) + val + css.slice(pos + found[3].length);
}
const solution = (l) => l.controls.reduce((s, c) => field(s, c, c[4]), l.start);
function contrast(style) {
  const lum = (color) => {
    if (!color.startsWith('rgb(')) return NaN;
    const a = color
      .match(/[\d.]+/g)
      .map(Number)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  const a = lum(style.color),
    b = lum(style.backgroundColor);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
function cleanMarkup(text) {
  const t = document.createElement('template');
  t.innerHTML = text;
  const ok = new Set(
    'div span a label h1 h2 h3 h4 h5 h6 header main footer nav article section aside ul ol li p strong i em b small blockquote pre code bdi br hr button details summary input textarea select option form fieldset legend table thead tbody tr th td time sup sub progress meter figure figcaption'.split(
      ' ',
    ),
  );
  for (const el of t.content.querySelectorAll('*')) {
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !ok.has(el.localName)) {
      el.remove();
      continue;
    }
    for (const attr of [...el.attributes])
      if (
        !/^(class|id|title|type|value|placeholder|disabled|readonly|checked|selected|open|min|max|step|for|role|aria-[a-z-]+|data-[a-z-]+)$/.test(
          attr.name,
        )
      )
        el.removeAttribute(attr.name);
    if (el.localName === 'input' && ['file', 'image', 'password'].includes(el.type)) el.type = 'text';
  }
  return t.innerHTML;
}
function checkLab(l, frame) {
  const doc = frame.contentDocument,
    read = (sel) => doc.defaultView.getComputedStyle(doc.querySelector(sel));
  function atWidth(width, inspect) {
    const old = frame.style.width;
    try {
      frame.style.width = width + 'px';
      frame.getBoundingClientRect();
      return inspect();
    } finally {
      frame.style.width = old;
    }
  }
  const grid = (n) => {
    const s = read('.galeri'),
      sizes = s.gridTemplateColumns.split(' ').map(parseFloat);
    if (s.gridTemplateColumns.replaceAll(' ', '') === 'repeat(' + n + ',1fr)')
      return s.display === 'grid';
    return (
      s.display === 'grid' &&
      sizes.length === n &&
      sizes.every((p) => p > 0 && Math.abs(p - sizes[0]) < 1) &&
      doc.documentElement.scrollWidth <= frame.clientWidth + 1
    );
  };
  if (l.id === 'responsif') {
    const tests = [
      [320, 1],
      [479, 1],
      [480, 2],
      [640, 2],
    ].map(([width, n]) => atWidth(width, () => grid(n)));
    return [tests[0] && tests[1], tests[2] && tests[3]];
  }
  if (l.id === 'fluid') {
    const sizes = [
      [320, 24],
      [640, 32],
      [960, 40],
    ].every(([w, px]) =>
      atWidth(w, () => Math.abs(parseFloat(read('.catatan h2').fontSize) - px) < 0.1),
    );
    return [sizes, read('.catatan h2').fontWeight === '800'];
  }
  if (l.id === 'warna') return [contrast(read('.contoh')) >= 4.5];
  if (l.id === 'gerak' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rules = Array.from(doc.getElementById('live').sheet.cssRules).filter(
      (r) => r.selectorText === 'button',
    );
    const r = rules.at(-1)?.style;
    return [
      ['0.2s', '200ms'].includes(r?.transitionDuration),
      r?.transitionTimingFunction === 'ease-out',
    ];
  }
  return l.controls.map(([sel, prop, , , goal]) => {
    const s = read(sel);
    if (l.id === 'flex' && s.display !== 'flex') return false;
    if (prop === 'grid-template-columns') return grid(3);
    if (prop === 'aspect-ratio') {
      const [w, h] = s.aspectRatio.split('/').map(Number);
      return Math.abs(w / h - 16 / 9) < 0.001;
    }
    if (prop === 'line-height')
      return (
        s.lineHeight === goal ||
        Math.abs(parseFloat(s.lineHeight) / parseFloat(s.fontSize) - 1.5) < 0.005
      );
    if (prop === 'transition-duration') return ['200ms', '0.2s'].includes(s.transitionDuration);
    if (prop === '--sudut')
      return (
        s.getPropertyValue(prop).trim() === '18px' &&
        read('button').borderRadius === '18px' &&
        read('article').borderRadius === '18px'
      );
    if (prop === '--aksi')
      return (
        read('button').backgroundColor === 'rgb(98, 52, 222)' &&
        read('strong').color === 'rgb(98, 52, 222)' &&
        s.getPropertyValue(prop).trim().toLowerCase() === goal
      );
    if (s.getPropertyValue(prop).trim().toLowerCase() === goal) return true;
    if (goal[0] === '#')
      goal =
        'rgb(' +
        goal
          .slice(1)
          .match(/../g)
          .map((v) => parseInt(v, 16))
          .join(', ') +
        ')';
    return s.getPropertyValue(prop) === goal;
  });
}
function playground(name, origin) {
  const l = labs.find((item) => item.id === (name || state.lastLab)) || labs[0],
    free = l.id === 'bebas',
    from = /^\d+$/.test(origin) ? lessons[origin] : null;
  const finishable = labs.filter((x) => x.controls.length);
  title('Playground CSS');
  let draft = state.drafts[l.id] || { css: l.start, html: l.html },
    mode = 'css',
    sample = false,
    ready = false,
    lastHTML;
  state.lastLab = l.id;
  save();
  main.innerHTML = `${from ? `<div class="crumb"><a href="#materi/${from.id}">Kembali ke materi</a> / ${from.title}</div>` : ''}
 <div class="between labtop"><h1>Playground CSS</h1><label class="pick"><select id="labs" aria-label="Pilih latihan">${labs.map((v) => `<option value="${v.id}" ${l === v ? 'selected' : ''}>${state.labs.includes(v.id) ? '✓ ' : ''}${v.title}</option>`).join('')}</select>${icon('down', 16)}</label></div>
 <section class="challenge"><div><strong>${free ? 'Eksperimen bebas' : state.labs.includes(l.id) ? 'Pernah selesai' : 'Tantangan'}</strong><p>${l.task}</p></div>${free ? '' : `<div class="actions"><button class="btn alt slim" id="hint">Petunjuk</button><button class="btn slim primary" id="test">${icon('check', 17)}Cek hasil</button></div>`}</section>
 <div id="targets" class="goals" aria-label="Syarat latihan"></div><div id="feedback" role="status"></div>
 <div class="workbench">
 <section class="labbox editbox"><div class="between labhead"><div class="edittabs"><button aria-pressed="true" data-tab="css">CSS</button><button data-tab="html" aria-pressed="false">HTML</button>${!free ? ' <button data-tab="visual" aria-pressed="false">' + icon('sliders', 16) + 'Visual</button>' : ''}</div><div class="tools">${buttonIcon('copy', 'Salin kode', 'id="copy"', 18)}${buttonIcon('reset', 'Atur ulang', 'id="reset"', 18)}</div></div>
 <div class="editor"><pre id="lines" aria-hidden="true"></pre><textarea id="code" aria-label="Editor CSS" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off"></textarea></div>
 <div id="visual" hidden>${l.controls.map(([sel, prop, label, type, goal], n) => `<label class="rowcontrol"><span>${label}<code>${prop}</code></span><span>${Array.isArray(type) ? `<select data-control="${n}">${type.map((v) => `<option>${v}</option>`).join('')}</select>` : type === 'color' ? `<input type="color" data-control="${n}"><input type="text" aria-label="Kode warna ${label}" maxlength="7" class="hexcode" data-hex="${n}" spellcheck="false">` : `<input type="range" min="0" max="${prop.includes('width') ? 12 : 64}" data-control="${n}"><output></output>`}</span></label>`).join('')}<p>Perubahan visual langsung ditulis ke CSS.</p></div>
 <div class="labfoot" id="editnote"></div></section>
 <section class="labbox"><div class="between labhead"><b>${icon('eye', 19)}Pratinjau</b><label class="pick"><select id="size" aria-label="Lebar pratinjau"><option value="100%">Otomatis</option><option>320px</option><option>480px</option><option>640px</option><option>960px</option></select>${icon('down', 16)}</label></div>
 <div class="stage"><iframe sandbox="allow-same-origin" title="Hasil latihan CSS" referrerpolicy="no-referrer"></iframe></div>
 <div class="labfoot"><span id="ratio">Diperbarui langsung</span>${free ? '' : `<button id="sample">Lihat contoh</button>`}</div></section></div>
 <div class="lab-actions">${free ? '' : `<button class="btn alt slim" id="fork">${icon('code', 17)}Edit HTML &amp; CSS</button>`}<button class="btn alt slim" id="export">${icon('download', 17)}Unduh hasil HTML</button><a class="btn alt slim" href="#eksplorasi/studio">${icon('sliders', 17)}Studio gaya</a></div>
 <div class="between lablinks"><span>${state.labs.length} dari ${finishable.length} latihan selesai</span>${!free ? `<a class="btn alt slim" href="#playground/${labs[(labs.indexOf(l) + 1) % labs.length].id}">${l === finishable.at(-1) ? 'Eksperimen bebas' : 'Latihan berikutnya'}</a>` : `<a href="#playground/kartu" class="btn alt slim">Latihan pertama</a>`}</div>`;
  const editor = $('#code'),
    frame = $('iframe'),
    note = $('#editnote'),
    feedback = $('#feedback'),
    lines = $('#lines');
  const controls = $$('[data-control]');
  function targets(tests = []) {
    const labels = l.id === 'warna' ? ['Rasio minimal 4,5 ∶ 1'] : l.controls.map((c) => c[2]);
    $('#targets').innerHTML = labels
      .map(
        (name, i) =>
          `<span class="criteria ${tests[i] === undefined ? '' : tests[i] ? 'hit' : 'miss'}">${icon(tests[i] === undefined ? 'circle' : tests[i] ? 'done' : 'close', 16)}<span class="sr">${tests[i] === undefined ? 'Target' : tests[i] ? 'Tercapai' : 'Belum tercapai'}</span>${name}</span>`,
      )
      .join('');
  }
  targets();
  if (!free) $('#fork').onclick = () => openFree(draft.css, l.html);
  $('#export').onclick = () => {
    // The download carries the same restrictive policy as the preview. Keep user CSS inside its style element.
    const doc = new DOMParser().parseFromString(frame.srcdoc, 'text/html');
    doc.getElementById('live').textContent = draft.css.replace(/<(?=\/style)/gi, '\\3C ');
    if (free) doc.getElementById('root').innerHTML = cleanMarkup(draft.html);
    doc.title = l.title + ' · RuangUI';
    const viewport = doc.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1';
    doc.head.append(viewport);
    downloadFile(
      'ruangui-' + l.id + '.html',
      '<!doctype html>\n' + doc.documentElement.outerHTML,
      'text/html;charset=utf-8',
    );
  };
  $('#labs').onchange = (e) => (location.hash = 'playground/' + e.target.value);
  $('#size').onchange = (e) => (frame.style.width = e.target.value);
  function fillFrame() {
    if (!ready) return;
    const doc = frame.contentDocument;
    if (free && lastHTML !== draft.html) {
      doc.querySelector('#root').innerHTML = cleanMarkup(draft.html);
      lastHTML = draft.html;
    }
    doc.getElementById('live').textContent = sample ? solution(l) : draft.css;
    if (l.id === 'warna') {
      const ratio = contrast(doc.defaultView.getComputedStyle(doc.querySelector('.contoh')));
      $('#ratio').textContent = isFinite(ratio)
        ? 'Kontras ' +
          ratio.toFixed(3).replace('.', ',') +
          ' ∶ 1' +
          (ratio >= 4.5 ? ' · Lolos AA' : ' · Di bawah AA')
        : 'Gunakan warna solid sRGB';
    } else $('#ratio').textContent = sample ? 'Contoh solusi' : 'Diperbarui langsung';
    if ($('#sample')) {
      $('#sample').textContent = sample ? 'Lihat punyaku' : 'Lihat contoh';
      $('#sample').setAttribute('aria-pressed', String(sample));
    }
  }
  frame.onload = () => {
    if (!frame.contentDocument?.getElementById('live')) return;
    ready = true;
    fillFrame();
  };
  frame.srcdoc = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><style>*{box-sizing:border-box}body{margin:0;color:#231d3c;font:16px/1.52 system-ui,sans-serif;overflow-wrap:anywhere}#root{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:22px}button{border:0;color:inherit;font:inherit;font-weight:600}h2{line-height:1.3}</style><style id="live"></style></head><body><div id="root">${free ? '' : l.html}</div></body></html>`;
  function nums() {
    lines.textContent = editor.value
      .split('\n')
      .map((_, i) => i + 1)
      .join('\n');
    lines.scrollTop = editor.scrollTop;
  }
  editor.onscroll = () => {
    lines.scrollTop = editor.scrollTop;
  };
  function sync() {
    $$('.edittabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === mode));
    $('.editor').hidden = mode === 'visual';
    $('#visual').hidden = mode !== 'visual';
    if (mode === 'visual') {
      controls.forEach((el, i) => {
        const val = field(draft.css, l.controls[i]);
        el.value = el.type === 'range' ? parseFloat(val) : val;
        if (el.type === 'color') el.nextElementSibling.value = val;
        else if (el.nextElementSibling) el.nextElementSibling.textContent = val || '–';
      });
    } else {
      editor.readOnly = !free && mode === 'html';
      editor.value = mode === 'html' ? draft.html : draft.css;
      editor.setAttribute('aria-label', 'Editor ' + mode.toUpperCase());
      nums();
    }
    note.textContent =
      !free && mode === 'html'
        ? 'HTML contoh · hanya baca'
        : persistent
          ? 'Tersimpan otomatis di browser ini'
          : 'Hanya tersimpan selama sesi ini';
  }
  function changed() {
    sample = false;
    state.drafts[l.id] = draft;
    save();
    feedback.innerHTML = '';
    targets();
    if (!free) $('.challenge strong').textContent = 'Tantangan';
    if (!persistent) note.textContent = 'Belum tersimpan di browser ini';
    fillFrame();
  }
  controls.forEach(
    (el, n) =>
      (el.oninput = () => {
        const c = l.controls[n],
          v = el.value + (el.type === 'range' ? 'px' : '');
        const next = field(draft.css, c, v);
        if (field(next, c) !== v) {
          toast('Selektor tidak ditemukan. Periksa CSS atau atur ulang.');
          sync();
          return;
        }
        draft.css = next;
        if (el.type === 'color') el.nextElementSibling.value = v;
        else if (el.nextElementSibling) el.nextElementSibling.textContent = v;
        changed();
      }),
  );
  $$('[data-hex]').forEach((hex) => {
    hex.oninput = () => {
      const input = controls[+hex.dataset.hex],
        value = hex.value.replace(/^#/, '');
      if (/^[\da-f]{6}$/i.test(value)) {
        input.value = '#' + value;
        input.oninput();
        hex.removeAttribute('aria-invalid');
      } else hex.setAttribute('aria-invalid', 'true');
    };
    hex.onblur = () => {
      if (hex.hasAttribute('aria-invalid')) {
        hex.value = field(draft.css, l.controls[hex.dataset.hex]);
        hex.removeAttribute('aria-invalid');
        toast('Gunakan kode warna enam digit, misalnya #7040ed.');
      }
    };
  });
  editor.oninput = () => {
    draft[mode] = editor.value;
    nums();
    changed();
  };
  $$('.edittabs button').forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.tab;
        sync();
      }),
  );
  $('#copy').onclick = () => copyIt(mode === 'html' ? draft.html : draft.css);
  $('#reset').onclick = () => {
    show(
      'Atur ulang latihan?',
      `<p>Perubahan kode ${l.title} akan diganti dengan kode awal. Progres selesai tetap tersimpan.</p><div class="actions"><button class="btn alt slim" id="cancel">Batal</button><button class="btn primary slim" id="yes">Atur ulang</button></div>`,
    );
    $('#cancel').onclick = () => pop.close();
    $('#yes').onclick = () => {
      draft = { css: l.start, html: l.html };
      changed();
      sync();
      pop.close();
    };
  };
  if (!free) {
    $('#sample').onclick = () => {
      sample = !sample;
      fillFrame();
      $('#sample').setAttribute('aria-pressed', String(sample));
    };
    $('#hint').onclick = () =>
      show(
        'Petunjuk',
        `<p>${l.hint}</p><details><summary>Lihat solusi CSS</summary><pre>${escapeText(solution(l))}</pre></details>`,
      );
    $('#test').onclick = () => {
      if (!ready) {
        feedback.textContent = 'Pratinjau sedang dimuat. Coba beberapa saat lagi.';
        return;
      }
      sample = false;
      fillFrame();
      const result = checkLab(l, frame),
        ok = result.every(Boolean);
      targets(result);
      $('.challenge strong').textContent = ok ? 'Tantangan selesai' : 'Tantangan';
      const missing = l.controls
        .filter((c, i) => !result[i])
        .map((c) => c[2] + ' (' + c[1] + ')')
        .join(', ');
      feedback.className = ok ? 'pass' : 'fail';
      feedback.textContent = ok
        ? 'Berhasil! Semua target latihan terpenuhi.'
        : l.id === 'warna'
          ? 'Kontras belum cukup. Coba ubah warna teks atau latar solid.'
          : 'Periksa kembali ' + missing + '.';
      if (ok && !state.labs.includes(l.id)) {
        state.labs.push(l.id);
        save();
        $('.challenge strong').textContent = 'Tantangan selesai';
        $('.lablinks span').textContent =
          state.labs.length + ' dari ' + finishable.length + ' latihan selesai';
        $('#labs').selectedOptions[0].textContent = '✓ ' + l.title;
      }
    };
  }
  sync();
  cleanup = () => {
    frame.onload = null;
  };
}
