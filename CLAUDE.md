# CLAUDE.md — Meowney (dulu HerMoney): panduan proyek

Berkas ini dibaca di awal setiap chat/sesi baru. **Aplikasi sudah jadi dan dipakai nyata oleh suami dan istri.** Jangan membangun ulang, mengganti arsitektur, tema, nama, atau fitur yang sudah ada tanpa diminta. Kalau ragu, tanya dulu. Detail produk ada di `PRD_HerMoney.md` (versi 0.2, status terkini). Diperbarui: 13 Desember 2026 (Tabungan, Kelola kategori, kategori baku, pengingat tarik tunai, revisi nominal).

## Cara bekerja dengan pemilik (WAJIB)
- Pemilik adalah **orang awam**, bukan programmer. Jawab dalam **bahasa Indonesia sederhana**, langkah demi langkah, pelan, satu per satu.
- Berkas dikirim lengkap (jangan potongan kode) dan sebutkan persis berkas mana yang harus diganti. Pemilik mengunggah ke GitHub lewat **GitHub Desktop** (folder `Documents\GitHub\hermoney`) → Commit → Push origin.
- **Jangan pernah meminta pemilik menempel kunci rahasia Supabase (secret/service_role) di chat.** Pemilik mengisinya sendiri langsung di Apps Script. Istri memakai kunci rahasia terpisah miliknya sendiri.
- **Jangan menyalin rahasia/kata sandi ke folder repo GitHub.** `PDF_PASSWORD` dan `CRON_SECRET` hanya ada di Apps Script Script Properties dan Supabase Secrets. Nilai CRON_SECRET tidak ditulis di dokumen ini; pemilik mengetahuinya.
- Jangan mulai fitur baru yang tidak diminta. Setelah selesai, beri satu langkah lanjut yang masuk akal.
- Selalu uji dulu sebelum menyerahkan (mock lokal + Playwright, `node --check`), dan jujur mana yang sudah diuji end-to-end dan mana yang belum.

## Ringkasan sistem
- **Nama:** Meowney (logo kucing, ikon kepala kucing, wordmark `wordmark.png`). Kunci localStorage lama tidak diganti: `hm_theme, hm_zoom, hm_round, hm_tipx, hm_snap, hm_queue`.
- **Front-end:** HTML/CSS/JS statis (ES modules), PWA, di GitHub Pages `mudjakir.github.io/hermoney`. Tema biru "glassy", mode terang/gelap/otomatis. Antarmuka bahasa Indonesia.
- **Back-end:** Supabase (`https://wlujjpviqxzbwrhubhxr.supabase.co`): Postgres + Auth + RLS + Edge Function `notify` + pg_cron.
- **Pengguna:** satu keluarga, dua akun (Suami, Istri). Keduanya memakai aplikasi di HP (ikon di layar utama).
- **Rekening:** Mandiri Suami (pribadi), BCA Tabungan (keluarga/bersama), Mandiri Istri (pribadi).
- **Keputusan:** total keluarga = hanya rekening keluarga. Sinkron Gmail per orang (demi privasi), bukan satu Gmail bersama.

## Berkas repo (`/home/claude/hermoney/`)
`index.html` (style.css?v=24, app.js?v=34, config.js?v=3, wordmark.png?v=3) · `app.js` (aplikasi utama) · `laporan.js` (laporan PDF) · `tabungan.js` (logika murni Tabungan, tabungan.js?v=1) · `tunai.js` (logika murni pengingat tarik tunai, tunai.js?v=1) · `style.css` · `sw.js` (VER `mw-v7`, network-first) · `manifest.webmanifest` · `config.js` · gambar: `wordmark.png, logo-mark.png, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png`.
Berkas yang **tidak** diunggah ke GitHub (dipasang di tempat lain): `notify-function.ts` → Supabase Edge Functions `notify`; `gmail-sync.gs` / `gmail-sync-istri.gs` → Google Apps Script; berkas `.sql` → Supabase SQL Editor.
SQL (idempoten, sudah dijalankan): `schema.sql`, `update-notifikasi.sql`, `update-notifikasi-jadwal.sql`, `update-rekening.sql`, `update-kategori-baru.sql`, `update-anggaran-pribadi.sql`, `update-kategori-kelola.sql` (ubah nama/hapus kategori; sudah dijalankan), `update-des12.sql` (kategori baku, batas revisi nominal, kolom cash_done; **belum dijalankan pemilik**), `update-tabungan.sql` (tabungan; **belum dijalankan pemilik**, jalankan sebelum memakai menu Tabungan).

