# STATUS — Cloud9 x JetBrains Category 3 (Event Mini Game)

Updated 2026-12-27 malam (slice polish/QA selesai; WebStorm slice berikutnya).
Plan: submit ≤3 Jan 2027 (official deadline 12 Jan 2027 11:00 PT / 13 Jan 02:00 WIB).

## Konsep terkunci: SKYHOOK — Grapple the Storm
75-detik, one-button (hold = grapple & swing, release = fly), thread gold
rings, grab stars, dodge storm clouds, combo multiplier, rank title,
leaderboard lokal offline + mode display monitor kedua (`?display=1`),
attract screen, ESC/idle reset antar pemain. Browser statis offline,
nol aset eksternal, art digambar kode, audio WebAudio sintesis.

## Aturan resmi (cloud9.devpost.com/details/submission-specifics, dicek 27 Des)
- Wajib ≥1 tool JetBrains (IDE/WebStorm/Rider/Junie/Air); Rider
  direkomendasikan kategori 3. Stage-1 pass/fail: fit kategori + pemakaian
  JetBrains masuk akal. Commit `.idea/` disarankan sebagai bukti.
- Submit: working project link, repo publik, demo video publik ≤3 menit
  YouTube, methodology write-up, tooling explanation.
- Kategori 3: sesi <3 menit, kontrol simpel tanpa tutorial, loop lengkap
  start→play→score screen, reset bersih, stabil sesi panjang. Tema Riot
  harus orisinal (kita orisinal penuh, tanpa IP Riot/Cloud9).
- Judging 5 kriteria bobot sama: Technological Implementation, Design,
  Potential Impact, Quality of Idea, Presentation. Juri boleh hanya menilai
  teks/gambar/video ≤3 menit — screenshot pertama + video menentukan.
- Prize kategori: juara $6.000 + GDC trip, runner-up $2.000; bonus Best
  AI-Powered Workflow Story $1.000 (case study/video terpisah).

## Celah pesaing (galeri Devpost publik, 27 Des)
- Lapangan jenuh aim/reaction trainer: Reflex Arena, Cloud9 Aim Rush,
  C9 Aim Trainer, Sky Drill, Skybreak — semua flick/reaction/tracking,
  leaderboard lokal, rank title, WebStorm + AI showcase. Judul pola
  Sky/Cloud/Aim.
- Celah kita: mekanik grapple-swing one-button (bukan aim), visual langit
  pulau melayang + ring emas terbaca di thumbnail, judul SKYHOOK beda pola.
- Kelemahan kita vs mereka: bukti JetBrains belum ada (belum registrasi/
  klaim kode), belum ada video, polish/soak test mereka lebih dalam
  (Playwright, inspeksi WebStorm tercommit). Itu sisa kerja di bawah.

## Progres terverifikasi hari ini
- `index.html` + `style.css` + `game.js` (~14 KB JS): menu attract, HUD
  score/time/combo, fisika pendulum grapple, ring/star/storm, partikel,
  floating score, rank end screen, initials + leaderboard localStorage,
  display mode, idle/ESC reset, audio sintesis.
- `node --check game.js` lulus. Screenshot Chrome headless 1280×720:
  `docs/shot-menu.png`, `docs/shot-play.png`, `docs/shot-end.png`,
  digabung `docs/contact-sheet.jpg` — dilihat ulang, terbaca & menjual.
- README draft (bagian JetBrains ditandai TODO jujur).

## Sisa kerja sampai submit 3 Jan
1. **Tuan Muda:** daftar Devpost + join Cloud9, klaim kode JetBrains gratis
   (All Products/AI Ultimate, selama persediaan) — akun atas nama beliau.
2. Buka proyek di WebStorm/Rider sungguhan, commit `.idea/`, jalankan
   formatter + inspections, simpan laporan (bukti Stage-1 + kriteria Tech).
3. Polish: playtest manusia (skor wajar?), soak/idle test, mobile touch,
   `LICENSE` MIT, `AI_WORKFLOW.md` untuk bonus $1.000.
