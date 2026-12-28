// Simulasi belajar mandiri. Waktu dihitung dari tenggat agar memuat ulang halaman tidak memperpanjang sesi.
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[k]] = [copy[k], copy[i]];
  }
  return copy;
}
function examIds(topic, limit, daily = false) {
  const day = new Date(),
    stamp = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000);
  const pools = examTopics.map((_, i) =>
    Object.values(questionBank)
      .filter((q) => q.topic === i)
      .map((q) => q.id),
  );
  if (daily) return pools.map((p, i) => p[(stamp + i * 7) % p.length]);
  if (topic >= 0) return shuffle(pools[topic]).slice(0, limit);
  const groups = pools.map(shuffle),
    ids = [];
  for (let j = 0; j < limit; j++) ids.push(groups[j % groups.length].pop());
  return shuffle(ids);
}
const examDate = (ts) =>
  new Date(ts).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const clockText = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60].map((v) => String(v).padStart(2, '0')).join(':');
const parseAnswer = (value) =>
  /^\d+(?:[.,]\d+)?$/.test(value.trim()) ? Number(value.trim().replace(',', '.')) : NaN;
function hasAnswer(item) {
  return questionBank[item.id].number ? Number.isFinite(parseAnswer(item.value)) : item.picks.length > 0;
}
function isRight(item) {
  const q = questionBank[item.id];
  if (q.number) return parseAnswer(item.value) === q.correct;
  return q.correct.length === item.picks.length && q.correct.every((i) => item.picks.includes(i));
}
function examStats(session) {
  const items = session.items;
  const answered = items.filter(hasAnswer).length,
    correct = items.filter(isRight).length,
    total = items.length;
  return {
    total,
    answered,
    correct,
    wrong: answered - correct,
    blank: total - answered,
    score: Math.round((100 * correct) / total),
    flagged: items.filter((i) => i.flag).length,
  };
}
function examLabel(s) {
  return s.kind === 'daily'
    ? 'Tantangan harian'
    : s.kind === 'repeat'
      ? 'Latihan ulang'
      : examTopics[s.topic] || 'Ujian campuran';
}
function loadExams(raw) {
  const validTime = (t) => Number.isSafeInteger(t) && t > 0 && t < 8640000000000000;
  const load = (s, history) => {
    if (
      !s ||
      !validTime(s.start) ||
      !Array.isArray(s.items) ||
      !s.items.length ||
      s.items.length > 20 ||
      (history && !validTime(s.end))
    )
      return null;
    const seen = new Set(),
      items = [];
    for (const row of s.items) {
      if (!row || typeof row.id !== 'string' || !Object.hasOwn(questionBank, row.id) || seen.has(row.id))
        return null;
      seen.add(row.id);
      const q = questionBank[row.id];
      const indexes = (arr) =>
        Array.isArray(arr)
          ? [...new Set(arr.filter((x) => Number.isInteger(x) && x >= 0 && x < q.choices.length))]
          : [];
      const order = indexes(row.order);
      if (
        !Array.isArray(row.order) ||
        row.order.length !== q.choices.length ||
        order.length !== q.choices.length
      )
        return null;
      items.push({
        id: q.id,
        order,
        picks: indexes(row.picks).slice(0, q.number ? 0 : q.correct.length),
        value: typeof row.value === 'string' ? row.value.slice(0, 14) : '',
        flag: row.flag === true,
      });
    }
    return {
      items,
      start: s.start,
      end: history ? s.end : 0,
      deadline: validTime(s.deadline) && s.deadline >= s.start ? s.deadline : 0,
      pos: Number.isInteger(s.pos) && s.pos >= 0 && s.pos < items.length ? s.pos : 0,
      topic: Number.isInteger(s.topic) && examTopics[s.topic] ? s.topic : -1,
      kind: ['daily', 'repeat'].includes(s.kind) ? s.kind : 'standard',
      expired: history && s.expired === true,
    };
  };
  return {
    current: load(raw?.current, false),
    history: Array.isArray(raw?.history)
      ? raw.history
          .slice(0, 30)
          .map((s) => load(s, true))
          .filter(Boolean)
      : [],
  };
}
function startExam(ids, topic = -1, timed = false, kind = 'standard') {
  if (state.exam.current) {
    location.hash = 'ujian/sesi';
    return;
  }
  const start = Date.now();
  state.exam.current = {
    start,
    deadline: timed ? start + ids.length * 60000 : 0,
    pos: 0,
    topic,
    kind,
    items: ids.map((id) => ({
      id,
      order: shuffle(questionBank[id].choices.map((_, i) => i)),
      picks: [],
      value: '',
      flag: false,
    })),
  };
  save();
  if (location.hash === '#ujian/sesi') route();
  else location.hash = 'ujian/sesi';
}
function finishExam(s, expired = false) {
  if (!s || s !== state.exam.current) return;
  s.expired = expired || (!!s.deadline && Date.now() >= s.deadline);
  s.end = s.expired ? s.deadline : Date.now();
  state.exam.history.unshift(s);
  state.exam.history.length = Math.min(state.exam.history.length, 30);
  state.exam.current = null;
  save();
  pop.close();
  const target = '#ujian/hasil/' + s.start;
  if (location.hash === target) route();
  else location.hash = target;
}
function examPage(part, arg) {
  title('Ujian');
  const current = state.exam.current;
  if (current?.deadline && Date.now() >= current.deadline) {
    finishExam(current, true);
    return;
  }
  if (part === 'sesi' && current) return takeExam(current);
  const past = state.exam.history.find((s) => s.start === Number(arg));
  if (part === 'hasil' && past) return reviewExam(past);
  examHub(part === 'topik' && /^[0-4]$/.test(arg) ? +arg : -1);
}
function examHub(topic) {
  const { current, history } = state.exam;
  const latest = history[0],
    best = history.length ? Math.max(...history.map((s) => examStats(s).score)) : 0;
  const doneToday = history.find(
    (s) => s.kind === 'daily' && new Date(s.start).toDateString() === new Date().toDateString(),
  );
  main.innerHTML = `<section class="examBanner"><div><h1>Uji kemampuanmu</h1><p>Kerjakan soal kasus, baca potongan kode, dan hitung hasilnya. Setelah selesai, lihat pembahasan tiap jawaban.</p></div><img src="assets/ujian.svg" alt=""></section>
 <div class="examCols"><section class="examPanel">
 ${
   current
     ? `<h2>Ujian belum selesai</h2><p>${examLabel(current)} · ${examStats(current).answered} dari ${current.items.length} terjawab</p><progress value="${examStats(current).answered}" max="${current.items.length}" aria-label="Jawaban tersimpan"></progress>
 <p>${current.deadline ? 'Batas waktu ' + examDate(current.deadline) + '. Waktu tetap berjalan saat kamu meninggalkan halaman.' : 'Tanpa batas waktu. Lanjutkan dari soal terakhir.'}</p><div class="actions"><a class="btn primary" href="#ujian/sesi">Lanjutkan ujian</a><button id="abandon" class="btn alt">Batalkan sesi</button></div>`
     : `<h2>Atur ujian</h2><p>${Object.keys(questionBank).length} soal dalam ${examTopics.length} topik. Urutan soal dan pilihan diacak.</p>
 <label class="examField">Topik<select id="subject"><option value="-1">Semua topik</option>${examTopics.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select>${icon('down', 16)}</label>
 <fieldset class="examCount"><legend>Jumlah soal</legend><div id="lengths"></div></fieldset>
 <label class="timeChoice"><input type="checkbox" id="timed"><span><strong>Gunakan batas waktu</strong><small id="timeHint"></small></span></label>
 <button class="btn primary" id="startExam">${icon('play', 17)}Mulai ujian</button><p class="examNote">Setiap soal bernilai satu poin. Pilihan jamak harus lengkap dan tepat. <span data-cloud-state>${syncMessage()}</span></p>`
 }
 </section><div class="exSide"><a class="rankLink" href="#peringkat">${icon('trophy', 24)}<span>Peringkat mingguan<small>Lima soal baru setiap hari</small></span>→</a>
 <section class="examPanel today"><span class="sub">${icon('trophy', 21)}Tantangan harian</span><h3>Lima soal, lima topik</h3><p>Soal berganti setiap hari. Coba tanpa batas waktu.</p>${doneToday ? `<a class="btn alt slim" href="#ujian/hasil/${doneToday.start}">Lihat nilai hari ini · ${examStats(doneToday).score}</a>` : current ? 'Selesaikan sesi aktif untuk memulai tantangan.' : '<button id="daily" class="btn alt slim">Coba tantangan</button>'}</section>
 <section class="examPanel history"><h3>Riwayat ujian</h3>${latest ? `<p>Nilai tertinggi ${best}/100 · ${history.length} sesi tersimpan</p><div class="historyList">${history.map((s) => `<a href="#ujian/hasil/${s.start}"><span>${examLabel(s)}<small>${examDate(s.end)} · ${s.items.length} soal</small></span><strong>${examStats(s).score}</strong></a>`).join('')}</div>` : '<p>Setelah ujian pertama, nilai dan pembahasanmu muncul di sini. Riwayat menyimpan 30 sesi terbaru.</p>'}</section></div></div>`;
  if (current) {
    $('#abandon').onclick = () => {
      show(
        'Batalkan sesi?',
        `<p>Jawaban dalam sesi ini akan dihapus. Riwayat ujian yang sudah selesai tetap ada.</p><div class="actions"><button class="btn alt" id="keepExam">Kembali</button><button class="btn primary" id="dropExam">Batalkan sesi</button></div>`,
      );
      $('#keepExam').onclick = () => pop.close();
      $('#dropExam').onclick = () => {
        if (current.deadline && Date.now() >= current.deadline) return finishExam(current, true);
        state.exam.current = null;
        save();
        pop.close();
        examHub(-1);
      };
    };
    return;
  }
  const sel = $('#subject');
  sel.value = String(topic);
  function counts() {
    const len = Number($('input[name=count]:checked')?.value || 10);
    const opts = [5, 10, Number(sel.value) === -1 ? 20 : 12];
    $('#lengths').innerHTML = opts
      .map(
        (n) =>
          `<label><input type="radio" name="count" value="${n}" ${n === (opts.includes(len) ? len : 10) ? 'checked' : ''}><span>${n} soal</span></label>`,
      )
      .join('');
    timeHint();
  }
  function timeHint() {
    const n = $('input[name=count]:checked').value;
    $('#timeHint').textContent = $('#timed').checked
      ? `${n} menit. Waktu terus berjalan, termasuk saat halaman ditutup.`
      : 'Nonaktif. Kerjakan sesuai ritmemu.';
  }
  sel.onchange = counts;
  $('#lengths').onchange = $('#timed').onchange = timeHint;
  counts();
  $('#startExam').onclick = () =>
    startExam(
      examIds(+sel.value, +$('input[name=count]:checked').value),
      +sel.value,
      $('#timed').checked,
    );
  if ($('#daily')) $('#daily').onclick = () => startExam(examIds(-1, 5, true), -1, false, 'daily');
}
function takeExam(s) {
  main.innerHTML = `<div class="examTop"><a href="#ujian">${icon('trophy', 19)} ${examLabel(s)}</a><span class="examTimer">${icon('clock', 18)}<span id="remaining" role="timer" aria-label="Sisa waktu">Tanpa batas waktu</span></span></div>
 <div class="doing"><section id="question" class="examPanel" aria-labelledby="prompt" tabindex="-1"></section><section class="examPanel questionMap"><h3>Peta soal</h3><p id="examCount"></p><progress id="examProgress" aria-label="Jumlah terjawab" max="${s.items.length}"></progress><div id="numberGrid"></div>
 <div class="legend"><span>Terjawab</span><span>Ragu</span></div>
 <button class="btn primary" id="submitExam">Selesaikan ujian</button><p id="saveNote" class="examNote"></p></section></div>`;
  function tick() {
    if (state.exam.current !== s) return false;
    if (!s.deadline) return true;
    const left = Math.ceil((s.deadline - Date.now()) / 1000);
    if (left <= 0) {
      finishExam(s, true);
      return false;
    }
    $('#remaining').textContent = clockText(left);
    $('.examTimer').classList.toggle('urgent', left <= 60);
    return true;
  }
  function update() {
    const metrics = examStats(s);
    $('#examCount').textContent = metrics.answered + ' dari ' + metrics.total + ' terjawab';
    $('#examProgress').value = metrics.answered;
    $('#saveNote').toggleAttribute('data-cloud-state', !!cloud.member);
    $('#saveNote').textContent = cloud.member
      ? syncMessage()
      : persistent
        ? 'Jawaban otomatis tersimpan di browser ini.'
        : 'Penyimpanan browser tidak tersedia. Tetap di halaman ini.';
    $('#numberGrid').innerHTML = s.items
      .map(
        (it, i) =>
          `<button class="${hasAnswer(it) ? 'filled ' : ''}${it.flag ? 'flag' : ''}" aria-label="Soal ${i + 1}, ${hasAnswer(it) ? 'terjawab' : 'kosong'}${it.flag ? ', ragu' : ''}" ${s.pos === i ? 'aria-current="step"' : ''} data-num="${i}">${i + 1}</button>`,
      )
      .join('');
    $$('[data-num]').forEach((b) => (b.onclick = () => go(+b.dataset.num)));
  }
  function go(n) {
    if (!tick()) return;
    s.pos = n;
    save();
    draw();
    $('#question').focus({ preventScroll: true });
    main.scrollIntoView?.({ block: 'start' });
  }
  function draw() {
    const item = s.items[s.pos],
      q = questionBank[item.id],
      multi = !q.number && q.correct.length > 1;
    $('#question').innerHTML =
      `<div class="between currentline"><span class="sub">Soal ${s.pos + 1} / ${s.items.length}</span><button id="flag" aria-pressed="${item.flag}">${icon('mark', 16, item.flag)}${item.flag ? 'Ditandai ragu' : 'Tandai ragu'}</button></div>
   <p class="topicline">${examTopics[q.topic]} · ${q.number ? 'Isian angka' : multi ? 'Pilih ' + q.correct.length + ' jawaban' : 'Pilih satu jawaban'}</p>
   <h2 id="prompt">${escapeText(q.text)}</h2>${q.snippet ? `<pre class="codebox">${escapeText(q.snippet)}</pre>` : ''}
   <div class="examAnswers" role="group" aria-labelledby="prompt" aria-describedby="inputNote">${q.number ? `<label class="numInput"><span class="sr">Jawaban angka</span><input id="digits" aria-describedby="inputNote" inputmode="decimal" maxlength="14" autocomplete="off" placeholder="Ketik angka" value="${escapeText(item.value)}"><span>${q.unit}</span></label>` : item.order.map((k, i) => `<label class="answerRow"><input type="${multi ? 'checkbox' : 'radio'}" name="examAnswer" value="${k}" ${item.picks.includes(k) ? 'checked' : ''}><span>${escapeText(q.choices[k])}</span></label>`).join('')}</div>
   <div id="inputNote" class="inputNote" role="status"></div>
   <div class="between moveRow"><button class="btn alt slim" id="prevQ" ${s.pos === 0 ? 'disabled' : ''}>Sebelumnya</button><button class="btn primary slim" id="nextQ">${s.pos === s.items.length - 1 ? 'Tinjau jawaban' : 'Selanjutnya'}</button></div>`;
    function note() {
      $('.inputNote').textContent = q.number
        ? item.value.trim() && !hasAnswer(item)
          ? 'Gunakan angka tanpa satuan. Desimal boleh memakai koma atau titik.'
          : ''
        : multi
          ? item.picks.length + ' dari ' + q.correct.length + ' dipilih'
          : '';
    }
    note();
    if (q.number)
      $('#digits').oninput = (e) => {
        if (!tick()) return;
        item.value = e.target.value.slice(0, 14);
        save();
        note();
        update();
      };
    else
      $$('[name=examAnswer]').forEach(
        (el) =>
          (el.onchange = () => {
            if (!tick()) return;
            if (multi && el.checked && item.picks.length >= q.correct.length) {
              el.checked = false;
              $('.inputNote').textContent = 'Batalkan salah satu pilihan sebelum menggantinya.';
              return;
            }
            item.picks = $$('[name=examAnswer]:checked').map((x) => +x.value);
            save();
            note();
            update();
          }),
      );
    $('#flag').onclick = () => {
      if (!tick()) return;
      item.flag = !item.flag;
      save();
      draw();
      $('#flag').focus({ preventScroll: true });
    };
    $('#prevQ').onclick = () => go(s.pos - 1);
    $('#nextQ').onclick = () => (s.pos === s.items.length - 1 ? confirmSubmit() : go(s.pos + 1));
    update();
  }
  function confirmSubmit() {
    if (!tick()) return;
    const { answered, total, flagged, blank } = examStats(s);
    const incomplete = s.items.filter(
      (i) =>
        hasAnswer(i) && !questionBank[i.id].number && i.picks.length < questionBank[i.id].correct.length,
    ).length;
    show(
      'Kumpulkan jawaban?',
      `<p>${answered} dari ${total} soal sudah diisi. ${flagged} ditandai ragu.</p>${blank || incomplete ? `<p>${blank} kosong dan ${incomplete} belum lengkap. Soal ini tidak mendapat poin.</p>` : ''}
   <div class="actions"><button id="backExam" class="btn alt slim">Kembali</button>${blank || flagged || incomplete ? '<button class="btn alt slim" id="firstGap">Periksa lagi</button>' : ''}<button class="btn primary slim" id="grade">Kumpulkan</button></div>`,
    );
    $('#backExam').onclick = () => pop.close();
    if ($('#firstGap'))
      $('#firstGap').onclick = () => {
        pop.close();
        go(
          s.items.findIndex(
            (i) =>
              i.flag ||
              !hasAnswer(i) ||
              (!questionBank[i.id].number && i.picks.length < questionBank[i.id].correct.length),
          ),
        );
      };
    $('#grade').onclick = () => finishExam(s);
  }
  $('#submitExam').onclick = confirmSubmit;
  draw();
  if (s.deadline && tick()) {
    const id = setInterval(tick, 500);
    cleanup = () => clearInterval(id);
  }
}
function formatResponse(item, key = false) {
  const q = questionBank[item.id];
  if (!key && !hasAnswer(item)) return 'Tidak dijawab';
  if (q.number) return (key ? String(q.correct).replace('.', ',') : item.value) + ' ' + q.unit;
  return (key ? q.correct : item.picks).map((k) => q.choices[k]).join(' • ');
}
function reviewExam(s) {
  const metrics = examStats(s),
    missed = s.items.filter((i) => !isRight(i));
  const groups = examTopics
    .map((topic, t) => ({ topic, rows: s.items.filter((i) => questionBank[i.id].topic === t) }))
    .filter((g) => g.rows.length);
  main.innerHTML = `<div class="examTop"><a href="#ujian">${icon('trophy', 18)}Semua ujian</a><button id="downloadExam" class="btn alt slim">${icon('download', 16)}Unduh hasil</button></div>
 <div class="examPanel resultCard"><div class="scoreRing" style="--score:${metrics.score}%"><strong>${metrics.score}</strong><span>dari 100</span></div><div><div class="sub">${examLabel(s)} · ${examDate(s.end)}</div><h1>${s.expired ? 'Waktu habis' : metrics.score === 100 ? 'Semua jawaban tepat!' : 'Hasil ujianmu'}</h1><p>${metrics.correct} benar · ${metrics.wrong} salah · ${metrics.blank} kosong</p>
 <div class="actions">${state.exam.current ? '<a href="#ujian/sesi" class="btn primary slim">Lanjutkan sesi aktif</a>' : missed.length ? `<button class="btn primary slim" id="retryWrong">Ulangi ${missed.length} soal</button>` : '<a href="#ujian" class="btn primary slim">Ujian baru</a>'}
 ${missed.length ? `<a class="btn alt slim" href="#materi/${questionBank[missed[0].id].lessonId}">Pelajari kesalahan pertama</a>` : ''}</div></div>
 <div class="topicStats">${groups.map((g) => `<div><span>${g.topic}</span><strong>${g.rows.filter(isRight).length}/${g.rows.length}</strong></div>`).join('')}</div></div>
 <div class="between reviewtop"><h2>Pembahasan</h2><label><input type="checkbox" id="errorsOnly" ${!missed.length ? 'disabled' : ''}> Salah & kosong</label></div><div id="explanations"></div>`;
  function explain() {
    $('#explanations').innerHTML = s.items
      .map((item, n) => {
        const ok = isRight(item),
          q = questionBank[item.id];
        if (ok && $('#errorsOnly').checked) return '';
        return `<details class="explain" ${ok ? '' : 'open'}><summary><span class="${ok ? 'correct' : 'incorrect'}">${ok ? 'Benar' : hasAnswer(item) ? 'Salah' : 'Kosong'}</span> ${n + 1}. ${escapeText(q.text)}${item.flag ? ' · Ragu' : ''}</summary>
    ${q.snippet ? `<pre class="codebox">${escapeText(q.snippet)}</pre>` : ''}<p>Jawabanmu <strong>${escapeText(formatResponse(item))}</strong></p>
    ${!ok ? `<p>Jawaban tepat <strong>${escapeText(formatResponse(item, true))}</strong></p>` : ''}<p>${escapeText(q.why)}</p>
    <a class="try-link" href="#materi/${q.lessonId}">${icon('book', 17)}${lessons[q.lessonId].title}</a></details>`;
      })
      .join('');
  }
  explain();
  $('#errorsOnly').onchange = explain;
  if ($('#retryWrong'))
    $('#retryWrong').onclick = () => startExam(shuffle(missed.map((i) => i.id)), -1, false, 'repeat');
  $('#downloadExam').onclick = () =>
    downloadFile(
      'ruangui-ujian-' + s.start + '.txt',
      [
        examLabel(s) + ' · ' + examDate(s.end),
        'Nilai ' + metrics.score + '/100',
        ...s.items.map((item, i) => {
          const q = questionBank[item.id];
          return [
            `${i + 1}. ${q.text}`,
            q.snippet,
            'Jawabanmu — ' + formatResponse(item),
            'Kunci — ' + formatResponse(item, true),
            q.why,
            'Materi — ' + lessons[q.lessonId].title,
          ]
            .filter(Boolean)
            .join('\n');
        }),
      ].join('\n\n'),
      'text/plain;charset=utf-8',
    );
}