## Fitur yang sudah ada (jangan diubah tanpa diminta)
- Login, keluarga (my_family, create_family, join_family), dashboard, tambah/ubah transaksi, kategori, aturan kategori otomatis, rekening & "Sesuaikan saldo".
- Filter bulan; daftar "Transaksi terbaru" hanya menampilkan bulan terpilih.
- Anggaran **keluarga** (dihitung dari transaksi `visibility='shared'`) dan anggaran **pribadi** (`owner_id` = saya, dihitung dari semua transaksi saya). Halaman Anggaran mengikuti saklar Keluarga/Pribadi.
- Pengingat & tips pintar; banner "belum dikategorikan" memakai `needsRv(t) = needs_review && (!category || category==='Lainnya')`.
- Laporan PDF dengan diagram (donat, batang 6 bulan, anggaran, 5 teratas, saldo, cara membaca) lewat `laporan.js`; dibuka dari Pengaturan/Cadangan ("Simpan sebagai PDF" memakai window.print).
- Ekspor/cadangan; mode offline (hanya tambah transaksi, antrean sinkron); PWA.
- Notifikasi push (Web Push VAPID) lewat Edge Function `notify`:
  - transaksi baru dari email (judul "😺 Transaksi baru dari email"; bila kategori sudah terisi hanya informasi);
  - peringatan anggaran keluarga dan **pribadi** (80% / lewat), peringatan belanja per kategori;
  - ringkasan harian 20:00 WITA ("🐈 Ringkasan hari ini");
  - judul bernuansa kucing: 😺 transaksi, 😾 anggaran terlampaui, 🐱 lainnya, 🐈 ringkasan.
- Sinkron Gmail via Google Apps Script (per orang), pembaca **slip gaji PDF terkunci** (lihat bawah).

## Notifikasi & jadwal
- Edge Function `notify` (Deno), **Verify JWT dimatikan**, otentikasi sendiri: JWT pengguna **atau** header `x-cron-secret` = secret `CRON_SECRET`. Aksi: `key, subscribe, unsubscribe, slip, run`.
- pg_cron job `hermoney-notify` berjalan **tiap 1 menit** (sebelumnya 10 menit; diubah 3 Des 2026). Cek hasil: `select status_code, content, created from net._http_response order by created desc limit 3;` (200 = baik, 401 = rahasia tidak cocok).
- Apps Script `syncGmail` dipercepat jadi **tiap 1 menit** (`everyMinutes(1)`, lewat `setupTrigger` sekali), `SLIP_MAX_TRY = 360`. Status penerapannya belum dikonfirmasi pemilik.
- `service_role` butuh GRANT eksplisit: select/update pada profiles, families, accounts, budgets, categories, rules, transactions; semua hak pada push_config, push_subs, push_log. Kunci `sb_secret` baru hanya di header `apikey`.
- Chrome menampilkan notifikasi "Tap to copy the URL for this app" — itu milik Chrome, tidak bisa dihapus dari kode.

