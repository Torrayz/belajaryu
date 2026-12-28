const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const postcss = require('postcss');
const file = (name) => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');
const html = file('index.html');
const errors = [];
const vc = new VirtualConsole().on('jsdomError', (e) => errors.push(e));
const script = [...html.matchAll(/<script defer src="(.*?)"/g)].map((m) => file(m[1])).join('\n');
let now = Date.now();
function boot(data, hash = '#ujian') {
  const { window: w } = new JSDOM(html, {
    url: 'https://ruangui.example/' + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  w.Date.now = () => now;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false });
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  if (data) w.localStorage.setItem('ruangui-data', data);
  w.eval(
    script +
      '\nwindow.api={state,route,lessons,terms,readProgress,questionBank,examIds,examStats,examTopics,flexGoals,loadExams,isRight,parseAnswer,vitalRating,finishExam,startExam};downloadFile=(filename,text)=>{window.lastFile={filename,text}}',
  );
  return w;
}
let w = boot(),
  api = w.api;
function all(css) {
  return [...w.document.querySelectorAll(css)];
}
function q(css) {
  const el = w.document.querySelector(css);
  assert(el, css + ' in ' + w.location.hash);
  return el;
}
function click(css) {
  q(css).click();
}
function go(hash = w.location.hash) {
  w.history.replaceState({}, '', hash);
  api.route();
  assert(!q('main').innerHTML.includes('undefined'));
  assert.equal(w.document.querySelectorAll('nav [aria-current]').length, 1);
}
function change(css, value, event = 'change') {
  const el = q(css);
  el.value = String(value);
  el.dispatchEvent(new w.Event(event, { bubbles: true }));
}
function reload() {
  const previous = w;
  w = boot(previous.localStorage.getItem('ruangui-data'), previous.location.hash);
  api = w.api;
  previous.close();
}
const bank = api.questionBank;
const rows = Object.values(bank);
const ids = Object.keys(bank);
assert.equal(ids.length, 60);
assert.equal(api.examTopics.length, 5);
assert.equal(new Set(rows.map((r) => r.text)).size, 60);
assert.equal(new Set(api.terms.map(([t]) => t.toLowerCase())).size, 110);
for (const row of rows) {
  assert(api.lessons[row.lessonId]?.title);
  assert(row.why.length > 20);
  assert.equal(new Set(row.choices).size, row.choices.length);
  if (row.number) {
    assert(api.isRight({ id: row.id, value: String(row.correct).replace('.', ',') }));
    assert(!api.isRight({ id: row.id, value: '' }));
    assert(!api.isRight({ id: row.id, value: String(row.correct + 1) }));
  } else {
    assert(row.correct.length > 0 && row.correct.length < row.choices.length);
    assert(api.isRight({ id: row.id, picks: row.correct }));
    assert(!api.isRight({ id: row.id, picks: [row.choices.length - 1] }));
    assert(!api.isRight({ id: row.id, picks: row.correct.slice(1) }));
  }
}
for (const t of [0, 1, 2, 3, 4]) {
  const group = api.examIds(t, 12);
  assert.equal(new Set(group).size, 12);
  assert(group.every((id) => bank[id].topic === t));
}
for (const n of [5, 10, 20]) {
  const mix = api.examIds(-1, n);
  assert.equal(new Set(mix).size, n);
  for (let t = 0; t < 5; t++) assert.equal(mix.filter((id) => bank[id].topic === t).length, n / 5);
}
for (const v of [' 4,5 ', '4.50']) assert.equal(api.parseAnswer(v), 4.5);
for (const v of ['1e2', '0x10', '3ms', '1.2.3', '23,', '   ']) assert(Number.isNaN(api.parseAnswer(v)));
assert.deepEqual(api.examIds(-1, 5, true), api.examIds(-1, 5, true));
for (const name of ['m12', 'm13', 'm14', 'ujian']) {
  const svg = file('assets/' + name + '.svg');
  const xml = new w.DOMParser().parseFromString(svg, 'image/svg+xml');
  assert.equal(xml.querySelector('parsererror'), null);
  xml.querySelectorAll('use').forEach((el) => assert(xml.querySelector(el.getAttribute('href'))));
}
postcss.parse(file('ujian.css'));
console.log(
  '60 distinct new questions, rationales, topic distribution, numeric formats, SVG and CSS OK',
);

