# 🤖 AGENTS.md — Aturan Kerja AI Agent (Frontend Web Desa Cibatu)

Dokumen ini adalah instruksi operasional wajib bagi AI agent dan pengembang yang bekerja di repositori **Frontend Web Warga Desa Cibatu** (`cibatu-vibe-ai`).

---

## 1. Alur Kerja Git & Percabangan
- **Branch Terpisah:** Selalu buat dan bekerja di branch fitur/perbaikan (`feat/*`, `fix/*`, `chore/*`). Dilarang keras push atau commit langsung ke branch `main`.
- **Commit Kecil & Rapi:** Terapkan aturan *1 perubahan logis = 1 commit* dengan format [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `chore:`, `test:`, `docs:`).
- **Batasan Tindakan Git:** Agent dilarang menjalankan `git merge` ke `main`, `git push`, maupun `git tag`. Ketiga tindakan ini sepenuhnya wewenang pemilik proyek.
- **Kontrak Lintas Repo:** Perubahan protokol proxy (`CIBATU-PROXY-V2`) atau API publik wajib diterapkan di `sistem-desa-cibatu` dan `cibatu-vibe-ai` pada branch bernama sama, mengacu `docs/proxy-signature.md`, serta dicatat di `docs/COMPATIBILITY.md`.

---

## 1B. Changelog & Manajemen Versi (SemVer)
- **Changelog Harian:** Setiap commit wajib dicatat pada `docs/changelogs/YYYY-MM-DD_<topik>.md` (waktu, tipe, ringkasan, file, commit, test, dampak/risiko, rollback, tindakan manual). Jangan membuat commit terpisah hanya untuk memperbarui hash commit.
- **Skema Versi:** SemVer `MAJOR.MINOR.PATCH` dengan annotated tag `vX.Y.Z` (melanjutkan seri `1.x` → `2.x`). Versi hanya naik saat persiapan merge ke `main`, bukan tiap commit di branch kerja.
- **Aturan Kenaikan:** `fix`/`security`/`chore` = **PATCH**, `feat` = **MINOR**, *breaking change* (kontrak proxy, perubahan endpoint/env merusak) = **MAJOR**.
- **Sumber Kebenaran Tunggal:** Field `"version"` di `package.json`. Dilarang memakai `npm version` dengan pembuatan commit/tag otomatis (gunakan `--no-git-tag-version` atau edit langsung). Nomor versi aplikasi tidak diekspos ke endpoint/header publik.
- **Ringkasan Rilis & Prosedur:** Catat ringkasan rilis di `CHANGELOG.md` root (*Keep a Changelog*: `Added`/`Changed`/`Fixed`/`Security`/`Removed`) dengan tautan ke `docs/changelogs/`. Pada commit terakhir branch siap merge, agent menyiapkan `chore(release): vX.Y.Z` (`package.json`, `CHANGELOG.md` beserta catatan migrasi/rollback, dan `docs/COMPATIBILITY.md` bila relevan) lalu memberikan perintah `git tag -a vX.Y.Z -m "..."` untuk dijalankan pemilik proyek setelah merge.

---

## 2. Keamanan & Perlindungan Rahasia (Zero Secrets Leak)
- **Larangan Prefiks Klien:** Dilarang keras memberi prefiks `NEXT_PUBLIC_` pada kunci rahasia, proxy key, API key, atau token backend. Variabel dengan prefiks `NEXT_PUBLIC_` akan dibake oleh compiler Next.js ke bundle JavaScript browser!
- **Larangan Hardcode:** Dilarang menuliskan secret key, token, atau kata sandi default langsung di dalam kode sumber (`fallback string`).
- **File Environment:** Dilarang meng-commit berkas `.env`, `.env.local`, `.env.production`. Pastikan seluruh variasi `.env*` terdaftar di `.gitignore`. Sediakan hanya `.env.example` tanpa nilai nyata.

---

## 3. Perlindungan Data Pribadi Warga (UU No. 27/2022 - UU PDP)
- **Larangan PII di Browser Storage:** Dilarang menyimpan NIK, nomor KK, tanggal lahir, nama ibu, dan dokumen kependudukan di `localStorage`, `sessionStorage`, atau cookies.
- **Larangan PII di URL:** Dilarang mengirimkan NIK atau tanggal lahir melalui query string / URL (metode HTTP GET). Gunakan metode HTTP POST dengan payload JSON di dalam body request.
- **Logging Sanitasi:** Dilarang mencetak NIK, tanggal lahir, nomor KK, atau data identitas warga ke dalam log server, console browser (`console.log`), pesan commit, atau dokumen publik. Terapkan fungsi redaksi NIK (16 digit) pada pesan error.

---

## 4. Quality Gate, Standar Kode & ATURAN BUKTI
- **Verifikasi Wajib:** Setiap perubahan wajib lolos `npm run lint`, `npm test`, `npm run build`, serta pemeriksaan `npm audit --omit=dev` (laporkan output nyata tanpa melonggarkan aturan/test).
- **Kebersihan Diff:** Periksa `git diff` bebas dari secret, token, dan PII warga sebelum selesai.
- **Larangan Perintah Destruktif:** Dilarang menjalankan `git reset --hard`, `git push --force`, atau `npm audit fix --force` tanpa izin tertulis dari pemilik proyek.
- **ATURAN BUKTI:** Setiap klaim perilaku kode, status keamanan, dan hasil pengujian dalam laporan akhir **wajib** memakai label `[Terbukti]`, `[Belum terbukti]`, atau `[Asumsi]` disertai tabel **Klaim → Bukti** (`file:baris` atau output perintah nyata pasca-edit terakhir). Dilarang menyimpulkan hasil dari memori atau output terpotong.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