## Sinkron Gmail & slip gaji (Apps Script `gmail-sync.gs`)
- Konstanta ID rekening terisi; `SERVICE_KEY` sengaja berisi placeholder `ISI_SERVICE_ROLE_KEY` — pemilik mengisinya sendiri setelah menempel berkas.
- `insertTxn` memakai `on_conflict=external_id`, `needs_review`; visibilitas BCA→shared, Mandiri→private. Label selesai `hermoney-done`.
- Slip: `SLIP_SENDER='payroll.noreply@ppa.co.id'`, label `hermoney-slip`, rekening Mandiri Suami. Fungsi `syncSlip, insertSlip, slipFail, ulangSlip, tesSlip`. `PDF_PASSWORD` (DDMMYYYY) dan `CRON_SECRET` di Script Properties.
- Pembaca di Edge Function `notify` (aksi `slip`, wajib `x-cron-secret`): `unpdf@0.12.1` (dynamic import) → `slipFromDoc` mengambil "Total Pendapatan", "Total Potongan", "Total Transfer"; diterima hanya jika pendapatan − potongan = transfer (atau baris bank = transfer).
- Transaksi gaji: income, kategori Gaji, private, `external_id='slip-'+periode`, `needs_review:true`, tanggal = tanggal email diterima.
- **Belum terbukti end-to-end** di runtime Supabase. Uji: `tesSlip` → `HTTP 200` dan `"ok":true`. "gagal membuka PDF" berarti masalah pustaka unpdf. Pencatatan nyata baru terjadi saat slip Desember masuk (~9–11 Des).
- Istri memakai `gmail-sync-istri.gs` (OWN_NAMES miliknya, kunci rahasia terpisah). Belum dikonfirmasi selesai.

## Tema, logo, aset
- Header memakai `<img src="wordmark.png?v=3" class="logo-word">` di 3 tempat (sidebar, header mobile, layar login). Logo terbaru (telinga, cakar, ekor, garis kuning; latar transparan; mode gelap diberi cahaya biru tipis). **Jangan ubah** kecuali diminta. Saat mengganti gambar, naikkan `?v=` di `index.html`.
- Ikon (14 Des): semua ikon (icon-192/512, logo-mark, apple-touch, icon-maskable-512) dibuat dari logo TERAKHIR (utuh, tidak di-zoom). `icon-maskable-512.png?v=7` = logo utuh 67% di tengah latar gradasi biru supaya tidak terpotong di launcher Android (Oppo Find X8). Ikon 'any' = ?v=3. Wordmark di header web tidak diubah.
- Gambar kiriman pemilik kadang membawa kotak-kotak "transparan" palsu; hapus dengan flood-fill dari tepi + alpha berdasarkan saturasi tepi.
- **Awas konflik Git:** pernah muncul `<<<<<<< HEAD` di `index.html` online karena merge conflict di GitHub Desktop. Solusi: timpa dengan berkas bersih, "Use the modified file", Continue merge, Push. Cek `grep "<<<<<<<"` sebelum mengirim.

