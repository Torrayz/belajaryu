"""Kemasan statis RuangUI, tanpa data lokal dan dependensi pengembangan."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE = ROOT / "ruangui-offline.zip"
FILES = [
    "index.html", "style.css", "interaksi.css", "icons.js", "app.js", "materi.js",
    "pustaka.js", "latihan.js", "lanjutan.js", "eksplorasi.js", "progres.js",
    "pendalaman.js", "soal.js", "lab.js", "ujian.js", "ujian.css"
]
GUIDE = """RuangUI
Belajar UI/UX dan CSS

Ekstrak seluruh folder RuangUI dan buka index.html di browser modern.
Untuk memulai, pilih Dasar UI/UX atau buka Eksplorasi.
Buka Lab interaktif untuk latihan Flexbox, formulir, dan performa.

Menu Ujian memuat soal acak, sesi harian, hasil, dan pembahasan.
Ujian ini untuk latihan mandiri. Nilainya tersimpan di perangkat.
Di Playground, pilih satu latihan. Edit tab CSS atau gunakan tab Visual,
lalu tekan Cek hasil. Untuk membuat halaman sendiri, pilih Eksperimen bebas.
Unduh hasil HTML menyimpan salinan latihan yang sedang kamu kerjakan.

Materi, kuis, gambar, dan latihan bisa dibuka tanpa internet.
Tautan dokumentasi di halaman Referensi memerlukan koneksi.
Penyimpanan lokal bisa dibatasi saat membuka berkas di perangkat.
Gunakan menu profil dan Unduh progres untuk membuat cadangan.
Simpan berkas cadangan dengan aman karena berisi catatan dan kode milikmu.

Materi diadaptasi dari Panduan Visual UI & Frontend untuk Torrayz.
Referensi tambahan tersedia di menu Pustaka → Referensi. Lisensi Plus Jakarta Sans
disertakan di dalam folder assets.
"""


def package():
    files = {f: (ROOT / f).read_bytes() for f in FILES}
    for path in sorted((ROOT / "assets").rglob("*")):
        if path.is_file() and not path.is_symlink() and path.suffix in {".png", ".svg", ".txt", ".woff2"}:
            files[path.relative_to(ROOT).as_posix()] = path.read_bytes()
    files["BACA-DULU.txt"] = GUIDE.encode()
    with ZipFile(ARCHIVE, "w") as output:
        for name, data in files.items():
            item = ZipInfo("RuangUI/" + name)
            item.external_attr = 0o100644 << 16
            output.writestr(item, data, compress_type=ZIP_DEFLATED)
    with ZipFile(ARCHIVE) as check:
        assert check.testzip() is None
        assert all(check.read("RuangUI/" + name) == data for name, data in files.items())
    print(f"{len(files)} berkas terverifikasi dalam {ARCHIVE.name}")


if __name__ == "__main__":
    package()
