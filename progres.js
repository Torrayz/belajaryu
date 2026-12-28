// Baca hanya nilai yang dapat dipakai oleh versi aplikasi ini.
function readProgress(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) input = {};
  const list = (key, ok) => (Array.isArray(input[key]) ? [...new Set(input[key].filter(ok))] : []);
  const lessonId = (n) => Number.isInteger(n) && n >= 0 && n < lessons.length;
  const data = {
    exam: loadExams(input.exam),
    lab: readLab(input.lab),
    passed: list('passed', lessonId),
    saved: list('saved', (n) => Number.isInteger(n) && n >= 0 && n < modules.length),
    labs: list('labs', (id) => labs.some((l) => l.id === id && l.controls.length)),
    known: list('known', (t) => terms.some(([word]) => word === t)),
    last: lessonId(input.last) ? input.last : 0,
    lastLab: labs.find((l) => l.id === input.lastLab)?.id || 'kartu',
    layout: input.layout === 'list' ? 'list' : 'grid',
    visited: !!input.visited,
    notes: {},
    drafts: {},
    answers: {},
    style: { ...presets[0] },
  };
  for (const { id } of lessons)
    if (typeof input.notes?.[id] === 'string') data.notes[id] = input.notes[id];
  for (const lab of labs) {
    const d = input.drafts?.[lab.id];
    if (typeof d?.css === 'string')
      data.drafts[lab.id] = {
        css: d.css,
        html: lab.id === 'bebas' && typeof d.html === 'string' ? d.html : lab.html,
      };
  }
  cases.forEach((_, i) => {
    if ([0, 1].includes(input.answers?.[i])) data.answers[i] = input.answers[i];
  });
  const v = input.style;
  if (v && typeof v === 'object') {
    for (const k of ['ink', 'bg'])
      if (typeof v[k] === 'string' && /^#[a-f0-9]{6}$/i.test(v[k])) data.style[k] = v[k];
    for (const [k, min, max] of [
      ['size', 20, 44],
      ['pad', 8, 42],
      ['radius', 0, 42],
      ['border', 0, 5],
    ])
      if (Number.isInteger(v[k]) && v[k] >= min && v[k] <= max) data.style[k] = v[k];
    for (const k of ['font', 'shadow', 'label'])
      if (presets.some((p) => p[k] === v[k])) data.style[k] = v[k];
  }
  return data;
}
function downloadFile(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
function exportStudy() {
  downloadFile(
    'ruangui-progres.json',
    JSON.stringify({ version: 1, app: 'RuangUI', data: state }, null, 2),
    'application/json',
  );
}
function bindStudy() {
  $('#backup').onclick = exportStudy;
  $('#restoreFile').onclick = () => $('#chooseFile').click();
  $('#chooseFile').onchange = async (e) => {
    const owner = cloud.member;
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 12000000) throw new Error();
      const raw = JSON.parse(await f.text());
      if (owner !== cloud.member) return;
      if (
        raw?.version !== 1 ||
        raw.app !== 'RuangUI' ||
        !Array.isArray(raw.data?.passed) ||
        !Array.isArray(raw.data?.saved) ||
        !Array.isArray(raw.data?.labs)
      )
        throw new Error();
      const next = readProgress(raw.data);
      show(
        'Pulihkan progres?',
        `<p>Cadangan berisi ${next.passed.length} materi, ${next.labs.length} latihan CSS, dan ${next.exam.history.length} hasil ujian. Jika dilanjutkan, catatan, draf, sesi ujian, dan progres di browser ini akan diganti.</p><div class="actions"><button class="btn alt slim" id="cancelRestore">Batal</button><button id="confirmRestore" class="btn primary slim">Pulihkan</button></div>`,
      );
      $('#cancelRestore').onclick = profile;
      $('#confirmRestore').onclick = () => {
        if (owner !== cloud.member) return;
        try {
          if (!cloud.member) localStorage.setItem('ruangui-data', JSON.stringify(next));
        } catch {
          $('p', pop).textContent =
            'Penyimpanan tidak tersedia atau penuh. Progres lama tetap dipertahankan.';
          return;
        }
        state = next;
        if (cloud.member) queueStudy();
        cat = 'Semua';
        savedOnly = false;
        pop.close();
        route();
        toast('Progres dipulihkan');
      };
    } catch {
      show(
        'Berkas tidak cocok',
        '<p>Pilih berkas JSON dari tombol Unduh progres di RuangUI. Progres di browser ini tetap aman.</p>',
      );
    }
  };
}
function openFree(css, html) {
  const go = () => {
    state.drafts.bebas = { css, html };
    save();
    pop.close();
    location.hash = 'playground/bebas';
  };
  const existing = state.drafts.bebas;
  if (existing && (existing.css !== css || existing.html !== html)) {
    show(
      'Ganti draf eksperimen bebas?',
      `<p>Masih ada kode dari sesi sebelumnya. Kamu bisa menyimpan cadangan sebelum menggantinya.</p><div class="actions"><button class="btn alt slim" id="keep">Batal</button><button class="btn alt slim" id="backup">Unduh progres</button><button class="btn primary slim" id="overwrite">Ganti draf</button></div>`,
    );
    $('#backup').onclick = exportStudy;
    $('#keep').onclick = () => pop.close();
    $('#overwrite').onclick = go;
  } else go();
}