4. Repo publik GitHub + demo link statis (GitHub Pages).
5. Demo video ≤3 menit (gameplay loop penuh di 30 detik pertama) upload
   Kamala Clips, methodology + tooling write-up, submit Devpost ≤3 Jan,
   verifikasi tersimpan.

## Peluang jujur
Cash prize kategori (juara/runner-up): **2–4%**; juara kategori <1%.
Dasar: ~6.097 terdaftar, estimasi ~160 submission mini-game, beberapa
pesaing publik sudah sangat polished; diferensiasi mekanik + visual
mengangkat kita dari kerumunan aim-trainer tapi bukti JetBrains/video
belum ada. Bonus AI Workflow Story: peluang terpisah, naik bila
`AI_WORKFLOW.md` + bukti inspeksi WebStorm rapi.

## QA malam 27 Des (bot playtest headless, 5 seed × 4 strategi)
- Temuan: dunia habis di x=26.000 padahal bot ritme mencapai 32–40k
  (sepertiga akhir run kosong); kecepatan tak terbatas (vx s.d. 1.330);
  menahan tombol terus bisa nyangkut berayun; idle-reset end screen tidak
  pernah jalan dan start setelah menu lama bisa langsung balik ke menu;
  skor bot ritme 10,1–11,4k melewati rank Sky Legend 9k.
- Perbaikan terpasang & terverifikasi ulang (`node --check` + simulasi +
  screenshot headless 1280×720 dan mobile 390×844): dunia diperpanjang ke
  62.000, vx dibatasi 860, jendela hit ring menyesuaikan kecepatan,
  grapple lepas otomatis setelah 1,6 detik (tanpa re-grapple selama tombol
  masih ditahan), idle end screen 60 detik balik menu, pointercancel/blur
  melepas grapple, audio resume, bintang 60→30 poin, CSS mobile, LICENSE
  MIT ditambahkan (README sudah mengklaimnya).
- Hasil sesudah: bot ritme 5,8–9,1k (6–9 ring), tanpa input ~1,5k,
  tahan terus ~1,5k dan tidak nyangkut. Rank threshold masuk akal.
- Risiko jadwal baru: kode JetBrains gratis dikirim maks 5 hari kerja
  sejak registrasi 27 Des — bisa tiba setelah target submit 3 Jan
  (libur akhir tahun). Bukti tool JetBrains tidak boleh menunggu kode itu;
  jalur alternatif resmi sedang diverifikasi.
- Verifikasi jalur JetBrains (sumber resmi JetBrains, 27 Des malam):
  WebStorm 30-day trial adalah jalur terbersih — anonymous untuk pengguna
  baru, tanpa login, dan User Agreement §3.2 mengizinkan pemakaian
  komersial maupun non-komersial selama trial, jadi ambiguitas hadiah
  hackathon hilang. Lisensi non-commercial gratis ada tapi definisi
  commercial advantage/monetary compensation membuatnya abu-abu untuk
  lomba berhadiah; jangan jadikan andalan. Rencana: install WebStorm
  trial di VM, buka proyek sekali (GUI/virtual display) agar `.idea/`
  ter-generate IDE, jalankan inspection + formatter CLI
  (`webstorm.sh inspect` / `webstorm.sh format`), perbaiki temuan nyata,
  commit `.idea/` tanpa file personal (workspace.xml dll.), tulis
  ringkasan di README/JETBRAINS.md + screenshot untuk galeri/video.
  Kode email tetap diaktifkan bila tiba, tapi tidak ditunggu. Junie Lite
  gratis opsional sebagai bukti tambahan; homepage menyebut offer s.d.
  31 Des 2026, jadi bila dipakai lakukan sebelum itu.

