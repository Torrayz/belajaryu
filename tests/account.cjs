const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require('jsdom');
const path = require('node:path'),
  os = require('node:os'),
  fs = require('node:fs');
const { build } = require('../scripts/build.cjs');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ruang-test-'));
const read = (name) => fs.readFileSync(path.join(temp, name), 'utf8');
const cfg = {
  SUPABASE_URL: 'https://ruanguitest.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_only_for_local_test_000000',
};
const errors = [];
const vc = new VirtualConsole().on('jsdomError', (e) => errors.push(e));
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = (o) => JSON.parse(JSON.stringify(o));
const member = {
  id: '10101010-1000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: { provider: 'google' },
  user_metadata: {},
};
const authReply = {
  user: member,
  access_token: 'local.test.token',
  refresh_token: 'test-refresh',
  token_type: 'bearer',
  expires_in: 3600,
};
const account = { handle: 'Awan', revision: 0, admin: false, study: {}, visible: false, hidden: false };
const guest = { passed: [1], notes: { 1: 'tamu' }, visited: true };
let server = copy(account),
  requestLog = [],
  roundDone = false,
  moderated = false;
const reply = (data, status = 200) =>
  new Response(data == null ? null : JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
async function mock(input, options = {}) {
  try {
    const url = new URL(input.url || input),
      body = options.body ? JSON.parse(options.body) : {};
    assert.equal(url.host, 'ruanguitest.supabase.co');
    const name = url.pathname.split('/').at(-1);
    requestLog.push({ name, body });
    if (name === 'token') {
      assert.equal(body.auth_code, 'test-code');
      assert(body.code_verifier.length > 40);
      assert.equal(url.searchParams.get('grant_type'), 'pkce');
      return reply(authReply);
    }
    if (name === 'user') return reply(member);
    if (name === 'logout') return reply(null, 204);
    assert.equal(new Headers(options.headers).get('authorization'), 'Bearer local.test.token');
    if (name === 'ru_account') return reply(server);
    if (name === 'ru_sync') {
      if (server.revision !== body.p_revision)
        return reply({ code: 'P0001', message: 'revision_conflict' }, 400);
      server.study = body.p_study;
      server.revision++;
      return reply(server.revision);
    }
    if (name === 'ru_profile') {
      server.handle = body.p_handle;
      server.visible = body.p_visible;
      return reply(null, 204);
    }
    if (name === 'ru_board')
      return reply({
        rows: [],
        mine: null,
        history: roundDone ? [{ points: 80, day: '2026-12-20' }] : [],
      });
    if (name === 'ru_round')
      return reply({
        day: '2026-12-20',
        tasks: ['A', 'B', 'C', 'D', 'E'],
        points: roundDone ? 80 : null,
        answers: roundDone ? [1, 2, 3, 4, 0] : null,
        solution: roundDone ? [1, 2, 3, 4, 5] : null,
      });
    if (name === 'ru_submit') {
      assert.deepEqual(body.p_answers, [1, 2, 3, 4, 0]);
      roundDone = true;
      return reply({ points: 80 });
    }
    if (name === 'ru_admin') {
      assert(server.admin);
      return reply({
        accounts: 1,
        active: 1,
        exams: 0,
        rounds: 0,
        count: 1,
        rows: [
          {
            id: member.id,
            handle: 'Awan',
            lessons: 1,
            labs: 1,
            exams: 0,
            hidden: moderated,
            visible: true,
          },
        ],
      });
    }
    if (name === 'ru_moderate') {
      assert(server.admin);
      moderated = body.p_hide;
      return reply(null, 204);
    }
    throw Error('Unknown request ' + name);
  } catch (e) {
    errors.push(e);
    return reply({ message: 'Mock failed' }, 400);
  }
}
let w;
const q = (css) => {
  let node = w.document.querySelector(css);
  assert(node, css + ' missing on ' + w.location.hash);
  return node;
};
const click = (css) => q(css).click();
async function waitFor(fn) {
  for (let i = 0; i < 150; i++) {
    if (errors.length) throw errors[0];
    if (fn()) return;
    await delay(10);
  }
  throw Error(
    'Timeout ' + String(fn) + ' on ' + w.location.hash + ' ' + q('main').textContent.slice(0, 170),
  );
}
function go(hash) {
  w.history.replaceState({}, '', hash);
  w.api.route();
}
async function open(query, storage = {}) {
  w?.close();
  const dom = new JSDOM(read('index.html'), {
    url: 'https://example.test/' + query,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  w = dom.window;
  Object.assign(w, {
    fetch: mock,
    Headers,
    Response,
    Request,
    TextEncoder,
    TextDecoder,
    AbortController,
    AbortSignal,
    structuredClone,
  });
  Object.defineProperty(w.crypto, 'subtle', { value: globalThis.crypto.subtle });
  w.scrollTo = () => {};
  w.matchMedia = () => ({ matches: false });
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.localStorage.setItem('ruangui-data', JSON.stringify(guest));
  for (const [k, v] of Object.entries(storage)) w.sessionStorage.setItem(k, v);
  const files = [...w.document.scripts].filter((s) => s.src).map((s) => s.getAttribute('src'));
  w.eval(read(files.shift()));
  // Use the actual SDK. Only browser navigation and HTTP are simulated.
  const lib = w.supabase;
  w.supabase = {
    createClient(...args) {
      const client = lib.createClient(...args);
      const signIn = client.auth.signInWithOAuth.bind(client.auth);
      client.auth.signInWithOAuth = async (opts) => {
        const r = await signIn({ ...opts, options: { ...opts.options, skipBrowserRedirect: true } });
        w.authorize = r.data.url;
        return r;
      };
      return client;
    },
  };
  w.eval(files.map(read).join('\n') + '\nwindow.api={route,cloud,flushStudy,save,data:()=>state};');
  await waitFor(() => !w.api.cloud.starting);
}
async function test() {
  assert.throws(() => build(temp, { ...cfg, SUPABASE_PUBLISHABLE_KEY: 'sb_secret_TEST' }));
  assert.throws(() => build(temp, { REQUIRE_SUPABASE: '1' }));
  assert(build(temp, cfg));
  assert(!fs.readdirSync(temp, { recursive: true }).some((f) => /\.(zip|sql|env)$/.test(f)));
  assert(!read('app.js').includes('Unduh versi offline'));
  require('postcss').parse(read('akun.css'));
  await open('#akun');
  click('#google');
  await waitFor(() => w.authorize);
  const auth = new URL(w.authorize);
  assert.equal(auth.searchParams.get('provider'), 'google');
  assert.equal(auth.searchParams.get('redirect_to'), 'https://example.test/');
  assert(auth.searchParams.get('code_challenge'));
  const loginStorage = { ...w.sessionStorage };
  await open('?code=test-code', loginStorage);
  assert.equal(w.location.search, '');
  assert.equal(w.api.cloud.member.handle, 'Awan');
  assert.equal(w.api.data().passed.length, 0);
  click('#importGuest');
  click('#copyGuest');
  assert(await w.api.flushStudy());
  assert.deepEqual(server.study.passed, [1]);
  const original = JSON.stringify(guest);
  go('#materi/2');
  q('#note').value = 'catatan akun';
  q('#note').oninput();
  assert(await w.api.flushStudy());
  assert.equal(server.study.notes[2], 'catatan akun');
  assert.equal(w.localStorage.getItem('ruangui-data'), original);
  go('#ujian');
  click('#startExam');
  await waitFor(() => w.document.querySelector('#question'));
  click('#submitExam');
  click('#grade');
  await waitFor(() => w.document.querySelector('.scoreRing'));
  assert(await w.api.flushStudy());
  assert.equal(server.study.exam.history.length, 1);
  assert.equal(server.study.exam.history[0].score, 0);
  const storage = { ...w.sessionStorage };
  w.api.data().notes[3] = 'lokal tertunda';
  w.api.save();
  const pending = { ...w.sessionStorage };
  await open('#akun', pending);
  assert.equal(w.api.data().notes[3], 'lokal tertunda');
  assert(await w.api.flushStudy());
  assert.equal(server.study.notes[3], 'lokal tertunda');
  await open('#akun', storage);
  assert.equal(w.api.data().notes[2], 'catatan akun');
  assert.equal(w.api.data().exam.history.length, 1);
  q('#nickname').value = 'Awan Pagi';
  click('#shareRank');
  click('#updateMember');
  await waitFor(() => w.api.cloud.member.visible);
  assert.equal(server.handle, 'Awan Pagi');
  go('#admin');
  assert.match(q('#userArea').textContent, /tidak memiliki akses/);
  assert(!requestLog.some((r) => r.name === 'ru_admin'));
  go('#peringkat');
  await waitFor(() => w.document.querySelector('#toggleRound'));
  click('#toggleRound');
  [...w.document.querySelectorAll('.rankQuestion input')].forEach(
    (el, i) => (el.value = [1, 2, 3, 4, 0][i]),
  );
  click('#sendRank');
  await waitFor(() => w.document.querySelector('.rankQuestion .incorrect'));
  assert.equal(w.document.querySelectorAll('.rankQuestion .correct').length, 4);
  server.revision++;
  server.study.notes[2] = 'perangkat kedua';
  w.api.data().notes[2] = 'perangkat pertama';
  w.api.save();
  assert.equal(await w.api.flushStudy(), false);
  assert.equal(server.study.notes[2], 'perangkat kedua');
  go('#akun');
  assert(!q('#resolve').hidden);
  click('#resolve');
  await waitFor(() => w.document.querySelector('#useRemote'));
  click('#useRemote');
  assert.equal(w.api.data().notes[2], 'perangkat kedua');
  server.admin = true;
  await open('#admin', storage);
  await waitFor(() => w.document.querySelector('[data-moderate]'));
  click('[data-moderate]');
  click('#confirmMod');
  await waitFor(() => q('#participants').textContent.includes('Dibatasi'));
  assert(moderated);
  go('#akun');
  click('#logout');
  await waitFor(() => !w.api.cloud.member);
  assert.equal(w.api.data().notes[2], undefined);
  assert.equal(w.api.data().notes[1], 'tamu');
  assert.equal(w.localStorage.getItem('ruangui-data'), original);
  assert(!q('main').textContent.includes('Awan Pagi'));
  await open('?error=access_denied', loginStorage);
  assert.equal(w.api.cloud.member, null);
  assert.equal(w.location.search, '');
  assert.deepEqual(errors, []);
  console.log(
    'Supabase SDK OK (mock HTTP) — PKCE redirect, guest separation, sync, reload, conflict, ranking, admin and logout',
  );
}
test()
  .catch((e) => {
    console.error(
      e.message,
      e.stack
        ?.split('\n')
        .slice(1, 4)
        .map((s) => s.slice(0, 200)),
    );
    process.exitCode = 1;
  })
  .finally(() => {
    w?.close();
    fs.rmSync(temp, { recursive: true, force: true });
  });