function answerRight() {
  const s = api.state.exam.current;
  const row = bank[s.items[s.pos].id];
  assert.equal(q('#prompt').textContent, row.text);
  if (row.snippet) assert.equal(q('#question .codebox').textContent, row.snippet);
  if (row.number) change('#digits', String(row.correct).replace('.', ','), 'input');
  else for (const n of row.correct) click('[name=examAnswer][value="' + n + '"]');
}
// Drive all 60 questions using the exam UI, with shuffled choices.
for (let t = 0; t < 5; t++) {
  now += 500;
  go('#ujian/topik/' + t);
  assert.equal(q('#subject').value, String(t));
  click('input[name=count][value="12"]');
  click('#startExam');
  go();
  const s = api.state.exam.current;
  assert.equal(s.items.length, 12);
  assert(q('#prevQ').disabled);
  for (let n = 0; n < 12; n++) {
    answerRight();
    assert.equal(api.examStats(s).correct, n + 1);
    click('#nextQ');
  }
  assert.equal(all('#firstGap').length, 0);
  click('#grade');
  go();
  assert.equal(q('.scoreRing strong').textContent, '100');
  assert.equal(all('.explain').length, 12);
  assert.equal(all('#retryWrong').length, 0);
  click('#downloadExam');
  assert(w.lastFile.text.includes('Nilai 100/100'));
  assert(w.lastFile.text.includes(bank[s.items[3].id].why));
}
console.log('All five topic exams answered through the UI, graded and exported OK');
now += 1000;
api.startExam(['0-1', '0-3', '3-6', '1-1', '1-2']);
go();
answerRight();
click('#nextQ');
click('#flag');
click('[name=examAnswer][value="0"]');
click('[name=examAnswer][value="1"]');
click('[name=examAnswer][value="2"]');
assert.equal(all('[name=examAnswer]:checked').length, 2);
assert.match(q('.inputNote').textContent, /Batalkan/);
click('[name=examAnswer][value="1"]');
reload();
assert.equal(api.state.exam.current.pos, 1);
assert.equal(q('#flag').getAttribute('aria-pressed'), 'true');
assert.equal(all('[name=examAnswer]:checked').length, 1);
click('#nextQ');
change('#digits', '4,5px', 'input');
assert.match(q('.inputNote').textContent, /angka/);
change('#digits', '4,5', 'input');
click('#nextQ');
change('#digits', '100', 'input');
click('#submitExam');
assert.match(q('dialog').textContent, /1 kosong dan 1 belum lengkap/);
click('#firstGap');
assert.equal(api.state.exam.current.pos, 1);
click('[data-num="4"]');
click('#prevQ');
assert.equal(q('#digits').value, '100');
go('#belajar');
go('#ujian');
assert(q('a[href="#ujian/sesi"]'));
click('#abandon');
click('#keepExam');
go('#ujian/sesi');
click('#submitExam');
click('#backExam');
click('#submitExam');
click('#grade');
go();
assert.equal(q('.scoreRing strong').textContent, '40');
assert.equal(all('details[open]').length, 3);
click('#errorsOnly');
assert.equal(all('.explain').length, 3);
for (const a of all('details a')) assert(api.lessons[+a.hash.split('/')[1]]);
now += 1000;
click('#retryWrong');
go();
assert.equal(api.state.exam.current.items.length, 3);
assert.equal(api.state.exam.current.kind, 'repeat');
go('#ujian');
click('#abandon');
click('#dropExam');
assert.equal(api.state.exam.current, null);
assert.equal(api.state.exam.history.length, 6);
console.log(
  'Reload, flagging, multi-select limits, incomplete/incorrect/blank answers, review, retry and cancellation OK',
);

now += 500;
go('#ujian');
click('#daily');
go();
assert.equal(api.state.exam.current.kind, 'daily');
assert.equal(api.state.exam.current.items.length, 5);
click('#submitExam');
click('#grade');
go();
go('#ujian');
assert.equal(all('#daily').length, 0);
assert.match(q('.today a').textContent, /hari ini/);
now += 500;
click('[name=count][value="20"]');
click('#timed');
assert.match(q('#timeHint').textContent, /20 menit/);
change('#subject', 2);
assert.equal(q('input[name=count]:checked').value, '10');
click('[name=count][value="5"]');
click('#startExam');
go();
assert.equal(q('#remaining').textContent, '05:00');
now += 247500;
reload();
assert.equal(q('#remaining').textContent, '00:53');
assert(q('.examTimer.urgent'));
answerRight();
click('#nextQ');
now += 52500;
click('#flag');
go();
assert.equal(api.state.exam.current, null);
assert.equal(api.state.exam.history[0].expired, true);
assert.equal(api.state.exam.history[0].items[1].flag, false);
assert.equal(q('.scoreRing strong').textContent, '20');
now += 500;
go('#ujian');
click('#timed');
click('#startExam');
go();
go('#glosarium');
now += 700000;
go('#ujian');
go();
assert.equal(q('.resultCard h1').textContent, 'Waktu habis');
assert.equal(api.state.exam.current, null);
console.log('Daily challenge, countdown, reload, deadline and expiry after leaving the page OK');

