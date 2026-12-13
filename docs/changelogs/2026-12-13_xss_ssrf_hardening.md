# Changelog Harian — 2026-12-13 (XSS Hardening & CSP Verification)

Branch kerja: `chore/xss-ssrf-hardening` (dari `main` @ `1197920` / `v2.0.2`)

## [09:05] chore -- Penambahan dependensi sanitize-html
- Ringkasan: Memasang `sanitize-html` (`^2.18.2`) pada dependencies frontend Next.js; memverifikasi `npm audit --omit=dev` bersih (0 vulnerabilities).
- File: `package.json`, `package-lock.json`
- Commit: `5d6c079`
- Test: `npm audit --omit=dev` -> `0 vulnerabilities`
- Dampak/risiko: Paket ringan, hanya dijalankan di server saat render berita.
- Rollback: `git revert 5d6c079`
- Tindakan manual: Jalankan `npm ci` di environment produksi.

## [10:15] security -- Sanitasi HTML berita sisi server, pengamanan DOM & ESLint no-danger
- Ringkasan:
  - Menyalin korpus lintas repo `docs/xss-test-corpus.json` dan membuat `src/lib/html-sanitizer.js` (`sanitizeBeritaHtml` berbasis `sanitize-html` sesuai allowlist backend tanpa `data:` URL & `http://` untuk `img`, memaksa `rel="noopener noreferrer"` pada link, plus `sanitizeExternalHttpUrl` dan `serializeSafeJsonLd`).
  - Mengubah `src/app/info/berita/[slug]/page.jsx` menjadi async Server Component (`force-dynamic`) menggunakan `serverFetchApi` (`CIBATU-PROXY-V2` saat signing key tersedia) dan merender `berita.konten` melalui Server Component `<SafeHtml />` + `<BeritaNotFound />`, serta mengamankan tautan eksternal (`sanitizeExternalHttpUrl` + `rel="noopener noreferrer"`).
  - Menghapus `<style dangerouslySetInnerHTML>` di `src/app/layout.jsx` dengan validasi format warna hex `#RGB`/`#RRGGBB`/`#RRGGBBAA` ke inline CSS custom properties pada `<html>`.
  - Mengubah `Layer.bindPopup()` di `src/components/map/VillageMap.jsx` agar membangun node DOM lewat `.textContent` tanpa interpolasi string HTML.
  - Menegakkan aturan ESLint `react/no-danger: error` di `eslint.config.mjs` (allowlist tunggal: `src/components/ui/SafeHtml.jsx`).
  - Menambahkan unit test korpus XSS, sanitasi URL eksternal, dan escape JSON-LD pada `scripts/test-security.mjs`.
- File: `docs/xss-test-corpus.json`, `src/lib/html-sanitizer.js`, `src/components/ui/SafeHtml.jsx`, `src/components/berita/BeritaNotFound.jsx`, `src/lib/server-api.js`, `src/app/info/berita/[slug]/page.jsx`, `src/app/layout.jsx`, `src/components/map/VillageMap.jsx`, `eslint.config.mjs`, `scripts/test-security.mjs`
- Commit: (commit fitur XSS hardening frontend)
- Test: `npm run lint` (0 errors), `npm test` (30 passed, 0 failed), `npm run build` sukses, `npm audit --omit=dev` (`0 vulnerabilities`).
- Dampak/risiko: Detail berita dirender secara dinamis di server setiap permintaan (`force-dynamic`); pada varian nested mutation ekstrem (`script-nested-mutation`), `htmlparser2` menyisakan karakter teks aman ter-escape (`ipt&gt;alert(1)ipt&gt;`) dengan 0 tag HTML, sementara 20/21 kasus lainnya cocok persis dengan korpus Laravel.
- Rollback: `git revert <commit>`
- Tindakan manual: Pastikan `INTERNAL_API_URL`, `PROXY_SIGNING_KEY`, dan `PROXY_KEY_ID` tersedia di runtime container produksi agar SSR halaman detail berita berjalan penuh.

## [10:40] chore -- Persiapan rilis v2.0.3
- Ringkasan: Memperbarui versi paket ke `2.0.3` (PATCH — tidak ada fitur UI baru), `CHANGELOG.md`, `docs/COMPATIBILITY.md`, dan memverifikasi header CSP pada standalone server Next.js.
- File: `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/COMPATIBILITY.md`, `docs/changelogs/2026-12-13_xss_ssrf_hardening.md`
- Commit: (commit rilis `chore(release): v2.0.3`)
- Test: `npm run lint`, `npm test` (30/30 pass), `npm run build`, `npm audit --omit=dev` (0 vulnerabilities), verifikasi header CSP live.
- Dampak/risiko: `next.config.mjs` `script-src` masih mempertahankan `'unsafe-inline'` untuk skrip hidrasi inline bawaan Next.js; usulan mitigasi nonce via `src/middleware.js` didokumentasikan di laporan akhir.
- Rollback: `git revert <commit_rilis>`
- Tindakan manual: Merge ke `main` dan jalankan `git tag -a v2.0.3 -m "..."`.
