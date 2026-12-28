const { JSDOM } = require('jsdom'),
  fs = require('fs'),
  assert = require('node:assert/strict'),
  postcss = require('postcss');
const base = require('node:path').resolve(__dirname, '..') + '/',
  file = (n) => fs.readFileSync(base + n, 'utf8');
const dom = new JSDOM(file('index.html'), {
  url: 'https://ruangui.example',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
});
const { window: w } = dom,
  d = w.document;
w.scrollTo = () => {};
w.HTMLElement.prototype.scrollIntoView = () => {};
w.matchMedia = () => ({ matches: false });
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
const script = [...d.scripts]
  .map((tag) => file(tag.getAttribute('src') || 'index.html'))
  .slice(1)
  .join('\n');
w.eval(
  script +
    '\nwindow.api={lessons,modules,labs,sources,terms,briefs,cleanMarkup,contrast,checkLab,state,route,solution,field,searchAll,readProgress,cases,downloaded:()=>window.lastFile};downloadFile=(filename,text)=>{window.lastFile={filename,text}}',
);
const {
  lessons,
  modules,
  labs,
  sources,
  terms,
  briefs,
  cleanMarkup,
  contrast,
  checkLab,
  state,
  route,
  solution,
  field,
  searchAll,
} = w.api;
function q(s) {
  const r = d.querySelector(s);
  assert(r, s);
  return r;
}
function count(s, n) {
  assert.equal(d.querySelectorAll(s).length, n, s);
}
function go(hash) {
  w.history.replaceState({}, '', hash);
  route();
}
function picture() {
  d.querySelectorAll('img').forEach((el) =>
    assert(fs.existsSync(base + el.getAttribute('src')), el.getAttribute('src')),
  );
}
picture();
count('.mod', 15);
q('.bookmark').click();
assert.equal(state.saved.length, 1);
q('#fav').click();
count('.mod', 1);
q('.bookmark').click();
count('.mod', 0);
q('#clear').click();
for (const b of d.querySelectorAll('[data-cat]')) {
  b.click();
  assert(d.querySelectorAll('.mod').length > 0);
}
q('[data-cat="Semua"]').click();
q('[data-layout="list"]').click();
count('.cards.list', 1);
q('#mode').click();
assert.equal(d.documentElement.dataset.mode, 'gelap');
q('#mode').click();
q('#profil').click();
count('.results a', 15);
q('#search').click();
q('dialog input').value = 'kartu';
q('dialog input').oninput();
assert(q('.results a'));
go('#glosarium');
count('#items article', 110);
go('#referensi');
count('#items article', 92);
console.log('Navigation, 15 cards, filters, bookmarks, themes, search, glossary, links OK');
assert.equal(new Set(sources.map((r) => r.url)).size, 92);
assert.equal(new Set(sources.map((r) => r.id)).size, 92);
assert.equal(lessons.length, 45);
for (const l of lessons) {
  assert(labs.some((lab) => lab.id === l.lab));
  assert(briefs[l.brief]);
  assert(
    l.refs.every((ref) => sources.find((s) => s.id === ref)),
    l.refs,
  );
  assert(l.why);
  go('#materi/' + l.id);
  picture();
  q('[data-choice="' + ((l.answer + 1) % 3) + '"]').click();
  assert.equal(state.passed.length, l.id);
  q('[data-choice="' + l.answer + '"]').click();
  assert.equal(state.passed.length, l.id + 1);
  if (l.board) {
    q('.diagram').click();
    picture();
    q('dialog [data-close]').click();
  }
  assert(q('.practice a').href.includes(l.lab));
}
assert.equal(state.passed.length, 45);
assert.equal(new Set(lessons.map((l) => l.board).filter(Boolean)).size, 19);
console.log('All lessons, 45 quizzes, briefs and 19 image boards OK');
assert.equal(contrast({ color: 'rgb(0, 0, 0)', backgroundColor: 'rgb(255, 255, 255)' }), 21);
for (const lab of labs) {
  go('#playground/' + lab.id);
  let frame = q('iframe'),
    fd = frame.contentDocument;
  fd.open();
  fd.write(frame.srcdoc);
  fd.close();
  frame.onload();
  assert.equal(q('#code').value, lab.start);
  q('[data-tab=html]').click();
  assert.equal(q('#code').value, lab.html);
  if (lab.controls.length) {
    q('[data-tab=visual]').click();
    for (const [n, c] of lab.controls.entries()) {
      const el = q('[data-control="' + n + '"]');
      assert(field(lab.start, c), lab.id + '/' + c[1]);
      assert.equal(field(solution(lab), c), c[4]);
      el.value = c[3] === 'px' ? parseInt(c[4]) : c[4];
      el.oninput();
    }
    q('[data-tab=css]').click();
    assert.equal(q('#code').value, solution(lab), lab.id + ' visual');
    assert.equal(fd.getElementById('live').textContent, solution(lab));
    postcss.parse(lab.start);
    postcss.parse(solution(lab));
    if (!['token', 'responsif', 'fluid'].includes(lab.id)) {
      const result = checkLab(lab, frame);
      console.log(lab.id, result);
      assert(result.every(Boolean), lab.id);
    }
    q('#sample').click();
    q('#sample').click();
    q('#hint').click();
    q('dialog [data-close]').click();
    q('#reset').click();
    q('#yes').click();
    assert.equal(q('#code').value, lab.start);
  } else {
    assert.equal(q('#code').readOnly, false);
  }
}
postcss.parse(file('style.css'));
const token = solution(labs.find((l) => l.id === 'token')),
  responsive = solution(labs.find((l) => l.id === 'responsif'));
