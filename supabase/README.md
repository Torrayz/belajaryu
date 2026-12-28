# Mengaktifkan akun RuangUI

Situs bisa berjalan dalam mode tamu. Fitur akun memerlukan satu proyek Supabase, penyedia Google, dan build yang diarahkan ke proyek yang sama. Instalasi ini memakai Supabase Auth dan PostgreSQL. Tidak perlu menyimpan kunci server di browser.

## 1. Siapkan database

Jalankan [migrasi RuangUI](migrations/202612280001_ruangui.sql) satu kali melalui SQL Editor proyek yang dituju atau gunakan alur migrasi Supabase CLI yang sudah terhubung. Simpan skema `ruang_private` di luar daftar skema Data API yang diekspos. Aktifkan skema `public` untuk fungsi RPC.

Keempat tabel mengaktifkan RLS dan menolak akses langsung dari peran klien. Fungsi `ru_account`, `ru_profile`, `ru_sync`, `ru_board`, `ru_round`, dan `ru_submit` membaca identitas dari `auth.uid()`. Fungsi `ru_admin` serta `ru_moderate` memeriksa keanggotaan tabel admin pada setiap panggilan. Jangan berikan izin tabel langsung kepada `anon` atau `authenticated`.

## 2. Aktifkan Google

1. Buka **Authentication → Sign In / Providers → Google** di Supabase. Salin callback URL yang ditampilkan. Bentuk umumnya `https://<project-ref>.supabase.co/auth/v1/callback`.
2. Di Google Cloud, buat klien OAuth untuk aplikasi web. Isi origin JavaScript dengan domain RuangUI. Tambahkan callback URL Supabase ke **Authorized redirect URIs**. Jika aplikasi Google masih dalam mode pengujian, daftarkan akun penguji.
3. Masukkan Client ID dan Client Secret langsung ke penyedia Google di Supabase. Aktifkan penyedia dan simpan. Untuk aplikasi khusus Google, matikan penyedia lain yang tidak dipakai di proyek khusus RuangUI.
4. Di **Authentication → URL Configuration**, tetapkan Site URL dan tambahkan alamat aplikasi yang tepat ke Redirect URLs. Untuk situs saat ini gunakan `https://ruangui-belajar.violetechidna16.chatgpt.site/`. Untuk pengujian lokal tambahkan `http://localhost:5173/` jika memakai port itu. Hindari wildcard publik. Callback harus kembali ke tab asal agar verifier PKCE tetap tersedia.

Rujukan resmi tersedia di [Google Auth di Supabase](https://supabase.com/docs/guides/auth/social-login/auth-google), [redirect URL](https://supabase.com/docs/guides/auth/redirect-urls), dan [alur PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow).

## 3. Siapkan build

Gunakan Node.js 22 atau lebih baru. Sediakan kedua variabel lingkungan di proses build. Salin Project URL dan publishable key dari Supabase **Connect**. Keduanya akan terlihat oleh browser. Simpan rahasia Google, password database, access token, dan kunci server hanya di layanan yang memerlukannya.

```sh
npm ci
npm test
SUPABASE_URL="https://<project-ref>.supabase.co" \
SUPABASE_PUBLISHABLE_KEY="sb_publishable_<ganti-dengan-kunci-publik>" \
REQUIRE_SUPABASE=1 npm run build
```

Terbitkan hanya isi `dist/`. Proses build membatasi aset yang disalin dan menolak kunci selain format `sb_publishable_`. Gunakan `REQUIRE_SUPABASE=1` pada rilis yang harus memiliki login. Dengan kedua variabel Supabase kosong tanpa opsi tersebut, hasil build menggunakan mode tamu. Pengujian lokal dapat memakai `python3 -m http.server 5173 --bind 127.0.0.1 --directory dist`.

## 4. Tetapkan admin pertama

Tambahkan undangan satu kali melalui SQL Editor proyek Supabase. Ganti alamat contoh dengan alamat Google pemilik. Jangan menyimpan alamat pribadi dalam repositori. Hanya pemilik database yang mengisi tabel undangan.

```sql
insert into ruang_private.admin_invite(email)
values (lower('pemilik@example.test'));
```

Ketika akun masuk, database memeriksa kecocokan email pengguna dan email terverifikasi pada identitas Google. Jika cocok, undangan dipakai satu kali dan peran dikaitkan dengan UUID Supabase. Jika perlu membatalkan undangan yang belum diklaim, hapus barisnya dari `ruang_private.admin_invite` melalui SQL Editor.

Muat ulang aplikasi lalu buka `#admin`. Hak tidak diberikan otomatis kepada pendaftar pertama. Untuk mencabut hak, gunakan SQL Editor dengan UUID yang sudah diperiksa.

```sql
delete from ruang_private.admins
where user_id = '<UUID-ADMIN>'::uuid;
```

## 5. Uji sebelum membuka akses

- Gunakan dua akun Google berbeda. Isi catatan dan selesaikan satu ujian di akun pertama. Masuk kembali di perangkat lain, lalu bandingkan hasilnya. Pastikan akun kedua tidak melihat riwayat pribadi pertama.
- Ubah data yang sama dari dua tab. Saat terjadi konflik, pilih salinan yang dipertahankan. Cadangkan isi tab sebelum mengganti progres.
- Kirim putaran peringkat dan muat ulang. Nilai dihitung di server satu kali per hari WIB. Pastikan peserta yang memilih privat tidak muncul di daftar peserta lain.
- Buka `#admin` dari akun biasa dan pastikan akses ditolak. Sebagai admin, coba batasi satu peserta penguji, lalu cabut kembali batasannya. Tindakan ini tidak menghapus progres dan tidak memaksa profil privat muncul di peringkat.
- Keluar dari akun pada perangkat bersama. Sesi disimpan di `sessionStorage` tab. Data tamu di `localStorage` tetap terpisah. Maksimum data belajar per akun adalah 1 MiB berdasarkan ukuran teks JSON di PostgreSQL.

Akses ke situs tetap mengikuti pengaturan hosting. Login Google aplikasi berlaku setelah pengguna berhasil membuka situs.
