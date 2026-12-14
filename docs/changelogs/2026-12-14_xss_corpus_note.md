# Changelog Harian — 2026-12-14 (ATURAN BUKTI & Catatan Korpus XSS)

Branch kerja: `chore/xss-corpus-note` (dari `main` @ `295d256` / `v2.0.3`)

## [14:52] docs -- Menambahkan ATURAN BUKTI ke AGENTS.md
- Ringkasan: Menambahkan standar pelabelan bukti (`[Terbukti]`/`[Belum terbukti]`/`[Asumsi]`) dan tabel **Klaim → Bukti** ke bagian 4 `AGENTS.md`.
- File: `AGENTS.md`, `docs/changelogs/2026-12-14_xss_corpus_note.md`
- Commit: (commit dokumentasi awal branch)
- Test: Dokumentasi (`AGENTS.md` tetap ringkas di bawah 150 baris)
- Dampak/risiko: Tidak ada perubahan kode aplikasi.
- Rollback: `git revert <commit>`
- Tindakan manual: Tidak ada.

## [14:55] test -- Menjelaskan perbedaan engine korpus XSS kasus ke-21 & menambah uji regresi inert
- Ringkasan: Menambahkan catatan `expected_per_sanitizer` pada kasus `script-nested-mutation` di `docs/xss-test-corpus.json` (tanpa mengubah assertion lain) serta menambah test regresi eksplisit pada `scripts/test-security.mjs` bahwa output `htmlparser2` (`ipt&gt;alert(1)ipt&gt;`) tidak membentuk tag HTML maupun re-mutasi pada sanitasi ulang.
- File: `docs/xss-test-corpus.json`, `scripts/test-security.mjs`, `docs/changelogs/2026-12-14_xss_corpus_note.md`
- Commit: `ed153bb`
- Test: `npm run lint`, `npm test` (31/31 pass), `npm run build`, `npm audit --omit=dev`
- Dampak/risiko: Dokumentasi dan cakupan pengujian saja; tidak mengubah logika produksi.
- Rollback: `git revert ed153bb`
- Tindakan manual: Tidak ada.

## [14:58] chore -- Persiapan rilis v2.0.4
- Ringkasan: Menaikkan versi PATCH di `package.json` & `package-lock.json` ke `2.0.4` dan memperbarui `CHANGELOG.md`.
- File: `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/changelogs/2026-12-14_xss_corpus_note.md`
- Commit: (commit rilis `chore(release): v2.0.4`)
- Test: `npm run lint`, `npm test` (31/31 pass), `npm run build`, `npm audit --omit=dev`
- Dampak/risiko: Tidak ada.
- Rollback: `git revert <commit_rilis>`
- Tindakan manual: Merge ke `main` dan jalankan `git tag -a v2.0.4 -m "..."`.