const parsed = postcss.parse(token);
const vars = {},
  uses = [];
parsed.walkDecls((decl) => {
  if (decl.prop.startsWith('--')) vars[decl.prop] = decl.value;
  else if (decl.value.startsWith('var('))
    uses.push([decl.parent.selector, decl.prop, vars[decl.value.slice(4, -1)]]);
});
assert.deepEqual(uses, [
  ['article', 'border-radius', '18px'],
  ['strong', 'color', '#6234de'],
  ['button', 'background', '#6234de'],
  ['button', 'border-radius', '18px'],
]);
for (const width of [320, 479, 480, 640]) {
  let cols = '';
  postcss.parse(responsive).walkDecls('grid-template-columns', (decl) => {
    const parent = decl.parent.parent;
    if (parent.type === 'root' || Number(parent.params.match(/[0-9]+/)[0]) <= width) cols = decl.value;
  });
  assert.equal(cols, width < 480 ? 'repeat(1, 1fr)' : 'repeat(2, 1fr)');
}
go('#materi/2');
q('#note').value = 'Hasil uji';
q('#note').oninput();
go('#belajar');
go('#materi/2');
assert.equal(q('#note').value, 'Hasil uji');
console.log('Correct token use, media-query rules and saved notes');
assert.equal(cleanMarkup('<p onclick="void(0)">Oke</p><script>no</script>'), '<p>Oke</p>');
console.log('23 templates, visual controls, code, reset, safe HTML, contrast and CSS parse OK'); // Simulasi pembaca dari versi sebelumnya, termasuk nilai rusak atau usang.
const api = w.api;
const migrated = api.readProgress({
  passed: [0, 26, 3, 3, 400, -1, 27.5],
  saved: [8, 10, '0'],
  labs: ['kartu', 'lama'],
  drafts: { kartu: { css: 'p{margin:0}', html: '<script>no</script>' } },
  answers: { 0: 1, 21: 0 },
  style: { size: 100, bg: 'red;display:none' },
  notes: { 1: 'Lama' },
});
assert.deepEqual([...migrated.passed], [0, 26, 3]);
assert.deepEqual([...migrated.saved], [8, 10]);
assert.equal(migrated.drafts.kartu.html, labs[0].html);
assert.equal(migrated.notes[1], 'Lama');
assert.notEqual(migrated.style.size, 100);
assert.equal(Object.keys(migrated.answers).length, 1);
assert.equal(api.readProgress(null).known.length, 0);
const fieldCase =
  '/* .utama { color: black; } */ .bukan.utama { color: red; }\n.utama { color: green; color: white !important; }';
