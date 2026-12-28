const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const main = $('main'),
  pop = $('#pop');
const escapeText = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const buttonIcon = (name, title, attr = '', size = 20) =>
  `<button type="button" class="iconbtn" aria-label="${title}" title="${title}" ${attr}>${icon(name, size)}</button>`;
const brand = `<a class="brand" href="#belajar" aria-label="RuangUI, beranda"><img src="assets/logo.svg" alt="">RuangUI</a>`;
const nav = [
  ['belajar', 'book', 'Belajar'],
  ['eksplorasi', 'compass', 'Eksplorasi'],
  ['playground', 'code', 'Playground'],
  ['ujian', 'trophy', 'Ujian'],
  ['glosarium', 'books', 'Pustaka'],
];
let cat = 'Semua',
  savedOnly = false,
  toastTimer,
  previous = '',
  cleanup = () => {},
  persistent = true;
let state = readProgress({});
try {
  state = readProgress(JSON.parse(localStorage.getItem('ruangui-data')));
} catch {
  persistent = false;
}
function save() {
  if (cloud.member) {
    queueStudy();
    return;
  }
  try {
    localStorage.setItem('ruangui-data', JSON.stringify(state));
    persistent = true;
  } catch {
    persistent = false;
    toast('Penyimpanan browser tidak tersedia. Progres hanya berlaku selama sesi ini.');
  }
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2900);
}
async function copyIt(str) {
  try {
    await navigator.clipboard.writeText(str);
    toast('Berhasil disalin');
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = str;
    (pop.open ? pop : document.body).append(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    el.remove();
    if (ok) {
      toast('Berhasil disalin');
      return true;
    } else show('Salin teks', `<textarea readonly class="manual">${escapeText(str)}</textarea>`);
  }
}
function show(title, html, cls = '') {
  pop.className = cls;
  pop.setAttribute('aria-label', title);
  pop.innerHTML = `<div class="between"><h2>${title}</h2>${buttonIcon('close', 'Tutup', 'data-close')}</div>${html}`;
  if (!pop.open) pop.showModal();
  $('[data-close]', pop).onclick = () => pop.close();
  pop.scrollTop = 0;
}
pop.onclick = (e) => {
  if (e.target === pop) {
    let b = pop.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      pop.close();
  }
  if (e.target.closest('a')) pop.close();
};
const completed = (i) => state.passed.includes(i),
  countMod = (i) => state.passed.filter((n) => Math.floor(n / 3) === i).length;
function resume() {
  return !completed(state.last) ? state.last : (lessons.find((l) => !completed(l.id))?.id ?? 0);
}
function progress() {
  return `<div class="progress"><span><strong>${state.passed.length}</strong> dari ${lessons.length} materi selesai</span><progress value="${state.passed.length}" max="${lessons.length}" aria-label="Progres belajar"></progress></div>`;
}
function header(tab) {
  const dark = document.documentElement.dataset.mode === 'gelap';
  $('header').innerHTML =
    `<div class="wrap topbar">${brand}<nav aria-label="Navigasi utama">${nav.map(([slug, ico, txt]) => `<a href="#${slug}" ${slug === tab ? 'aria-current="page"' : ''}>${icon(ico)}${txt}</a>`).join('')}</nav><div class="tools">${buttonIcon('search', 'Cari materi (Ctrl K)', 'id="search"', 22)}${buttonIcon(dark ? 'sun' : 'moon', dark ? 'Gunakan tema terang' : 'Gunakan tema gelap', 'id="mode"', 21)}<i></i>${cloud.member ? '' : `<a class="joinLink" href="#akun">${cloudReady ? 'Masuk' : 'Akun'}</a>`}<button class="avatar" id="profil" aria-label="Progres belajarku">${cloud.member ? '<span class="avatarLetter">' + escapeText(cloud.member.handle[0].toUpperCase()) + '</span>' : '<img src="assets/avatar.svg" alt="">'}</button></div></div>`;
  $('#search').onclick = searchAll;
  $('#profil').onclick = profile;
  $('#mode').onclick = () => {
    let mode = dark ? 'terang' : 'gelap';
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem('ruangui-mode', mode);
    } catch {}
    header(tab);
    $('#mode').focus();
  };
  $('footer').innerHTML =
    `${brand}<span>Diadaptasi dari Panduan Visual UI & Frontend untuk Torrayz.</span><a href="#peringkat">Peringkat</a><a href="#referensi">Sumber belajar</a>`;
}
function profile() {
  show(
    'Progres belajarku',
    `${accountLinks()}${progress()}<p>${state.labs.length} dari ${labs.filter((x) => x.controls.length).length} latihan CSS selesai. <span data-cloud-state>${syncMessage()}</span></p><div class="jump"><a href="#ujian">${state.exam.history.length} hasil ujian</a><a href="#eksplorasi/lab/audit">${state.lab.audit.length}/5 perbaikan UX</a><a href="#eksplorasi/lab/flex">${state.lab.flex.length}/6 Flexbox</a><a href="#eksplorasi/pilih">${Object.keys(state.answers).length}/${cases.length} kasus</a><a href="#eksplorasi/kartu">${state.known.length}/${terms.length} istilah</a></div><div class="exporttools"><button class="btn alt slim" id="backup">${icon('download', 16)}Unduh progres</button><button class="btn alt slim" id="restoreFile">Pulihkan progres</button><input type="file" id="chooseFile" accept=".json,application/json"></div><div class="results">${modules.map(([name], i) => `<a href="#materi/${pending(i)}"><img alt="" src="assets/m${i}.svg" style="background:${modules[i][3]}"><b>${name}</b><small>${countMod(i)} / 3</small></a>`).join('')}</div><button class="btn primary" id="saved">${icon('mark', 17)}Tersimpan (${state.saved.length})</button>`,
  );
  bindStudy();
  $('#saved').onclick = () => {
    pop.close();
    savedOnly = true;
    cat = 'Semua';
    if (location.hash === '#belajar') {
      home();
      $('.catalog').scrollIntoView({ block: 'start' });
    } else location.hash = 'belajar';
  };
}
const pending = (i) => lessons.slice(i * 3, i * 3 + 3).find((l) => !completed(l.id))?.id ?? 3 * i;
const categories = ['Semua', 'UI/UX', 'CSS', 'Komponen', 'Aksesibilitas', 'Lanjutan'];
const matchCat = (i, c) =>
  c === 'Semua' ||
  (c === 'Lanjutan' && i >= 9) ||
  modules[i][1] === c ||
  (c === 'CSS' && [2, 6, 7, 8, 11, 14].includes(i)) ||
  (c === 'UI/UX' && [1, 4, 5, 11, 13].includes(i)) ||
  (c === 'Aksesibilitas' && [2, 5, 6, 9, 11].includes(i));
