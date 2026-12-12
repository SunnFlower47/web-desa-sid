# Changelog — 2026-12-12 (Manajemen Versi & Baseline v2.0.1)

Dokumen ini mencatat seluruh perubahan pada branch `chore/versioning` di repositori `cibatu-vibe-ai`.

---

## [15:46] docs — Tambahkan aturan manajemen versi SemVer di AGENTS.md dan matriks kompatibilitas
- Ringkasan: Menambahkan aturan manajemen versi SemVer, sumber kebenaran tunggal `package.json`, larangan `npm version` pembuat tag/commit otomatis, larangan `git merge`/`git push`/`git tag` oleh AI agent, serta quality gate lengkap (`lint`, `test`, `build`, `npm audit --omit=dev`) ke `AGENTS.md` (51 baris, mempertahankan blok `nextjs-agent-rules`). Membuat `docs/COMPATIBILITY.md` yang selaras dengan repositori backend `sistem-desa-cibatu`.
- File: `AGENTS.md`, `docs/COMPATIBILITY.md`
- Commit: `578ceff`
- Test: Verifikasi panjang `AGENTS.md` (51 baris) dan keutuhan blok `nextjs-agent-rules`
- Dampak/risiko: Dokumentasi aturan kerja dan kompatibilitas lintas repo tanpa mengubah perilaku runtime.
- Rollback: `git revert 578ceff`
- Tindakan manual: Tidak ada.

---

## [15:48] chore — Persiapan rilis baseline v2.0.1 (package.json dan CHANGELOG.md)
- Ringkasan: Menaikkan versi pada `package.json` (dan sinkronisasi `package-lock.json`) dari `1.1.0` ke `2.0.1` menggunakan `npm version 2.0.1 --no-git-tag-version` sebagai baseline resmi manajemen versi pasca hardening keamanan frontend, Proxy Signature V2 (`CIBATU-PROXY-V2`), dan perbaikan `fetchSuratTypes`. Membuat `CHANGELOG.md` di root dengan format Keep a Changelog yang merangkum `v1.0.0` hingga `v2.0.1` tanpa PII atau secret.
- File: `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/changelogs/2026-12-12_versioning.md`
- Commit: *(commit release ini)*
- Test: `npm run lint`, `npm test`, `npm run build`, dan `npm audit --omit=dev` (dijalankan dan diverifikasi pada quality gate akhir).
- Dampak/risiko: Rendah; tidak ada perubahan API, env, maupun perilaku runtime.
- Rollback: `git revert <commit_hash>`
- Tindakan manual: Pemilik proyek melakukan merge `chore/versioning` ke `main` dan membuat annotated tag `v2.0.1` (serta opsional tag historis bila diperlukan).
