const { PGlite } = require('@electric-sql/pglite');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const migration = fs.readFileSync(
  path.join(__dirname, '../supabase/migrations/202612280001_ruangui.sql'),
  'utf8',
);
const a = '10101010-1000-4000-8000-000000000001',
  b = '10101010-1000-4000-8000-000000000002';
async function test() {
  const db = new PGlite();
  const value = async (code, params = []) =>
    (await db.query('select ' + code + ' as result', params)).rows[0].result;
  const login = async (id) =>
    db.exec(`reset role;set role authenticated;set "request.jwt.claim.sub"='${id}';`);
  try {
    await db.exec(`create schema auth;
 create role anon nologin;create role authenticated nologin;
 create table auth.users(id uuid primary key, email_confirmed_at timestamptz,raw_app_meta_data jsonb,email text);
 create table auth.identities(user_id uuid,provider text,identity_data jsonb);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 insert into auth.users values ('${a}',now(),'{"providers":["google"]}','learner@example.test'),('${b}',now(),'{"provider":"google"}','owner@example.test');
 insert into auth.identities values ('${a}','google','{"email":"learner@example.test","email_verified":true}'),('${b}','google','{"email":"owner@example.test","email_verified":false}');
 `);
    await db.exec(migration);
    await db.exec("insert into ruang_private.admin_invite(email) values ('owner@example.test')");
    await db.exec('set role anon');
    for (const rpc of ['ru_account()', 'ru_admin()', 'ru_board()', 'ru_round()'])
      await assert.rejects(value(rpc), /permission denied/);
    await login(a);
    const user = await value('ru_account()');
    assert.equal(user.admin, false);
    assert.equal(user.visible, false);
    assert.equal(user.revision, 0);
    await assert.rejects(value('ru_admin()'), /admin_required/);
    await assert.rejects(value('ru_moderate($1,true)', [b]), /admin_required/);
    await assert.rejects(db.exec('select * from ruang_private.members'), /permission denied/);
    await assert.rejects(
      db.exec(`insert into ruang_private.admins values ('${a}')`),
      /permission denied/,
    );
    const data = {
      passed: [1, 2],
      labs: ['flex'],
      notes: { 1: 'pribadi' },
      admin: true,
      exam: { history: [{ score: 100 }] },
    };
    assert.equal(Number(await value('ru_sync(0,$1)', [JSON.stringify(data)])), 1);
    await assert.rejects(value('ru_sync(0,$1)', [JSON.stringify(data)]), /revision_conflict/);
    assert.deepEqual((await value('ru_account()')).study, data);
    await assert.rejects(value('ru_admin()'), /admin_required/);
    await assert.rejects(value("ru_sync(1,'{}'::jsonb)"), /bad_study/);
    await assert.rejects(value("ru_profile('<script>',true)"), /valid_handle/);
    await value("ru_profile('Sakura',true)");
    assert.equal((await value('ru_board()')).rows.length, 0);
    const first = await value('ru_round()');
    assert.deepEqual(first, await value('ru_round()'));
    assert.equal(first.solution, null);
    await assert.rejects(value("ru_submit('2001-01-02','[0,0,0,0,0]')"), /day_changed/);
    await assert.rejects(value("ru_submit($1,'[0,0,0,0]')", [first.day]), /bad_answers/);
    await assert.rejects(value("ru_submit($1,'[0,0,0,0,null]')", [first.day]), /bad_answers/);
    const [box, grid, rem, ux, ratio] = first.tasks.map((t) => t.match(/\d+/g).map(Number));
    const answers = [
      box[0] + 2 * (box[1] + box[2]),
      (grid[0] - 2 * grid[1]) / 3,
      rem[0] * rem[1],
      ux[1] * 5,
      (ratio[0] * 9) / 16,
    ];
    const result = await value('ru_submit($1,$2)', [first.day, JSON.stringify(answers)]);
    assert.equal(result.points, 100);
    assert.deepEqual(result.solution, answers);
    assert.equal((await value("ru_submit($1,'[0,0,0,0,0]')", [first.day])).points, 100);
    await login(b);
    assert.deepEqual((await value('ru_account()')).study, {});
    await assert.rejects(value("ru_profile('sakura',true)"), /unique/);
    const board = await value('ru_board()');
    assert.equal(board.rows[0].handle, 'Sakura');
    assert.equal(board.mine, null);
    assert.equal(board.history.length, 0);
    assert(!JSON.stringify(board).includes(a));
    assert(!JSON.stringify(board).includes('pribadi'));
    assert.equal((await value('ru_round()')).solution, null);
    assert.equal((await value("ru_submit($1,'[0,0,0,0,0]')", [first.day])).points, 0);
    assert.equal((await value('ru_board()')).rows.length, 1);
    assert.equal((await value('ru_account()')).admin, false);
    await assert.rejects(db.exec('select * from ruang_private.admin_invite'), /permission denied/);
    await db.exec(
      `reset role;update auth.identities set identity_data='{"email":"Owner@example.test","email_verified":true}' where user_id='${b}';`,
    );
    await login(b);
    assert.equal((await value('ru_account()')).admin, true);
    const stats = await value('ru_admin()');
    assert.equal(stats.accounts, 2);
    assert.equal(stats.exams, 1);
    assert.equal(stats.rounds, 2);
    assert(!JSON.stringify(stats).includes('pribadi'));
    assert.equal((await value("ru_admin('sAk',0)")).count, 1);
    await value('ru_moderate($1,true)', [a]);
    await db.exec(`reset role;delete from ruang_private.admins where user_id='${b}';`);
    await login(b);
    assert.equal((await value('ru_account()')).admin, false);
    await assert.rejects(value('ru_admin()'), /admin_required/);
    await login(a);
    await value("ru_profile('Sakura2',true)");
    assert.equal((await value('ru_board()')).rows.length, 0);
    assert.equal((await value('ru_board()')).history[0].points, 100);
    assert.equal((await value('ru_account()')).study.notes[1], 'pribadi');
    await db.exec(
      `reset role;update auth.users set raw_app_meta_data='{"provider":"email"}' where id='${a}';`,
    );
    await login(a);
    await assert.rejects(value('ru_account()'), /google_required/);
    console.log(
      'PostgreSQL OK — isolation, conflicts, grants, server grading, alias privacy, moderation and admin controls',
    );
  } finally {
    await db.close();
  }
}
test().catch((e) => {
  console.error(e.message, e.where || '', e.stack.split('\n').slice(-4));
  process.exitCode = 1;
});