function chips(values, current) {
  return `<div class="chips" role="group" aria-label="Kategori">${values.map((v) => `<button data-cat="${v}" aria-pressed="${current === v}">${v}</button>`).join('')}</div>`;
}
function home() {
  title('Belajar UI/UX & CSS');
  main.innerHTML = `<section class="hero"><div class="intro"><h1>Belajar UI/UX & <span>CSS<svg viewBox="0 0 120 14" aria-hidden="true"><path d="M2 10Q60-2 118 7Q119 9 115 10Q61 5 4 14Z" fill="currentColor"/></svg></span></h1><p>Pelajari prinsip desain antarmuka dan langsung praktikkan CSS lewat latihan interaktif di browser.</p>
 <div class="actions"><a class="btn primary" href="#materi/${resume()}">${icon('play', 17)}${state.passed.length === lessons.length ? 'Ulangi materi' : state.visited ? 'Lanjut belajar' : 'Mulai belajar'}</a><a class="btn alt" href="#ujian">${icon('trophy', 20)}${state.exam.current ? 'Lanjutkan ujian' : 'Coba ujian'}</a></div></div><a class="heroart" href="#eksplorasi/pilih" aria-label="Coba tantangan Pilih desain"><img src="assets/kawan.svg" alt=""><span>Coba Pilih desain</span></a></section>
 <section class="catalog"><div class="between heading"><h2>Modul belajar</h2>${progress()}</div><div class="between filters">${chips(categories, cat)}
 <div class="views"><button id="fav" aria-pressed="${savedOnly}">${icon('mark', 17, savedOnly)}Tersimpan</button><div class="switch">${buttonIcon('grid', 'Tampilan grid', 'data-layout="grid"', 18)}${buttonIcon('list', 'Tampilan daftar', 'data-layout="list"', 19)}</div></div></div><div id="cards"></div></section>
 <section class="discover">${icon('trophy', 35)}<div><h3>Siap menguji pemahamanmu?</h3><p>Uji lima topik dan pelajari pembahasan dari jawabanmu.</p></div><a href="#ujian" class="btn primary">${state.exam.current ? 'Lanjutkan ujian' : 'Pilih ujian'}</a></section>`;
  $$('[data-cat]').forEach(
    (b) =>
      (b.onclick = () => {
        cat = b.dataset.cat;
        savedOnly = false;
        cards();
      }),
  );
  $$('[data-layout]').forEach(
    (b) =>
      (b.onclick = () => {
        state.layout = b.dataset.layout;
        save();
        cards();
      }),
  );
  $('#fav').onclick = () => {
    savedOnly = !savedOnly;
    cat = 'Semua';
    cards();
  };
  cards();
}
function bookmark(i) {
  const saved = state.saved.includes(i),
    label = (saved ? 'Hapus dari tersimpan' : 'Simpan modul') + ' ' + modules[i][0];
  return `<button class="bookmark" aria-label="${label}" title="${label}" data-mark="${i}" aria-pressed="${saved}">${icon('mark', 18, saved)}</button>`;
}
function bindMarks() {
  $$('[data-mark]').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.mark,
          was = state.saved.includes(i);
        state.saved = was ? state.saved.filter((x) => x !== i) : [...state.saved, i];
        save();
        toast(was ? 'Modul dihapus dari tersimpan' : 'Modul disimpan');
        if ($('#cards')) cards();
        else {
          b.outerHTML = bookmark(i);
          bindMarks();
        }
        ($('[data-mark="' + i + '"]') || $('#fav'))?.focus({ preventScroll: true });
      }),
  );
}
function cards() {
  $$('[data-layout]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.layout === state.layout));
  $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat && !savedOnly));
  $('#fav').setAttribute('aria-pressed', savedOnly);
  $('#fav').innerHTML = icon('mark', 17, savedOnly) + 'Tersimpan';
  const box = $('#cards');
  box.className = 'cards ' + state.layout;
  box.innerHTML =
    modules
      .map(([name, group, min, bg, desc], i) => {
        if (!matchCat(i, cat) || (savedOnly && !state.saved.includes(i))) return '';
        const n = countMod(i);
        return `<article class="mod"><a href="#materi/${pending(i)}"><div class="cover" style="background-color:${bg}"><img alt="" src="assets/m${i}.svg"></div><div class="info"><h3>${name}</h3><p>${desc}</p>
 <div class="meta"><span>${icon('book', 16)}3 materi</span><i></i><span>${icon('clock', 16)}${min} menit</span><i></i><span>${icon('bars', 16)}${i < 5 ? 'Pemula' : i < 9 ? 'Menengah' : 'Lanjutan'}</span></div>
 ${n ? `<div class="done">${icon(n === 3 ? 'done' : 'chart', 15)}${n === 3 ? 'Selesai' : n + ' dari 3 selesai'}</div>` : ''}</div></a>${bookmark(i)}</article>`;
      })
      .join('') ||
    `<div class="empty">${icon('mark', 34)}<h3>Belum ada modul tersimpan</h3><p>Tekan ikon penanda pada modul yang ingin kamu pelajari nanti.</p><button class="btn alt" id="clear">Lihat semua modul</button></div>`;
  if ($('#clear'))
    $('#clear').onclick = () => {
      savedOnly = false;
      cat = 'Semua';
      cards();
    };
  bindMarks();
}
function examplePanel(l) {
  if (l.example)
    return `<details class="guide" open><summary>Contoh penerapan</summary><pre>${escapeText(l.example)}</pre><button class="btn alt slim" id="snippet">${icon('copy', 16)}Salin contoh</button></details>`;
  const lab = labs.find((x) => x.id === l.lab);
  return `<details class="guide"><summary>Contoh CSS · ${lab.title}</summary><p>Perhatikan ${lab.controls.map((c) => ' <code>' + c[1] + '</code>').join(', ')}. Ubah satu nilai di Playground dan amati pengaruhnya.</p><pre>${escapeText(solution(lab))}</pre><button class="btn alt slim" id="snippet">${icon('copy', 16)}Salin CSS</button></details>`;
}
const refLink = (r) =>
  `<a href="${escapeText(r.url)}" target="_blank" rel="noopener noreferrer" class="source"><span>${r.org}</span>${r.title} ${icon('link', 16)}</a>`;
