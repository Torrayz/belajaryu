// Hanya salin berkas yang diperlukan oleh versi belajar mandiri.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = new Set(['index.html']);
for (const [, file] of index.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)) files.add(file);
for (const asset of fs.readdirSync(path.join(root, 'assets'), { recursive: true })) {
  if (/\.(?:svg|png|woff2|txt)$/.test(asset)) files.add(path.join('assets', asset));
}
fs.mkdirSync(dist, { recursive: true });
for (const item of fs.readdirSync(dist, { recursive: true })) {
  const stat = fs.lstatSync(path.join(dist, item));
  if (stat.isSymbolicLink() || (!stat.isDirectory() && !files.has(item))) {
    throw new Error('Gunakan direktori dist yang bersih. Ada berkas lain di ' + item);
  }
}
for (const name of files) {
  const source = path.join(root, name);
  const output = path.join(dist, name);
  if (!fs.lstatSync(source).isFile()) throw new Error('Berkas tidak sesuai ' + name);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.copyFileSync(source, output);
}
console.log(files.size, 'berkas siap di dist/');