## Slice polish/QA malam 27 Des (sesi ini, terverifikasi)
- Harness permanen `tools/qa.js` (`node tools/qa.js all`, ~13 dtk):
  11 strategi bot × 8 seed (no-input/hold/tap-spam 3 rate/ritme 3/
  novice/mid/expert) + soak (attract 2 jam, 60 run beruntun reset
  bersih, idle end 60 dtk, leaderboard korup, save flow, cap
  partikel, frame cost 0,31 ms stub). Semua hijau, exit 0.
- Bug nyata ditemukan & diperbaiki: **tap-spam exploit** (median
  8.741 → ≤1.727; boost release diskala durasi swing + cooldown
  re-grapple 0,25 dtk + pump ramp), **combo snowball** (expert 1 seed
  27.637 → maks 11.328; combo decay 6 dtk/level, ring 300+75×(combo−1),
  bintang 10+5×combo, jarak tanpa multiplier combo), **leaderboard
  korup crash saat boot** (sanitasi load + setItem try/catch),
  partikel/trail beku di menu, partikel tembus 526 (cap 320), panel
  mobile portrait overflow, dunia 62k→80k. Windowed scan entitas
  x-sorted: soak 60 run 33,8→1,4 dtk.
- Balance final (median): no-input 1.346, hold 1.310, tap-spam ≤1.727,
  novice 1.932, mid 3.601, ritme terbaik 4.672 (maks 7.052), expert
  maks 11.328 (12 ring). Rank: Hopper 1.800 / Runner 3.200 / Storm
  5.200 / Legend 8.000 — Legend langka tapi terjangkau.
- Polish: anchor target berdenyut (yang menyala = yang digrapple),
  hint 6 detik pertama, "SO CLOSE!" near-miss, combo pop/decay float,
  HUD low-time merah, speed lines, autofocus initials (pointer:fine
  saja), touch-action none, blur/visibility release, portrait CSS +
  rotate hint.
- Screenshot baru 1280×720 menu/play/end/display + mobile 390×844
  menu/play/end di `docs/`, contact sheet 2×2 diperbarui, dilihat ulang.
- `AI_WORKFLOW.md` draft bonus dilengkapi (angka QA 2 ronde, bagian
  JetBrains jujur PENDING), README final jujur (skoring/QA akurat,
  JetBrains belum diklaim), `docs/VIDEO-PLAN.md` shot list 11 shot
  target 2:35 ≤3:00 + aturan kejujuran edit + checklist upload.
- Repo git lokal bersih: branch `main`, 1 commit `2f5d992`, `.gitignore`
  siap WebStorm (workspace.xml dll. diabaikan, `.idea/` bersama boleh
  commit). Identitas commit lokal "Kantor Muse <kantor-muse@localhost>"
  — amend author sebelum push bila Tuan Muda mau nama beliau.
  Belum push/submit/bayar apa pun; WebStorm belum diinstall (slice
  terpisah sesuai instruksi).

## Sisa kerja setelah slice ini
1. **Tuan Muda:** daftar Devpost + join Cloud9, klaim kode JetBrains.
2. Slice WebStorm trial: install, buka proyek (GUI), commit `.idea/`,
   inspection + formatter CLI, perbaiki temuan, isi bagian JetBrains
   di README/AI_WORKFLOW + screenshot.
3. Playtest manusia 1–2 run (rasa swing/skor wajar di tangan nyata).
4. Repo publik GitHub + GitHub Pages (setelah persetujuan push).
5. Rekam video sesuai `docs/VIDEO-PLAN.md`, upload Kamala Clips,
   methodology + tooling write-up, submit Devpost ≤3 Jan, verifikasi.

## Peluang jujur (diperbarui)
Cash prize kategori: tetap **2–4%**, juara <1% — polish/QA menutup
celah kualitas tapi bukti JetBrains + video (dua penentu Stage-1 dan
kriteria Presentation) belum ada; angka naik hanya setelah keduanya
nyata. Bonus AI Workflow Story: draft kini kuat dan reproducible;
peluangnya di atas peluang kategori, naik lagi bila bukti WebStorm
masuk sebelum submit.