function readLesson(id) {
  const l = lessons[id],
    i = Math.floor(id / 3);
  state.visited = true;
  state.last = id;
  save();
  title(l.title);
  const isLast = id === lessons.length - 1;
  const testTopic =
    id >= 42
      ? 4
      : id >= 39 || i === 7
        ? 3
        : id >= 36 || i === 3 || i === 8
          ? 2
          : [1, 2, 9].includes(i)
            ? 1
            : 0;
  const labRoute = id >= 42 ? 'performa' : id >= 39 ? 'audit' : id >= 36 || i === 1 ? 'flex' : '';
  const labLabel = { performa: 'Simulator performa', audit: 'Bedah formulir', flex: 'Susun Flexbox' }[
    labRoute
  ];
  const compareLesson = [0, 2, 13, 15, 16, 17, 18, 19, 23, 26, 30, 31, 32, 34, 35].includes(id);
  main.innerHTML = `<div class="crumb"><a href="#belajar">Semua modul</a><span>/</span>${modules[i][0]}</div><div class="reader">
 <aside><div class="cover" style="background-color:${modules[i][3]}"><img alt="" src="assets/m${i}.svg">${bookmark(i)}</div><h3>${modules[i][0]}</h3>
 <div class="outline">${lessons
   .slice(i * 3, i * 3 + 3)
   .map(
     (item) =>
       `<a href="#materi/${item.id}" data-id="${item.id}" ${item.id === id ? 'aria-current="page"' : ''}>${icon(completed(item.id) ? 'done' : 'circle', 18)}${item.title}</a>`,
   )
   .join('')}</div></aside>
 <article class="article"><div class="sub">Materi ${(id % 3) + 1} dari 3</div><h1>${l.title}</h1><p>${escapeText(l.intro)}</p>
 ${l.board ? `<figure><button class="diagram" aria-label="Perbesar ilustrasi"><img src="assets/papan/${l.board}.png" alt="${boards[l.board - 1]}"><span>${icon('zoom')}</span></button><figcaption>${boards[l.board - 1]}</figcaption></figure>` : ''}
 <p>${escapeText(l.detail)}</p>${examplePanel(l)}<details><summary>${id === 26 ? 'Templat brief siap pakai' : 'Contoh brief desain'}</summary><p>${escapeText(briefs[l.brief])}</p><button class="btn alt slim" id="copyBrief">${icon('copy', 16)}Salin brief</button></details>
 <div class="practice"><h3>${icon('code', 22)}Coba sendiri</h3><p>${escapeText(l.practice)}</p><div class="actions"><a class="btn primary slim" href="#playground/${l.lab}/${id}">Latihan di Playground</a><a class="try-link" href="#eksplorasi/${labRoute ? 'lab/' + labRoute : compareLesson ? 'pilih' : 'studio'}">${icon('compass', 17)}${labLabel || (compareLesson ? 'Bandingkan desain' : 'Coba Studio gaya')}</a></div></div>
 <details class="journal"><summary>Catatan latihan${state.notes[id] ? ' · tersimpan' : ''}</summary><label for="note">${id === 26 ? 'Tulis brief tugas akhir di sini. Jelaskan satu alur, perilaku saat gagal, dan cara menguji hasilnya.' : 'Apa yang kamu ubah? Jelaskan dampaknya bagi pengguna dan bagaimana kamu akan mengujinya.'}</label><textarea id="note" placeholder="Tulis hasil pengamatanmu…" rows="5"></textarea><div class="between"><small id="noteStatus">Tersimpan otomatis di browser ini</small><button class="btn alt slim" id="copyNote">Salin</button></div></details>
 <section class="quiz"><div class="sub">Kuis singkat</div><h3>${escapeText(l.question)}</h3><div class="options">${l.options.map((opt, n) => `<button data-choice="${n}">${icon('circle', 19)}${escapeText(opt)}</button>`).join('')}</div><div class="answer" role="status"></div><a href="#ujian/topik/${testTopic}" class="try-link moreTest">${icon('trophy', 17)}Ujian · ${examTopics[testTopic]}</a></section>
 <h3>Bacaan terkait</h3><div class="related">${l.refs.map((k) => refLink(sources.find((s) => s.id === k))).join('')}</div>
 <div class="pager">${id ? `<a class="btn alt slim" href="#materi/${id - 1}">Sebelumnya</a>` : '<span></span>'}<a class="btn primary slim" href="${isLast ? '#belajar' : '#materi/' + (id + 1)}">${isLast ? 'Semua modul' : id % 3 === 2 ? 'Modul berikutnya' : 'Materi berikutnya'}</a></div></article></div>`;
  bindMarks();
  if ($('.diagram'))
    $('.diagram').onclick = () =>
      show(
        l.title,
        `<img class="zoomed" src="assets/papan/${l.board}.png" alt="${boards[l.board - 1]}">`,
        'wide',
      );
  $('#snippet').onclick = () => copyIt(l.example || solution(labs.find((x) => x.id === l.lab)));
  $('#copyBrief').onclick = () => copyIt(briefs[l.brief]);
  const note = $('#note');
  note.value = state.notes[id] || '';
  note.oninput = () => {
    state.notes[id] = note.value;
    save();
    $('.journal summary').textContent =
      'Catatan latihan' + (note.value && persistent ? ' · tersimpan' : '');
    $('#noteStatus').textContent = persistent
      ? 'Tersimpan otomatis di browser ini'
      : 'Hanya tersimpan selama sesi ini';
  };
  $('#copyNote').onclick = () => (note.value ? copyIt(note.value) : note.focus());
  function answer(n) {
    const right = n === l.answer;
    $$('[data-choice]').forEach((b, k) => {
      b.setAttribute('aria-pressed', String(k === n));
      b.className = k !== n ? '' : right ? 'yes' : 'no';
      b.innerHTML = icon(k !== n ? 'circle' : right ? 'done' : 'close', 19) + escapeText(l.options[k]);
    });
    if (right && !completed(id)) {
      state.passed.push(id);
      save();
      $('.outline [aria-current] svg').outerHTML = icon('done', 18);
    }
    $('.answer').innerHTML =
      `<b>${right ? 'Benar! Materi selesai.' : 'Belum tepat. Coba lagi.'}</b> ${l.why}`;
    if (state.passed.length === lessons.length && right)
      $('.answer').innerHTML += '<p>Selamat, kamu sudah menyelesaikan semua materi RuangUI!</p>';
  }
  $$('[data-choice]').forEach((b) => (b.onclick = () => answer(+b.dataset.choice)));
  if (completed(id)) answer(l.answer);
}