## Fitur Tabungan (Smart Savings) — dibangun 4 Des 2026, keputusan FINAL (jangan ditanyakan ulang)
Sumber keputusan: `SMART_SAVINGS_HANDOFF.md`. Ringkas:
- Menu **Tabungan** (ikon hati), mengikuti saklar Keluarga/Pribadi. Tujuan: nama, link produk opsional (hanya http/https), target, tanggal target, rekening penyimpanan.
- Database (`update-tabungan.sql`): `savings_goals` (visibility `private`|`family`, `archived`) dan `savings_entries` (kind `deposit`|`withdrawal`, status `confirmed`|`rejected`|`voided`, `txn_id`). RLS: tujuan pribadi hanya pembuatnya; tujuan keluarga hanya boleh memakai **rekening keluarga**; riwayat mengikuti tujuannya; riwayat tidak bisa dihapus (batal = `voided`). Indeks unik parsial mencegah satu transaksi dialokasikan dua kali dan penolakan ganda. Hanya transaksi MILIK SENDIRI yang boleh dialokasikan dan nominalnya harus sama. Diuji di Postgres lokal: 34/34 skenario privasi/otorisasi/hitung ganda lulus.
- Gajian: **tanggal 10** (`PAYDAY` di `tabungan.js`); email bisa datang tanggal 8–11 (jendela). Gajian bulan itu dianggap sudah masuk bila ada pemasukan kategori Gaji tanggal 8–11. Rekomendasi = `ceil(sisa target ÷ gajian tersisa)`; tidak mengarang angka bila tidak ada jadwal (tujuan pribadi hanya dihitung bila akun itu pernah menerima gaji; istri belum bekerja). Pembulatan: ke atas ke rupiah penuh (pengaturan `hm_round` hanya untuk tampilan saldo).
- Kandidat setoran/penarikan dihitung di aplikasi dari transaksi milik sendiri (transfer masuk ke rekening tujuan, pemasukan ke rekening tujuan, pengeluaran/transfer keluar dari rekening tujuan), **tidak mengubah progres sebelum dikonfirmasi**. Penarikan wajib dikonfirmasi; kandidat mirip-ganda diberi peringatan; transfer antar rekening sendiri ditandai internal.
- Pengingat lembut: `notify` mengirim "🐱 Gaji sudah masuk" saat pemasukan Gaji baru terdeteksi dan ada tujuan yang belum tercapai (tanpa nama tujuan di layar kunci, tanpa transfer otomatis; tujuan pribadi pasangan tidak ikut).
- **Kata kunci SAVINGS (keputusan pemilik, 4 Des):** bila kolom **Keterangan** (email Mandiri Livin) atau **Berita** (email BCA) memuat kata utuh `SAVINGS` (huruf besar/kecil bebas; `SAVINGSKU` tidak cocok; hanya kolom itu yang dibaca, bukan footer), transaksi dicatat `visibility='private'` sejak email dibaca, jadi pasangan tidak sempat melihatnya dan saldo rekening keluarga di layar pasangan otomatis tanpa dana itu (saldo = saldo awal + transaksi yang bisa dilihat). Khusus Mandiri → rekening sendiri di **BCA** (penerima = OWN_NAMES, bank Central Asia): dicatat sebagai `transfer` pribadi Mandiri → BCA Tabungan (nominal tanpa biaya) + pengeluaran pribadi 'Biaya transfer' terpisah; transfer ini menjadi kandidat setoran Tabungan. Tanpa kata kunci: transfer Mandiri → BCA sendiri tetap dicatat sebagai `transfer` yang **terlihat keluarga** (diperbaiki 11 Des; sebelumnya dilewati sehingga saldo BCA tidak bertambah); transfer ke rekening sendiri selain BCA tetap dilewati; BCA = keluarga. Hanya di `gmail-sync.gs` (Suami); `gmail-sync-istri.gs` belum memakainya. Diuji dengan contoh email Livin & BCA asli (format bisa berubah). Risiko: aplikasi bank asli tetap menampilkan transfernya; bila istri memakai "Sesuaikan saldo" pada BCA agar sama dengan saldo bank asli, saldo suami bisa selisih sebesar dana savings.
- Batasan yang diketahui: email BCA/Mandiri tercatat sebagai pemasukan/pengeluaran (bukan `transfer`), jadi satu transfer nyata bisa muncul dua kali di dua rekening (ditandai mungkin-ganda hanya pada satu rekening); pengeluaran rutin dari rekening penyimpanan akan muncul sebagai kandidat penarikan (pakai rekening khusus tabungan untuk mengurangi kebisingan); mengubah tujuan keluarga ke pribadi hanya dijaga di tampilan (DB tidak memeriksa catatan pasangan); perubahan nama/target tujuan belum tercatat di log.

