// Supabase Auth PKCE. Pisahkan sesi akun dari progres tamu di perangkat bersama.
const cloud = { client: null, member: null, starting: false, problem: '', epoch: 0 };
const configValue = (name) => document.querySelector('meta[name="' + name + '"]')?.content || '';
const supabaseUrl = configValue('ruang-url'),
  supabaseKey = configValue('ruang-key');
const cloudReady = !!(supabaseUrl && supabaseKey && window.supabase?.createClient);
const cacheKey = (id) => 'ruang-pending-' + id;
function guestProgress() {
  try {
    return readProgress(JSON.parse(localStorage.getItem('ruangui-data')));
  } catch {
    return readProgress({});
  }
}
function syncMessage() {
  const a = cloud.member;
  if (!a)
    return persistent
      ? 'Progres tamu tersimpan di browser ini.'
      : 'Penyimpanan diblokir. Progres hanya tersedia selama sesi ini.';
  if (a.problem === 'conflict')
    return 'Ada perubahan di perangkat lain. Buka akun untuk memilih salinan.';
  if (a.problem === 'size') return 'Data melebihi 1 MB. Kurangi isi draf atau catatan.';
  if (a.problem) return 'Progres belum terkirim. Coba lagi dari menu akun.';
  return a.dirty || a.busy ? 'Menyimpan ke akun…' : 'Tersimpan di akun';
}
function updateCloudStatus() {
  const a = cloud.member;
  $$('[data-cloud-state]').forEach((node) => (node.textContent = syncMessage()));
  const badge = $('#cloudWarning');
  if (badge) {
    badge.hidden = !a?.problem;
    badge.textContent = a?.problem ? 'Periksa sinkronisasi' : '';
  }
  const retry = $('#resync');
  if (retry) retry.hidden = !a?.problem || a.problem === 'conflict';
  const conflict = $('#resolve');
  if (conflict) conflict.hidden = a?.problem !== 'conflict';
}
async function accountRpc(name, args = {}) {
  const { data, error } = await cloud.client.rpc(name, args);
  if (error) throw error;
  return data;
}
function cachePending(a) {
  try {
    if (a.dirty)
      sessionStorage.setItem(cacheKey(a.id), JSON.stringify({ revision: a.revision, data: state }));
    else sessionStorage.removeItem(cacheKey(a.id));
  } catch {
    if (!a.cacheFailed) {
      a.cacheFailed = true;
      toast('Jangan tutup halaman sampai progres tersimpan.');
    }
  }
}
function queueStudy() {
  const a = cloud.member;
  if (!a) return;
  a.dirty = true;
  cachePending(a);
  updateCloudStatus();
  clearTimeout(a.timer);
  if (a.problem !== 'conflict') a.timer = setTimeout(() => flushStudy(a), 500);
}
async function flushStudy(a = cloud.member) {
  if (!a || a !== cloud.member || a.problem === 'conflict') return false;
  clearTimeout(a.timer);
  if (a.busy) return a.busy;
  if (!a.dirty) return true;
  a.problem = '';
  const task = (async () => {
    while (a.dirty && a === cloud.member) {
      const snapshot = JSON.parse(JSON.stringify(state));
      // Nilai latihan bersifat pribadi, terpisah dari poin kompetisi di server.
      for (const session of snapshot.exam.history) session.score = examStats(session).score;
      a.dirty = false;
      try {
        const revision = await accountRpc('ru_sync', { p_revision: a.revision, p_study: snapshot });
        if (a !== cloud.member) return false;
        a.revision = Number(revision);
        cachePending(a);
      } catch (error) {
        if (a !== cloud.member) return false;
        a.dirty = true;
        a.problem = error.message?.includes('revision_conflict')
          ? 'conflict'
          : error.code === '23514'
            ? 'size'
            : 'retry';
        cachePending(a);
        toast(syncMessage());
        return false;
      }
    }
    return a === cloud.member;
  })();
  a.busy = task;
  updateCloudStatus();
  try {
    return await task;
  } finally {
    a.busy = null;
    if (a === cloud.member) updateCloudStatus();
  }
}
window.addEventListener('online', () => flushStudy());
window.addEventListener('pagehide', () => flushStudy());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushStudy();
});
window.addEventListener('beforeunload', (event) => {
  if (cloud.member?.dirty || cloud.member?.busy) {
    event.preventDefault();
    event.returnValue = '';
  }
});
function resetMember(preservePending = false) {
  const a = cloud.member;
  if (a) {
    clearTimeout(a.timer);
    try {
      if (!preservePending) sessionStorage.removeItem(cacheKey(a.id));
    } catch {}
  }
  cloud.member = null;
  cloud.epoch++;
  cloud.problem = '';
  state = guestProgress();
  savedOnly = false;
  updateCloudStatus();
  cat = 'Semua';
  pop.innerHTML = '';
  pop.close();
  route();
}
async function signOut() {
  const a = cloud.member;
  if (a && !(await flushStudy(a))) {
    if (a !== cloud.member) return;
    show(
      'Masih ada perubahan',
      `<p>Unduh progres untuk membuat cadangan. Keluar sekarang akan membuang perubahan yang belum terkirim dari tab ini.</p><div class="actions"><button id="backup" class="btn alt">Unduh progres</button><button class="btn primary" id="discard">Keluar tanpa menyimpan</button></div>`,
    );
    $('#backup').onclick = exportStudy;
    $('#discard').onclick = endSession;
    return;
  }
  await endSession();
}
async function endSession() {
  const a = cloud.member;
  try {
    const { error } = await cloud.client.auth.signOut({ scope: 'local' });
    if (error) throw error;
    if (cloud.member === a) resetMember();
    toast('Kamu sudah keluar.');
  } catch {
    toast('Gagal keluar. Periksa koneksi dan coba lagi.');
  }
}
async function signIn() {
  if (!cloudReady || !cloud.client) return;
  const btn = $('#google');
  if (btn) btn.disabled = true;
  try {
    sessionStorage.setItem('ruang-return', location.hash || '#akun');
    const { error } = await cloud.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: location.origin + location.pathname,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;
  } catch {
    if (btn) btn.disabled = false;
    toast('Login belum bisa dimulai. Periksa koneksi atau izin penyimpanan.');
  }
}
async function startAccount() {
  if (!cloudReady) {
    if (new URL(location.href).searchParams.has('code') || location.hash.startsWith('#error=')) {
      history.replaceState(null, '', location.pathname + '#akun');
    }
    route();
    return;
  }
  cloud.starting = true;
  main.innerHTML = '<p role="status">Memeriksa sesi akun…</p>';
  let user;
  try {
    const sdk = window.supabase.createClient(supabaseUrl, supabaseKey, {
      auth: {
        flowType: 'pkce',
        storage: sessionStorage,
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cloud.client = sdk;
    const current = new URL(location.href);
    const code = current.searchParams.get('code');
    const denied = current.searchParams.has('error') || current.hash.startsWith('#error=');
    if (code || denied) {
      const back = sessionStorage.getItem('ruang-return') || '#akun';
      sessionStorage.removeItem('ruang-return');
      history.replaceState(
        null,
        '',
        current.pathname + (/^#[a-z0-9_/-]+$/i.test(back) ? back : '#akun'),
      );
      if (denied) throw new Error('login');
      const result = await sdk.auth.exchangeCodeForSession(code);
      if (result.error) throw result.error;
    }
    const session = await sdk.auth.getSession();
    if (session.error) throw session.error;
    if (session.data.session) {
      const verified = await sdk.auth.getUser();
      if (verified.error || !verified.data.user) throw new Error('login');
      user = verified.data.user;
      const row = await accountRpc('ru_account');
      const a = (cloud.member = { ...row, id: user.id, dirty: false, busy: null, problem: '' });
      state = readProgress(row.study);
      delete a.study;
      let saved;
      try {
        saved = JSON.parse(sessionStorage.getItem(cacheKey(a.id)));
      } catch {}
      if (saved?.data) {
        if (saved.revision !== a.revision) {
          if (JSON.stringify(readProgress(saved.data)) !== JSON.stringify(state)) a.problem = 'conflict';
          else saved = null;
        }
        if (saved) {
          state = readProgress(saved.data);
          queueStudy();
        } else cachePending(a);
      }
    }
    sdk.auth.onAuthStateChange((event, session) => {
      if (cloud.member && (event === 'SIGNED_OUT' || (session && session.user.id !== cloud.member.id))) {
        setTimeout(() => {
          if (cloud.member) {
            resetMember(true);
            toast('Sesi berubah. Kembali ke mode tamu.');
          }
        }, 0);
      }
    });
  } catch {
    cloud.problem = user
      ? 'Akun belum dapat dimuat. Cek koneksi atau konfigurasi akun.'
      : 'Login Google belum berhasil. Coba masuk lagi.';
    history.replaceState(null, '', location.pathname + '#akun');
  } finally {
    cloud.starting = false;
    route();
  }
}
function accountLinks() {
  return `<div class="accountLinks"><a href="#akun">${cloud.member ? escapeText(cloud.member.handle) : 'Akun & login'}</a><a href="#peringkat">${icon('trophy', 17)}Peringkat</a>${cloud.member?.admin ? '<a href="#admin">Dashboard admin</a>' : ''}</div>`;
}
function authScreen(page) {
  const a = cloud.member;
  const ranking = page === 'peringkat';
  const heading = ranking ? 'Peringkat mingguan' : page === 'admin' ? 'Dashboard admin' : 'Akun belajar';
  title(heading);
  main.innerHTML = `<div class="between userNav"><h1>${heading}</h1>${accountLinks()}</div><section id="userArea"></section>`;
  const box = $('#userArea');
  const epoch = ++cloud.epoch;
  const active = () => box.isConnected && epoch === cloud.epoch && cloud.member === a;
  if (!a) {
    box.innerHTML = `<section class="accountWelcome"><div><span class="sub">${ranking ? 'TANTANGAN HARIAN' : 'RUANGUI'}</span>
    <h2>${ranking ? 'Lima soal, satu kesempatan setiap hari' : 'Lanjutkan belajar di perangkat lain'}</h2>
    <p>${ranking ? 'Kumpulkan hingga 100 poin per hari. Peringkat menghitung tujuh hari terakhir dan hanya menampilkan peserta yang memilih ikut.' : 'Masuk untuk menyimpan materi yang sudah kamu kuasai, catatan, latihan CSS, dan hasil ujian di satu akun.'}</p>
    ${cloud.problem ? '<p role="alert">' + escapeText(cloud.problem) + '</p>' : ''}
    <div class="actions">${cloudReady && cloud.client ? '<button id="google" class="btn primary">Masuk dengan Google</button>' : '<p class="setupNote" role="status">Login Google belum diaktifkan di situs ini. Kamu tetap bisa belajar sebagai tamu.</p>'}
     ${cloud.problem ? '<button class="btn alt" id="retryLogin">Muat ulang</button>' : ''}<a href="#belajar" class="btn alt">Belajar sebagai tamu</a></div>
    <small>Progres tamu disimpan terpisah di browser ini.</small></div><img src="assets/ujian.svg" alt=""></section>`;
    if ($('#google')) $('#google').onclick = signIn;
    if ($('#retryLogin')) $('#retryLogin').onclick = () => location.reload();
    return;
  }
  if (page === 'akun') return memberPage(box, a, active);
  if (page === 'admin' && !a.admin) {
    box.innerHTML = '<p role="alert">Akun ini tidak memiliki akses admin.</p>';
    return;
  }
  box.innerHTML = '<p role="status">Memuat data…</p>';
  const failure = () => {
    if (active()) {
      box.innerHTML =
        '<p role="alert">Data belum bisa ditampilkan. Periksa koneksi dan hak akses akun.</p><button id="reloadData" class="btn alt">Coba lagi</button>';
      $('#reloadData').onclick = route;
    }
  };
  if (ranking) boardPage(box, a, active).catch(failure);
  else adminPage(box, active, failure).catch(failure);
}

function metricCards(rows) {
  return `<div class="accountMetrics">${rows.map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>`;
}
function memberPage(box, a, active) {
  const exams = state.exam.history;
  const best = exams.length ? Math.max(...exams.map((s) => examStats(s).score)) : '—';
  const guest = guestProgress();
  const canCopy =
    !a.revision &&
    !a.dirty &&
    !a.busy &&
    (guest.visited ||
      guest.labs.length ||
      guest.exam.history.length ||
      guest.saved.length ||
      Object.keys(guest.drafts).length);
  box.innerHTML = `${metricCards([
    ['Materi selesai', state.passed.length + '/45'],
    ['Latihan CSS', state.labs.length + '/22'],
    ['Riwayat ujian', exams.length],
    ['Nilai terbaik', best],
  ])}
 <div class="accountCols"><section class="examPanel">
 <span class="sub">PROFIL PESERTA</span><h2>${escapeText(a.handle)}</h2><p data-cloud-state role="status"></p>
 <div class="actions"><button id="resync" class="btn alt slim" hidden>Kirim ulang</button><button id="resolve" class="btn alt slim" hidden>Pilih salinan</button>${canCopy ? '<button id="importGuest" class="btn alt slim">Salin progres tamu</button>' : ''}<button id="profileTools" class="btn alt slim">Cadangan & progres</button><button id="logout" class="btn alt slim">Keluar</button></div>
 <h3 class="accountHistory">Ujian terakhir</h3>
 ${
   exams.length
     ? `<div class="historyList">${exams
         .slice(0, 5)
         .map(
           (s) =>
             `<a href="#ujian/hasil/${s.start}"><span>${examLabel(s)}<small>${examDate(s.end)}</small></span><strong>${examStats(s).score}</strong></a>`,
         )
         .join('')}</div>`
     : '<p>Belum ada hasil ujian latihan.</p>'
 }<a class="try-link" href="#ujian">Buka semua ujian</a>
 </section>
 <form class="examPanel accountForm"><h2>Nama di peringkat</h2>
 <p>Gunakan nama samaran. Peserta lain hanya melihat nama ini, poin, dan jumlah putaran.</p>
 <label>Nama samaran<input required id="nickname" minlength="3" maxlength="24" autocomplete="off" value="${escapeText(a.handle)}"></label>
 <small>3–24 karakter. Awali dengan huruf atau angka. Boleh memakai spasi, tanda hubung, dan garis bawah.</small>
 <label class="shareRank"><input id="shareRank" type="checkbox" ${a.visible ? 'checked' : ''}>Tampilkan saya di peringkat</label>
 ${a.hidden ? '<p>Admin sedang menyembunyikan entri ini.</p>' : ''}
 <button class="btn primary" id="updateMember">Simpan profil</button><p role="status" id="memberNote"></p>
 </form></div>`;
  updateCloudStatus();
  $('#profileTools').onclick = profile;
  $('#logout').onclick = signOut;
  $('#resync').onclick = () => flushStudy();
  if ($('#importGuest'))
    $('#importGuest').onclick = () => {
      show(
        'Salin progres tamu?',
        `<p>Pastikan progres ini milikmu. ${guest.passed.length} materi dan ${guest.exam.history.length} hasil ujian beserta catatan dan draf akan disalin. Salinan tamu tetap ada di browser ini.</p><button id="copyGuest" class="btn primary">Salin ke akun saya</button>`,
      );
      $('#copyGuest').onclick = () => {
        if (!active() || a.revision || a.dirty || a.busy) return;
        state = guest;
        save();
        route();
      };
    };
  $('#resolve').onclick = async () => {
    let remote;
    try {
      remote = await accountRpc('ru_account');
    } catch {
      toast('Coba lagi setelah terhubung.');
      return;
    }
    if (!active()) return;
    show(
      'Pilih salinan progres',
      `<p>Salinan akun memiliki ${readProgress(remote.study).passed.length} materi selesai. Salinan tab ini memiliki ${state.passed.length}. Pilihanmu mengganti seluruh progres termasuk catatan dan riwayat ujian. Unduh cadangan sebelum memilih.</p><div class="actions"><button class="btn alt slim" id="backup">Unduh progres tab ini</button><button class="btn alt slim" id="useRemote">Gunakan data akun</button><button class="btn primary slim" id="useLocal">Ganti data akun dengan tab ini</button></div>`,
    );
    $('#backup').onclick = exportStudy;
    function choose(local) {
      if (!active()) return;
      a.problem = '';
      a.revision = Number(remote.revision);
      a.dirty = false;
      if (local) queueStudy();
      else {
        state = readProgress(remote.study);
        cachePending(a);
      }
      route();
    }
    $('#useRemote').onclick = () => choose(false);
    $('#useLocal').onclick = () => choose(true);
  };
  $('.accountForm').onsubmit = async (e) => {
    e.preventDefault();
    const nick = $('#nickname').value.trim(),
      visible = $('#shareRank').checked;
    if (!/^[A-Za-z0-9][A-Za-z0-9 _-]{2,23}$/.test(nick)) {
      $('#memberNote').textContent = 'Periksa format nama samaran.';
      return;
    }
    $('#updateMember').disabled = true;
    try {
      await accountRpc('ru_profile', { p_handle: nick, p_visible: visible });
      if (cloud.member === a) {
        a.handle = nick;
        a.visible = visible;
      }
      if (active()) {
        route();
        toast('Profil tersimpan.');
      }
    } catch (error) {
      if (active()) {
        $('#memberNote').textContent =
          error.code === '23505'
            ? 'Nama ini sudah dipakai. Coba nama lain.'
            : 'Profil belum tersimpan. Coba lagi.';
        $('#updateMember').disabled = false;
      }
    }
  };
}
async function boardPage(box, a, active) {
  const [board, round] = await Promise.all([accountRpc('ru_board'), accountRpc('ru_round')]);
  if (!active()) return;
  const completed = round.points !== null;
  const total = board.history.reduce((v, r) => v + r.points, 0);
  const mine = board.mine;
  const rows = board.rows.slice();
  if (mine && !rows.some((row) => row.mine)) rows.push(mine);
  box.innerHTML = `<section class="rankIntro"><div><span class="sub">TUJUH HARI TERAKHIR</span><h2>${total} poin dari ${board.history.length} putaran</h2>
 <p>${mine ? 'Posisimu #' + mine.place + '. ' : ''}Raih 20 poin per jawaban benar. Satu putaran setiap hari, berganti pukul 00.00 WIB.</p>
 <div class="actions"><button class="btn primary slim" id="toggleRound" aria-expanded="false">${completed ? 'Lihat pembahasan · ' + round.points + '/100' : 'Mulai 5 soal'}</button><a href="#akun" class="btn alt slim">${a.visible ? 'Atur privasi' : 'Ikut tampil'}</a></div></div><img src="assets/ujian.svg" alt=""></section>
 <section class="examPanel ranked" id="round" hidden></section>
 <div class="accountCols"><section class="examPanel"><h2>Papan peringkat</h2>
 <p>50 peserta teratas berdasarkan total poin. Nilai ujian latihan tidak dihitung.</p>
 ${rows.length ? `<ol class="rankRows">${rows.map((r) => `<li class="${r.mine ? 'own' : ''}"><b>#${r.place}</b><span>${escapeText(r.handle)}${r.mine ? ' · Kamu' : ''}<small>${r.attempts} putaran</small></span><strong>${r.points} poin</strong></li>`).join('')}</ol>` : '<p>Belum ada peserta yang tampil. Selesaikan putaran dan aktifkan profil di peringkat.</p>'}
 </section><section class="examPanel"><h3>Poin harianmu</h3><p>${a.hidden ? 'Entri disembunyikan oleh admin.' : a.visible ? 'Nama samaranmu tampil setelah pengumpulan.' : 'Hanya kamu yang bisa melihat riwayat ini.'}</p>
 ${board.history.map((r) => `<div class="dayScore"><span>${escapeText(r.day)}</span><progress value="${r.points}" max="100" aria-label="Poin ${escapeText(r.day)}"></progress><b>${r.points}</b></div>`).join('') || '<p>Belum ada putaran selesai minggu ini.</p>'}</section></div>`;
  const wrap = $('#round'),
    toggle = $('#toggleRound');
  const methods = [
    'Jumlahkan lebar isi dengan dua kali padding dan dua kali border.',
    'Kurangi dua gap dari lebar total lalu bagi tiga.',
    'Kalikan nilai rem dengan ukuran font akar.',
    'Bagi jumlah yang berhasil dengan 20 lalu kalikan 100.',
    'Bagi lebar dengan 16 lalu kalikan 9.',
  ];
  wrap.innerHTML = `<h2>Putaran ${escapeText(round.day)}</h2><p>${completed ? 'Pelajari cara menghitung setiap jawaban.' : 'Isi dengan angka bulat tanpa satuan. Jawaban hanya bisa dikumpulkan sekali.'}</p><form id="rankAnswers">
 ${round.tasks.map((t, i) => `<label class="rankQuestion">${i + 1}. ${escapeText(t)}${completed ? `<span class="${round.answers[i] === round.solution[i] ? 'correct' : 'incorrect'}">Jawabanmu ${round.answers[i]} · Kunci ${round.solution[i]}</span><small>${methods[i]}</small>` : `<input required inputmode="numeric" maxlength="6" pattern="[0-9]{1,6}" placeholder="Jawaban angka">`}</label>`).join('')}
 ${completed ? '' : '<button class="btn primary" id="sendRank">Kumpulkan jawaban</button>'}
 <p role="status" id="rankNote"></p></form>`;
  toggle.onclick = () => {
    wrap.hidden = !wrap.hidden;
    toggle.setAttribute('aria-expanded', String(!wrap.hidden));
    if (!wrap.hidden) {
      wrap.scrollIntoView({ block: 'start' });
      $('input', wrap)?.focus({ preventScroll: true });
    }
  };
  if (completed) return;
  $('#rankAnswers').onsubmit = async (e) => {
    e.preventDefault();
    const answers = $$('input', wrap).map((el) => Number(el.value));
    $('#sendRank').disabled = true;
    try {
      const submitted = await accountRpc('ru_submit', { p_day: round.day, p_answers: answers });
      if (active()) {
        route();
        toast('Hasil putaranmu ' + submitted.points + ' poin.');
      }
    } catch (error) {
      if (!active()) return;
      $('#rankNote').textContent = error.message?.includes('day_changed')
        ? 'Hari sudah berganti. Buka kembali halaman peringkat.'
        : 'Gagal mengirim. Periksa koneksi dan coba lagi.';
      $('#sendRank').disabled = false;
    }
  };
}
async function adminPage(box, active, failure) {
  let page = 0,
    filter = '',
    request = 0;
  box.innerHTML = `<div id="overview"></div><section class="examPanel"><h2>Peserta</h2><p>Nilai putaran berasal dari penilaian server selama tujuh hari terakhir. Progres dan riwayat ujian latihan berasal dari akun peserta.</p>
 <form class="actions" id="adminFilter"><input aria-label="Cari nama samaran" placeholder="Cari nama samaran" maxlength="24" id="findMember"><button class="btn primary slim">Cari</button><button type="button" class="btn alt slim" id="clearFilter">Semua</button></form>
 <div id="participants" aria-live="polite"></div></section>`;
  async function load() {
    const seq = ++request;
    const stats = await accountRpc('ru_admin', { p_page: page, p_filter: filter });
    if (!active() || request !== seq) return;
    $('#overview').innerHTML = metricCards([
      ['Akun', stats.accounts],
      ['Aktif 7 hari', stats.active],
      ['Riwayat ujian', stats.exams],
      ['Putaran 7 hari', stats.rounds],
    ]);
    $('#participants').innerHTML =
      `<div class="peopleTable" tabindex="0" role="region" aria-label="Progres peserta"><table><thead><tr><th>Peserta</th><th>Materi</th><th>CSS</th><th>Ujian</th><th>Rerata poin</th><th>Peringkat</th><th>Moderasi</th></tr></thead><tbody>
  ${stats.rows.map((r, i) => `<tr><th>${escapeText(r.handle)}</th><td>${r.lessons}/45</td><td>${r.labs}/22</td><td>${r.exams}</td><td>${r.mean ?? '—'}</td><td>${r.hidden ? 'Dibatasi' : r.visible ? 'Ikut' : 'Privat'}</td><td><button class="btn alt slim" data-moderate="${i}">${r.hidden ? 'Cabut batasan' : 'Batasi'}</button></td></tr>`).join('')}</tbody></table></div>
  <div class="between moveRow"><span>${stats.count} peserta · Halaman ${page + 1}</span><div class="actions"><button class="btn alt slim" id="prior" ${!page ? 'disabled' : ''}>Sebelumnya</button><button class="btn alt slim" id="after" ${(page + 1) * 25 >= stats.count ? 'disabled' : ''}>Berikutnya</button></div></div>`;
    $('#prior').onclick = () => {
      page--;
      load().catch(failure);
    };
    $('#after').onclick = () => {
      page++;
      load().catch(failure);
    };
    $$('[data-moderate]').forEach(
      (b) =>
        (b.onclick = () => {
          const r = stats.rows[+b.dataset.moderate];
          show(
            r.hidden ? 'Cabut batasan peringkat?' : 'Batasi entri peringkat?',
            `<p>${escapeText(r.handle)} ${r.hidden ? 'bisa kembali memilih tampil di peringkat.' : 'akan disembunyikan dari peringkat. Progres dan hasil ujian tetap ada.'}</p><button class="btn primary" id="confirmMod">Konfirmasi</button>`,
          );
          $('#confirmMod').onclick = async () => {
            if (!active()) return;
            $('#confirmMod').disabled = true;
            try {
              await accountRpc('ru_moderate', { p_member: r.id, p_hide: !r.hidden });
              if (active()) {
                pop.close();
                await load();
              }
            } catch {
              if (active()) {
                pop.close();
                failure();
              }
            }
          };
        }),
    );
  }
  $('#adminFilter').onsubmit = (e) => {
    e.preventDefault();
    filter = $('#findMember').value.trim();
    page = 0;
    load().catch(failure);
  };
  $('#clearFilter').onclick = () => {
    $('#findMember').value = '';
    filter = '';
    page = 0;
    load().catch(failure);
  };
  await load();
}
