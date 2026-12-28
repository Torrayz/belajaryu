const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
function build(dest, env) {
  const url = (env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  const enabled = !!(url && key);
  if (url || key || env.REQUIRE_SUPABASE === '1') {
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) || !/^sb_publishable_[\w-]{16,}$/.test(key)) {
      throw new Error(
        'Siapkan SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY. Hanya kunci sb_publishable_ yang diizinkan.',
      );
    }
  }
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const statics = [...index.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)].map((m) => m[1]);
  const files = new Map(statics.map((name) => [name, path.join(root, name)]));
  for (const name of fs.readdirSync(path.join(root, 'assets'), { recursive: true })) {
    const src = path.join(root, 'assets', name);
    if (/\.(?:svg|png|txt|woff2)$/.test(name) && fs.lstatSync(src).isFile())
      files.set(path.join('assets', name), src);
  }
  if (enabled) {
    files.set('supabase.js', path.join(root, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'));
    files.set('supabase-license.txt', path.join(root, 'node_modules/@supabase/supabase-js/LICENSE'));
  }
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(dest, { recursive: true })) {
    const f = path.join(dest, name);
    if (
      fs.lstatSync(f).isSymbolicLink() ||
      (!fs.lstatSync(f).isDirectory() && !files.has(name) && name !== 'index.html')
    )
      throw new Error('Gunakan folder keluaran bersih. Ada berkas lain di ' + name);
  }
  for (const [name, src] of files) {
    const target = path.join(dest, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(src, target);
  }
  const config = enabled
    ? `<meta name="ruang-url" content="${url}"><meta name="ruang-key" content="${key}"><script defer src="supabase.js"></script>`
    : '';
  if (!index.includes('<!-- ruang-config -->')) throw new Error('Konfigurasi HTML tidak ditemukan');
  fs.writeFileSync(path.join(dest, 'index.html'), index.replace(/^[ \t]*<!-- ruang-config -->/m, config));
  return enabled;
}
if (require.main === module) {
  const enabled = build(path.join(root, 'dist'), process.env);
  console.log(
    enabled ? 'Dist siap dengan SDK Supabase.' : 'Dist mode tamu. Supabase belum dikonfigurasi.',
  );
}
module.exports = { build };