## Kelola kategori (ubah nama / hapus) — dibangun 6 Des 2026
- Pengaturan → **Kelola kategori**. Kategori bawaan disalin sekali ke tabel `categories` tiap keluarga (`families.cats_seeded`), sehingga bawaan dan buatan sendiri diperlakukan sama; urutan lewat `created_at` (bawaan 2000-01-01, `Lainnya`/`Pemasukan Lain` selalu terakhir). Keluarga baru: aplikasi memanggil rpc `seed_categories()` sekali. Sebelum migrasi dijalankan, aplikasi memakai perilaku lama (konstanta `CAT_OUT/CAT_IN`).
- Fungsi database (security definer): `rename_category(p_old,p_new)` mengganti nama di categories, transactions (SEMUA transaksi keluarga, termasuk pribadi pasangan: hanya label kategori), budgets, rules; aturan bawaan global (family_id null) disalin ke keluarga dengan nama baru. `delete_category(p_name)` memindahkan transaksi ke `Lainnya`/`Pemasukan Lain`, menghapus anggaran kategori itu, mengalihkan aturan. **Dikunci:** `Gaji`, `Lainnya`, `Pemasukan Lain` (dipakai logika slip gaji, needsRv, Tabungan).
- `guess()` (app dan Apps Script) : kata kunci terpanjang menang, seri → aturan milik keluarga mengalahkan bawaan; kategori yang sudah dihapus tidak dipakai lagi. `gmail-sync.gs` dan `gmail-sync-istri.gs` kini mengambil `family_id` aturan (istri perlu menempel ulang skripnya agar tie-break ini berlaku).
- Diuji di Postgres lokal 35/35 (isolasi antar-keluarga, kunci, validasi nama, cascade).

## Pembaruan 12–13 Des 2026
- **Kategori baku** (`update-des12.sql`, `_std_categories`): urutan Makan, Belanja Bulanan, Transportasi, Listrik & Air, Pulsa & Internet, Hunian & Sewa, Kesehatan, Pendidikan, Hiburan, Pakaian, Asuransi, Liburan, Cicilan, Biaya Bank, Pinjaman ke Orang, Lainnya; pemasukan Gaji, Bonus & THR, Usaha, Hasil Investasi, Hadiah, Pinjaman Kembali, Pemasukan Lain. Keluarga lama hanya ditambah yang baru (Hunian & Sewa, Pakaian, Asuransi, Liburan, Biaya Bank, Bonus & THR, Usaha, Hasil Investasi, Hadiah); yang pernah dihapus tidak dikembalikan (`families.cats_std_v2`). Kategori buatan sendiri tetap ada.
- **Ikon kategori**: `CAT` (bawaan) + `CAT_WORDS` (ikon otomatis dari kata dalam nama kategori buatan sendiri, mis. Kendaraan, Bodycare, Sedekah, Keluarga) di `app.js`; ikon baru: gift, shield, plane, coffee, scissors, trend, percent, bag, pulse, family, wrench, wifi, swap, paw.
- **Transfer antar rekening tampil netral** (biru, tanpa tanda minus, "Mandiri → BCA"); bila daftar disaring per rekening tampil + (masuk) atau - (keluar). Angka saldo/total tidak berubah.
- **Rincian total** ("Dari mana angka ini?"): ketuk kartu Total Pemasukan/Pengeluaran di Beranda; daftar transaksi yang dihitung dan yang tidak (transfer, tarik tunai ke dompet). Total keluarga = transaksi `shared`; total pribadi = semua transaksi milik sendiri. Mencatat transfer manual sebagai pengeluaran akan melipatgandakan angka: jangan.
- **Riwayat Tabungan** ditata ulang (kartu kecil: jenis + tanggal, nominal +/-, status, tombol Batalkan).
- **Pengingat tarik tunai** (`tunai.js`, `notify-function.ts`): hanya untuk tarik tunai ke dompet (to_account_id terisi). Maks. 3 pengingat per penarikan: 30 menit, 3 jam, 24 jam; berhenti bila pengeluaran dari Dompet Tunai pemilik yang dicatat SESUDAH penarikan sudah sebesar penarikan (alokasi berurutan, tidak hitung ganda) atau `cash_done=true` ("Jangan ingatkan lagi"). Riwayat kirim memakai `push_log` kunci `cw-<id>-<tahap>`; tahap terlewat ditandai tanpa dikirim; ketukan notifikasi membuka `#tunai`. Di aplikasi: kartu di "Pengingat & tips" + dialog (Catat pengeluaran membuka form pengeluaran dengan rekening Dompet Tunai terpilih). Pengingat tidak membuat transaksi. Catatan: penarikan email yang dicatat belakangan memakai `created_at` aslinya.
- **Revisi nominal terbatas** (trigger `trg_limit_amount_edit`, kolom `amount_edits`): hanya transaksi `source='manual'` milik sendiri, maks. 24 jam sejak `created_at`, maks. 2 kali; transaksi email tidak bisa diubah nominalnya; tarik tunai `pending` dari email boleh disesuaikan saat dicatat; ditolak bila sudah dihitung di Tabungan (batalkan dulu). Jalur server (auth.uid() kosong) tidak dibatasi. Diuji di Postgres lokal 21/21.
- Aturan transfer Gmail: lihat bagian SAVINGS (transfer Mandiri → BCA sendiri kini selalu dicatat).

