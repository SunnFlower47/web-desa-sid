# Changelog — 2026-12-13 (Quick Security Hardening — v2.0.2)

Dokumen ini mencatat seluruh perubahan pada branch `chore/hardening-quick` di repositori `cibatu-vibe-ai` (berbasis `main` @ `e2c05da`).

---

## [16:05] fix(docker) — Hapus COPY .env dari Dockerfile dan perketat .dockerignore
- Ringkasan: Menghapus baris `COPY --from=builder --chown=nextjs:nodejs /app/.env ./.env` dari `Dockerfile` dan menambahkan `.env`, `.env.*`, `docs`, `scripts`, serta `*.log` pada `.dockerignore` agar rahasia tidak pernah tertanam di dalam image Docker. Seluruh konfigurasi kini disuntikkan melalui variabel lingkungan runtime.
- File: `Dockerfile`, `.dockerignore`
- Commit: `4a637d8`
- Test: `docker build -t cibatu-vibe-ai-hardening .` (sukses), `docker run --rm --entrypoint sh cibatu-vibe-ai-hardening -c "ls -la /app"` (terbukti 0 berkas `.env*` di dalam image)
- Dampak/risiko: Container produksi wajib menerima variabel lingkungan melalui secret manager / runtime `-e`.
- Rollback: `git revert 4a637d8`
- Tindakan manual: Pastikan seluruh env runtime (`INTERNAL_API_URL`, `PROXY_SIGNING_KEY`, `PROXY_KEY_ID`, `BACKEND_SECRET_KEY`, `NEXT_PUBLIC_*`) terpasang di layanan hosting/Cloud Run.

---

## [16:08] fix(security) — Tambahkan security headers, CSP, dan perketat remotePatterns di next.config.mjs
- Ringkasan: Menambahkan `async headers()` untuk semua rute (`/:path*`): `Content-Security-Policy` (mendukung reCAPTCHA v2/v3, Leaflet OSM, font Google, dan domain aset resmi desa; mendukung toggle `CSP_REPORT_ONLY=true`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan `Strict-Transport-Security` khusus produksi. Menyetel `productionBrowserSourceMaps: false` dan memperketat `images.remotePatterns` (menghapus `http://localhost:8000`, `http://sistem-desa-cibatu.test`, serta mengganti wildcard `*.r2.dev` dengan host bucket spesifik).
- File: `next.config.mjs`
- Commit: `c30bbcb`
- Test: `npm run build` + verifikasi HTTP respons & header keamanan pada seluruh halaman utama (beranda, berita, peta, statistik, transparansi, semua form layanan)
- Dampak/risiko: Host gambar eksternal di luar allowlist `remotePatterns`/CSP akan diblokir; bila bucket R2 berubah, set env `R2_PUBLIC_HOST`.
- Rollback: `git revert c30bbcb`
- Tindakan manual: Opsional set `R2_PUBLIC_HOST` bila memakai host bucket R2 berbeda.

---

## [16:10] fix(security) — Kunci POST /api/clear-cache dengan token server-side waktu-konstan
- Ringkasan: Menambahkan fungsi `verifyClearCacheToken()` menggunakan SHA-256 + `crypto.timingSafeEqual` di `src/lib/security.js` dan mengunci `POST /api/clear-cache` dengan `CLEAR_CACHE_TOKEN` (fail-closed `403` jika kosong atau < 32 karakter, `401` jika token tidak cocok, menolak prefiks `NEXT_PUBLIC_`). Mendokumentasikan `CLEAR_CACHE_TOKEN` di `.env.example` dan menambahkan 3 skenario pengujian pada `scripts/test-security.mjs`.
- File: `src/lib/security.js`, `src/app/api/clear-cache/route.js`, `.env.example`, `scripts/test-security.mjs`
- Commit: *(commit sebelum release)*
- Test: `npm test` (PASS, 28 passed, 0 failed)
- Dampak/risiko: Endpoint `/api/clear-cache` kini nonaktif secara default di produksi kecuali `CLEAR_CACHE_TOKEN` diset eksplisit.
- Rollback: `git revert <commit_hash>`
- Tindakan manual: Opsional set `CLEAR_CACHE_TOKEN` (>= 32 karakter) di server bila endpoint revalidate dibutuhkan.

---

## [16:12] chore(release) — Persiapan rilis v2.0.2
- Ringkasan: Menaikkan versi `package.json` & `package-lock.json` dari `2.0.1` ke `2.0.2` (PATCH) menggunakan `npm version 2.0.2 --no-git-tag-version`, memperbarui `CHANGELOG.md`, dan melengkapi changelog harian ini.
- File: `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/changelogs/2026-12-13_hardening_quick.md`
- Commit: *(commit release ini)*
- Test: `npm run lint`, `npm test`, `npm run build`, `npm audit --omit=dev`, dan verifikasi live server halaman & header CSP.
- Dampak/risiko: Rendah.
- Rollback: `git revert <commit_hash>`
- Tindakan manual: Merge `chore/hardening-quick` ke `main` dan buat annotated tag `v2.0.2`.
