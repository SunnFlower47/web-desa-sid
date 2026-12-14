# Changelog

Seluruh perubahan penting pada **Portal Warga Desa Cibatu (Frontend Next.js — `cibatu-vibe-ai`)** dicatat dalam berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), dan proyek ini mengikuti [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Detail harian per commit tersedia di [docs/changelogs/](docs/changelogs/). Untuk pasangan versi lintas repositori dengan backend Laravel (`sistem-desa-cibatu`), lihat [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

---

## [2.0.4] - 2026-12-14

> **ATURAN BUKTI & Penjelasan Kasus ke-21 Korpus XSS** — Detail harian: [2026-12-14_xss_corpus_note.md](docs/changelogs/2026-12-14_xss_corpus_note.md)

### Added
- Aturan pelabelan bukti (`ATURAN BUKTI`: `[Terbukti]`/`[Belum terbukti]`/`[Asumsi]` beserta tabel Klaim → Bukti) pada [AGENTS.md](AGENTS.md).
- Dokumentasi `expected_per_sanitizer` untuk kasus `script-nested-mutation` di [docs/xss-test-corpus.json](docs/xss-test-corpus.json) (tanpa melonggarkan assertion yang ada) dan test regresi eksplisit pada [scripts/test-security.mjs](scripts/test-security.mjs) yang memverifikasi output `htmlparser2` bebas tag HTML maupun re-mutasi.

### Migration & Rollback
- **Migrasi**: Tidak ada perubahan runtime aplikasi.
- **Rollback**: `git revert <range_commit>`.

---

## [2.0.3] - 2026-12-13

> **XSS Hardening, Server-Side Sanitization & ESLint Guard** — Detail harian: [2026-12-13_xss_ssrf_hardening.md](docs/changelogs/2026-12-13_xss_ssrf_hardening.md)

### Added
- Salinan korpus uji XSS lintas repo [docs/xss-test-corpus.json](docs/xss-test-corpus.json), helper sanitasi `src/lib/html-sanitizer.js` (`sanitizeBeritaHtml`, `sanitizeExternalHttpUrl`, `serializeSafeJsonLd`), Server Component `SafeHtml.jsx`, serta aturan ESLint `react/no-danger: error` (allowlist tunggal `SafeHtml.jsx`).

### Security
- Memindahkan pengambilan dan sanitasi konten detail berita (`src/app/info/berita/[slug]/page.jsx`) ke render sisi server menggunakan `sanitize-html` dengan allowlist ketat (tanpa `data:` URL/`http://` untuk `img`, memaksa `rel="noopener noreferrer"` pada tautan, serta sanitasi URL tautan eksternal).
- Menghapus `<style dangerouslySetInnerHTML>` pada `src/app/layout.jsx` dengan memvalidasi hex `warna_primer` ketat dan menyuntikkan CSS custom properties aman lewat properti `style` pada `<html>`.
- Mengubah popup Leaflet pada `src/components/map/VillageMap.jsx` agar memakai node DOM `.textContent` tanpa interpolasi string HTML.

### Migration & Rollback
- **Migrasi**: Jalankan `npm ci` dan rebuild aplikasi; pastikan `INTERNAL_API_URL`, `PROXY_SIGNING_KEY`, dan `PROXY_KEY_ID` dikonfigurasi di runtime produksi untuk SSR halaman detail berita.
- **Rollback**: `git revert <range_commit>` dan rebuild aplikasi.

---

## [2.0.2] - 2026-12-13

> **Quick Security Hardening (Docker, CSP/Security Headers, Clear-Cache Auth)** — Detail harian: [2026-12-13_hardening_quick.md](docs/changelogs/2026-12-13_hardening_quick.md)

### Security
- Menghapus penyalinan `.env` dari `Dockerfile` (`COPY ... .env`) dan memperketat `.dockerignore` (`.env`, `.env.*`, `.git`, `node_modules`, `.next`, `docs`, `scripts`); konfigurasi kini sepenuhnya via variabel lingkungan runtime.
- Menambahkan `headers()` di `next.config.mjs` untuk seluruh halaman: `Content-Security-Policy` (kompatibel reCAPTCHA v2/v3, Leaflet OSM, aset desa, dan R2 spesifik), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan `Strict-Transport-Security` khusus produksi, serta `productionBrowserSourceMaps: false`.
- Memperketat `images.remotePatterns` di `next.config.mjs` (menghapus `http://localhost:8000`, `http://sistem-desa-cibatu.test`, dan mengganti wildcard `*.r2.dev` dengan host bucket spesifik).
- Mengunci `POST /api/clear-cache` dengan token server-side `CLEAR_CACHE_TOKEN` (>= 32 karakter, perbandingan waktu-konstan `crypto.timingSafeEqual`, fail-closed `403` jika tidak dikonfigurasi).

### Migration & Rollback
- **Migrasi**: Pastikan variabel lingkungan produksi disuntikkan pada runtime container (Cloud Run / Docker `-e`), bukan dari file `.env` di image. Opsional: set `CLEAR_CACHE_TOKEN` (>= 32 karakter) jika ingin mengaktifkan endpoint `/api/clear-cache`.
- **Rollback**: `git revert <range_commit>` dan rebuild image/aplikasi.

---

## [2.0.1] - 2026-12-12

> **Baseline Manajemen Versi & Fix Layanan Surat** — Detail harian: [2026-12-12_versioning.md](docs/changelogs/2026-12-12_versioning.md)

### Added
- Manajemen versi SemVer resmi di `AGENTS.md`, `CHANGELOG.md` di root, dan matriks kompatibilitas lintas repo di [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

### Fixed
- Memulihkan definisi `fetchSuratTypes` pada halaman pengajuan surat (`src/app/layanan/surat/page.jsx`) dari `4e6bf7a`.

### Migration & Rollback
- **Migrasi**: Tidak ada perubahan variabel lingkungan maupun kontrak API.
- **Rollback**: `git revert <commit_release>` atau checkout tag sebelumnya.

---

## [2.0.0] - 2026-11-08 (`cb01ff9`)

> **BREAKING CHANGE — Proxy Signature V2 Redesign (`CIBATU-PROXY-V2`)** — Detail harian: [2026-11-08_proxy_signature_v2_redesign.md](docs/changelogs/2026-11-08_proxy_signature_v2_redesign.md)

### Security
- Mengimplementasikan protokol handshake **`CIBATU-PROXY-V2`** berbasis HMAC-SHA256 kanonis, nonce anti-replay, dan canonical multipart digest (termasuk multi-file & array serta validasi nama field) pada Route Handler `/api/proxy/[...path]`.
- Memigrasikan pemanggilan pengecekan status surat (`checkSuratStatus`) ke HTTP `POST` body JSON agar NIK tidak lagi dikirim lewat query string URL.
- Menerapkan ekstraksi IP klien anti-spoofing (`extractClientIp`) dengan mode *untrusted* default serta membatasi skrip E2E ke `localhost`.

### Changed
- **Breaking Change**: Membutuhkan backend `sistem-desa-cibatu >= v2.0.0` dan konfigurasi `PROXY_SIGNING_KEY` (>= 32 byte) serta `PROXY_KEY_ID=v1`. Header lama `X-Proxy-App-Id` dan skema `PROXY_KEY` statis telah dihapus.
- Memulihkan aturan ESLint (`react/no-unescaped-entities`, `react-hooks/immutability`) dan memperbaiki hoisting callback di halaman layanan/berita/testimoni.

### Migration & Rollback
- **Migrasi**: Set `PROXY_SIGNING_KEY` (>= 32 byte) dan `PROXY_KEY_ID=v1` pada environment server Next.js secara sinkron dengan backend Laravel `v2.0.0+`.
- **Rollback**: Kembalikan frontend dan backend secara bersamaan ke seri `1.x`.

---

## [1.2.0] - 2026-11-08 (`c3e91f1`)

> **Frontend Security Hardening & Pembaruan UI (Juni–Sep 2026)** — Detail harian: [2026-11-08_frontend_security_hardening.md](docs/changelogs/2026-11-08_frontend_security_hardening.md)

### Added
- Pencarian real-time layanan surat, panduan cek portal Kemensos/Desil, penggantian basemap peta ke OpenStreetMap, perbaikan reCAPTCHA v3, serta suite pengujian keamanan otomatis (`scripts/test-security.mjs`).

### Security
- Menegakkan validasi *fail-closed* untuk kunci proxy dan menghapus fallback `NEXT_PUBLIC_PROXY_KEY` serta dead HMAC code.
- Mengganti catch-all proxy menjadi route allowlist ketat dengan sanitasi path traversal dan pembersihan header `Authorization`/`Cookie` klien, serta membatasi storage proxy ke allowlist prefix aset publik.
- Menghapus NIK, tanggal lahir, dan identitas warga dari `sessionStorage` browser serta menerapkan redaksi 16-digit NIK pada log error interceptor.
- Upgrade runtime `axios` (`^1.21.0`) dan `next` (`^16.4.5`) untuk menutup kerentanan keamanan kritikal/tinggi.

---

## [1.1.0] - 2026-06-15 (`547a77f`)

### Changed
- Pembaruan versi aplikasi ke `1.1.0` pada `package.json`.

---

## [1.0.1] - 2026-06-14 (`07f4768`)

### Added
- Integrasi tema warna dinamis, sapaan AI asisten desa, dan ikon media sosial resmi desa.

---

## [1.0.0] - 2026-06-12 (`03e24ae`)

> Rilis perdana — Detail: [v1.0.0.md](docs/changelogs/v1.0.0.md)

### Added
- Halaman beranda portal warga, layanan warga (Bansos, Pengajuan Surat, Pengaduan), transparansi APBDes/Proyek, testimoni publik, integrasi reCAPTCHA, dan proxy internal Next.js.