function searchInput(ph) {
  return `<label class="query">${icon('search', 21)}<input type="search" aria-label="${ph}" placeholder="${ph}" autocomplete="off"></label>`;
}
function normalized(s) {
  return s.trim().toLowerCase().replace(/[-\s]/g, '');
}
function searchAll() {
  show(
    'Pencarian',
    searchInput('Cari materi, latihan, atau istilah…') + '<div class="results"></div>',
    'find',
  );
  const q = $('input', pop);
  q.focus();
  const links = [
    ['Peringkat mingguan', 'Kompetisi', '#peringkat', 'leaderboard tantangan poin'],
    ['Akun belajar', 'Profil', '#akun', 'masuk google nama samaran sinkronisasi'],
    ['Ujian dan tantangan harian', 'Ujian', '#ujian', 'soal latihan pertanyaan ujian tes'],
    ['Susun Flexbox', 'Lab', '#eksplorasi/lab/flex', 'game puzzle flex arah'],
    ['Bedah formulir', 'Lab', '#eksplorasi/lab/audit', 'audit aksesibilitas'],
    ['Simulator Core Web Vitals', 'Lab', '#eksplorasi/lab/performa', 'LCP INP CLS performa web'],
    ...examTopics.map((t, i) => ['Ujian ' + t, 'Ujian', '#ujian/topik/' + i, t]),
    ...exploreModes.map(([k, t]) => [
      t,
      'Eksplorasi',
      '#eksplorasi/' + k,
      'permainan studio desain latihan interaktif',
    ]),
    ...lessons.map((l) => [
      l.title,
      'Materi',
      '#materi/' + l.id,
      modules[Math.floor(l.id / 3)][0] + ' ' + l.intro + ' ' + l.detail,
    ]),
    ...labs.map((l) => [l.title, 'Playground', '#playground/' + l.id, l.start]),
    ...terms.map(([t, d]) => [t, 'Glosarium', '#glosarium/' + encodeURIComponent(t), d]),
    ...sources.map((r) => [r.org + ' · ' + r.title, 'Referensi', r.url, r.desc]),
  ];
  q.oninput = () => {
    let key = normalized(q.value);
    let matches = key
      ? links
          .filter(([t, , , d]) => normalized(t + d).includes(key))
          .sort(
            (a, b) => Number(normalized(b[0]).includes(key)) - Number(normalized(a[0]).includes(key)),
          )
      : links.slice(0, 5);
    $('.results', pop).innerHTML =
      (!key ? '<p>Mulai dari sini</p>' : '') +
        matches
          .map(
            ([t, type, url]) =>
              `<a href="${url}" ${url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}><b>${t}</b><small>${type}</small></a>`,
          )
          .join('') || '<p>Hasil tidak ditemukan. Coba kata lain.</p>';
  };
  q.oninput();
  q.onkeydown = (e) => {
    if (e.key === 'Enter') $('.results a', pop)?.click();
  };
}
function library(gloss, preset) {
  const heading = gloss ? 'Glosarium' : 'Referensi';
  title(heading);
  let filter = 'Semua';
  main.innerHTML = `<section class="library"><div class="exnav libraryTabs"><a href="#glosarium" ${gloss ? 'aria-current="page"' : ''}>${icon('dictionary', 17)}Glosarium</a><a href="#referensi" ${gloss ? '' : 'aria-current="page"'}>${icon('books', 17)}Referensi</a></div><div class="study-head"><h1>${heading}</h1>${gloss ? `<a class="flashlink" href="#eksplorasi/kartu">${icon('layers', 18)}Latihan kartu</a>` : ''}</div><p>${gloss ? `Temukan arti ${terms.length} istilah UI/UX dan CSS beserta materi terkait.` : `Jelajahi ${sources.length} sumber belajar, dokumentasi, dan latihan pilihan.`}</p>
 ${searchInput(gloss ? 'Cari istilah atau arti…' : 'Cari topik atau penerbit…')}
 ${gloss ? '' : chips(['Semua', 'UI/UX', 'CSS', 'Aksesibilitas', 'Latihan'], filter)}
 <div class="total" role="status"></div><div id="items"></div></section>`;
  const input = $('.query input');
  if (preset) input.value = preset;
  function draw() {
    let key = normalized(input.value);
    const rows = gloss
      ? terms.filter(([t, d]) => normalized(t + ' ' + d).includes(key))
      : sources.filter(
          (r) =>
            (filter === 'Semua' || r.category === filter) &&
            normalized(r.title + r.desc + r.org).includes(key),
        );
    $('.total').textContent = rows.length + (gloss ? ' istilah' : ' sumber');
    $('#items').innerHTML =
      rows
        .map((r) =>
          gloss
            ? `<article><h3>${r[0]}</h3><p>${r[1]}</p><a href="#materi/${r[2]}">${icon('book', 17)}${lessons[r[2]].title}</a></article>`
            : `<article><small>${r.category}</small><h3>${r.title}</h3><p>${r.desc}</p><a href="${escapeText(r.url)}" target="_blank" rel="noopener noreferrer">${icon('link', 17)}${r.org}</a></article>`,
        )
        .join('') || '<div class="empty">Tidak ada hasil yang cocok. Coba topik lain.</div>';
    $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', filter === b.dataset.cat));
  }
  $$('[data-cat]').forEach(
    (b) =>
      (b.onclick = () => {
        filter = b.dataset.cat;
        draw();
      }),
  );
  input.oninput = draw;
  draw();
}
function title(txt) {
  document.title = txt + ' · RuangUI';
}
function route() {
  if (cloud.starting) return;
  cleanup();
  cleanup = () => {};
  pop.close();
  let [page, part, origin] = location.hash.slice(1).split('/');
  let tab = nav.some(([n]) => n === page) ? page : 'belajar';
  if (page === 'referensi') tab = 'glosarium';
  if (page === 'peringkat') tab = 'ujian';
  header(tab);
  main.className = 'wrap ' + tab;
  if (['akun', 'admin', 'peringkat'].includes(page)) authScreen(page);
  else if (page === 'materi' && part && lessons[Number(part)]) readLesson(+part);
  else if (page === 'ujian') examPage(part, origin);
  else if (page === 'eksplorasi') explore(part, origin);
  else if (page === 'playground') playground(part, origin);
  else if (page === 'referensi' || page === 'glosarium') {
    let q = '';
    try {
      q = decodeURIComponent(part || '');
    } catch {}
    library(page === 'glosarium', q);
  } else home();
  window.scrollTo(0, 0);
  if (previous) main.focus({ preventScroll: true });
  if (page === 'materi' && previous.startsWith('#playground/') && previous.endsWith('/' + part))
    $('.practice')?.scrollIntoView?.({ block: 'start' });
  previous = location.hash || 'home';
}
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchAll();
  }
});
window.addEventListener('hashchange', route);
startAccount();