go('#eksplorasi/lab/flex');
click('#flexCheck');
assert.match(q('#flexHint').textContent, /justify-content/);
assert.equal(api.state.lab.flex.length, 0);
for (let i = 0; i < 6; i++) {
  const values = api.flexGoals[i].slice(1);
  assert.equal(q('[data-level][aria-current]').dataset.level, String(i));
  values.forEach((v, j) => change('[data-rule="' + j + '"]', v));
  assert.equal(q('#goalShapes').style.cssText, q('#yourShapes').style.cssText);
  click('#flexCheck');
  assert.equal(api.state.lab.flex.length, i + 1);
  click('#flexCheck');
}
go();
assert.equal(w.location.hash, '#eksplorasi/lab/audit');
for (let i = 0; i < 5; i++) {
  click('[data-fault="' + i + '"]');
  assert(q('.auditReason .try-link'));
  click('#repair');
  assert.equal(all('.auditPart.fixed').length, i + 1);
}
reload();
assert.equal(all('.auditPart.fixed').length, 5);
assert.equal(api.state.lab.flex.length, 6);
click('#resetAudit');
assert.equal(api.state.lab.audit.length, 0);
go('#eksplorasi/lab/performa');
for (let i = 0; i < 4; i++) {
  click('[data-scenario="' + i + '"]');
  assert.equal(all('[data-rating="2"]').length, i === 3 ? 0 : 1);
}
for (const [i, good, mid, bad] of [
  [0, 2.5, 4, 4.1],
  [1, 200, 500, 510],
  [2, 0.1, 0.25, 0.26],
]) {
  [good, mid, bad].forEach((v, k) => {
    change('#metric' + i, v, 'input');
    assert.equal(all('.rating')[i].dataset.rating, String(k));
  });
}
assert.match(q('.analysisBar').textContent, /gambar/);
console.log('All six Flexbox puzzles, five repairs, lab storage and Core Web Vitals boundaries OK');

const legacy = api.readProgress({ passed: [1, 2, 35], saved: [11], notes: { 1: 'Catatan awal' } });
assert.equal(legacy.exam.history.length, 0);
assert.equal(legacy.passed.length, 3);
assert.equal(legacy.notes[1], 'Catatan awal');
const toJSON = (value) => JSON.parse(JSON.stringify(value));
const invalid = api.readProgress({
  exam: { current: { start: 1, items: [{ id: '__proto__' }] }, history: [null, []] },
  lab: { flex: [0, 0, 200, '2'], audit: ['x', 1, 9] },
});
assert.equal(invalid.exam.current, null);
assert.equal(invalid.exam.history.length, 0);
assert.deepEqual(toJSON(invalid.lab), { flex: [0], audit: [1] });
const sample = toJSON(api.state.exam.history[0]);
sample.items[0].order = [999];
assert.equal(api.loadExams({ current: sample }).current, null);
for (let j = 0; j < 32; j++) {
  now += 100;
  api.startExam(['0-0']);
  api.finishExam(api.state.exam.current);
}
go('#ujian');
assert.equal(all('.historyList a').length, 30);
click('#profil');
click('#backup');
const recovered = api.readProgress(JSON.parse(w.lastFile.text).data);
assert.equal(recovered.exam.history.length, 30);
assert.equal(recovered.lab.flex.length, 6);
assert.equal(recovered.exam.history[0].start, now);
go('#referensi');
assert.equal(q('nav [aria-current]').textContent, 'Pustaka');
assert.equal(q('.libraryTabs [aria-current]').textContent, 'Referensi');
go('#materi/44');
assert.equal(q('.moreTest').hash, '#ujian/topik/4');
assert.equal(q('.practice .try-link').hash, '#eksplorasi/lab/performa');
go('#ujian/hasil/123');
assert(q('#startExam'));
now += 100;
go('#ujian/sesi');
click('#startExam');
assert.equal(w.location.hash, '#ujian/sesi');
assert(q('#question'));
assert.deepEqual(errors, []);
w.close();
console.log('Legacy backups, invalid imports, capped history, progress export and deep links OK');