const newField = field(fieldCase, ['.utama', 'color'], '#432877');
assert.equal(newField, fieldCase.replace('white', '#432877'));
const small = solution(labs.find((l) => l.id === 'fluid'));
postcss.parse(small).walkDecls('font-size', (decl) => {
  const parts = decl.value.match(/^clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)$/);
  assert(parts);
  const [, min, base, scale, max] = parts.map(Number);
  for (const [px, expected] of [
    [320, 24],
    [640, 32],
    [960, 40],
  ]) {
    assert.equal(Math.min(max * 16, Math.max(min * 16, base * 16 + (scale * px) / 100)), expected);
  }
});
for (const f of ['style.css', 'interaksi.css']) postcss.parse(file(f));
go('#belajar');
q('[data-cat="Lanjutan"]').click();
count('.mod', 6);
go('#eksplorasi/pilih');
count('.variant', 2);
for (let i = 0; i < api.cases.length; i++) {
  const [, task, id, correct] = api.cases[i];
  assert.equal(q('.duel-head h2').textContent, task);
  assert(lessons[id]);
  q('[data-pick="' + (i === 2 ? 1 - correct : correct) + '"]').click();
  count('.rightpick', 1);
  assert(q('.why a').href.endsWith('#materi/' + id));
  assert(q('.variant').disabled);
  q('#nextcase').click();
}
assert(q('.summarybox h2').textContent.startsWith('9 dari 10'));
q('#restart').click();
assert(q('.duel-head h2').textContent === api.cases[2][1]);
q('[data-pick="' + api.cases[2][3] + '"]').click();
q('#nextcase').click();
assert(q('.summarybox h2').textContent.startsWith('10 dari 10'));
go('#eksplorasi/kartu');
assert(q('#known').disabled);
q('#flip').click();
assert(!q('#known').disabled);
q('#known').click();
assert.equal(state.known.length, 1);
const word = q('#flip strong').textContent;
q('#later').click();
assert.notEqual(q('#flip strong').textContent, word);
go('#eksplorasi/studio');
q('[data-preset="3"]').click();
assert.equal(state.style.font, 'Sans');
const radius = q('[data-val="radius"]');
radius.value = 34;
radius.oninput();
assert(q('#drawing').shadowRoot.querySelector('style').textContent.includes('34px'));
q('#viewcss').click();
assert(q('dialog pre').textContent.includes('34px'));
q('dialog [data-close]').click();
const color = q('[data-val="ink"]');
color.value = state.style.bg;
color.oninput();
assert(q('.ratio-bar').textContent.includes('Naikkan'));
q('[data-preset="0"]').click();
assert(q('.ratio-bar').textContent.includes('Lolos'));
state.drafts.bebas = { css: 'p { color: red }', html: '<p>Hai</p>' };
q('#remix').click();
q('#keep').click();
assert.equal(state.drafts.bebas.html, '<p>Hai</p>');
q('#remix').click();
q('#overwrite').click();
assert(state.drafts.bebas.html.includes('poster'));
go('#playground/bebas');
assert(q('#code').value.includes('.poster'));
go('#playground/kartu');
let frame = q('iframe');
frame.contentDocument.open();
frame.contentDocument.write(frame.srcdoc);
frame.contentDocument.close();
frame.onload();
q('#test').click();
count('.miss', 3);
q('#code').value = solution(labs[0]);
q('#code').oninput();
q('#test').click();
count('.hit', 3);
assert(state.labs.includes('kartu'));
q('[data-tab="visual"]').click();
const hex = q('.hexcode');
hex.value = 'FF8811';
hex.oninput();
q('[data-tab="css"]').click();
assert(q('#code').value.includes('#ff8811'));
count('.hit', 0);
assert.equal(q('.challenge strong').textContent, 'Tantangan');
q('#test').click();
count('.miss', 1);
count('.hit', 2);
go('#playground/bebas');
q('[data-tab="html"]').click();
q('#code').value = '<section onclick="no()">Aman</section><script>alert(0)</script>';
q('#code').oninput();
q('[data-tab="css"]').click();
q('#code').value = '/*</style><script>no()</script>*/';
q('#code').oninput();
q('#export').click();
assert(api.downloaded().filename.endsWith('.html'));
let parsedHTML = new JSDOM(api.downloaded().text);
assert.equal(parsedHTML.window.document.querySelectorAll('script, [onclick]').length, 0);
assert.equal(parsedHTML.window.document.querySelector('section').textContent, 'Aman');
parsedHTML.window.close();
q('#profil').click();
q('#backup').click();
assert.equal(JSON.parse(api.downloaded().text).data.notes[2], 'Hasil uji');
console.log(
  'Exploration, 10 UX scenarios, cards, style studio, saved drafts, checks, color entry, migration and export OK',
);

w.close();