## Pelajaran penting dari sesi ini
- **JANGAN menyertakan `config.js` saat memberi paket berkas ke pemilik**: di sini isinya kunci placeholder dan menimpa `config.js` asli pemilik (aplikasi jadi tidak terbuka). `config.js` hanya diubah pemilik sendiri; saat diubah, naikkan `?v=` pada impornya di `app.js`.
- Proyek Supabase ini **tidak memberi GRANT otomatis** pada tabel baru: setiap migrasi harus menyertakan `grant ... to authenticated` (dan `service_role` bila dipakai `notify`), kalau tidak aplikasi menampilkan `permission denied`.
- Dialog Tabungan dibuat ringkas agar muat tanpa scroll (uji di lebar 320–412px); logo header mobile 42–46px dengan jarak kiri 6px.

## Uji lokal (scratchpad)
Mock `site/` (app.js baris 1 harus `import { createClient } from './mock-sb.js';`), `python -m http.server 8765` (sering mati, restart), Playwright, `node --check` (untuk .ts/.gs salin ke .mjs dan hapus baris import).

## Aturan produk inti (tetap berlaku)
1. Privasi ditegakkan di database (RLS), bukan hanya di tampilan.
2. Hanya data yang dibagikan/rekening keluarga yang masuk dashboard keluarga.
3. Tarik tunai = transfer ke dompet tunai, bukan pengeluaran. Transfer internal tidak masuk total.
4. Uang disimpan sebagai bilangan bulat rupiah.
5. Jangan pernah meminta/menyimpan PIN, OTP, kata sandi bank atau Gmail. Jangan scraping m-banking.
6. Data email ambigu **tidak ditebak**: tandai `needs_review`. Duplikat dicegah dengan `external_id`.
7. Jangan klaim integrasi berfungsi sebelum diuji dengan data nyata.

## Belum dibangun
Excel dengan grafik; pulihkan dari cadangan; onboarding pengguna baru (jalur tanpa Gmail); asisten AI; offline hanya tambah transaksi.
**Syarat go-public:** verifikasi scope Gmail terbatas (CASA, tahunan), kebijakan privasi, hapus akun, UU PDP, Supabase Pro, uji tertutup Play Store (12 penguji / 14 hari), APK via TWA dengan domain sendiri.

## Tugas tertunda pemilik (belum terkonfirmasi)
- Unggah ke GitHub: `wordmark.png`, `index.html`, `style.css` terbaru; pastikan tidak ada tanda konflik.
- Deploy `notify-function.ts` terbaru, jalankan SQL jadwal 1 menit, ubah Apps Script ke 1 menit lalu jalankan `setupTrigger`.
- Apps Script slip: tempel `gmail-sync.gs`, isi `SERVICE_KEY`, jalankan `syncGmail` sekali, isi `PDF_PASSWORD` dan `CRON_SECRET`, jalankan `tesSlip`.
- Filter Gmail "Transaksi Bank": `from:(bankmandiri.co.id OR bca.co.id) subject:(berhasil OR journal)` → Skip Inbox, label Transaksi Bank, terapkan ke percakapan lama (istri: `from:(bankmandiri.co.id)`).
- Istri: aktifkan notifikasi di HP, pasang `gmail-sync-istri.gs`, pasang ulang ikon Meowney.
