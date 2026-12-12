# Changelog

Seluruh perubahan penting pada **Portal Warga Desa Cibatu (Frontend Next.js — `cibatu-vibe-ai`)** dicatat dalam berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), dan proyek ini mengikuti [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Detail harian per commit tersedia di [docs/changelogs/](docs/changelogs/). Untuk pasangan versi lintas repositori dengan backend Laravel (`sistem-desa-cibatu`), lihat [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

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
