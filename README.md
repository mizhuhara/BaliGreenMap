# Bali Green Map

> **Discover. Explore. Protect Bali.**

**Bali Green Map** adalah platform informasi geografis (*web-based geographic platform*) yang membantu masyarakat Bali menemukan fasilitas publik, fasilitas ramah lingkungan, dan titik pendukung pelestarian lingkungan secara terpusat melalui peta digital interaktif.

Masyarakat dapat menjelajahi peta tanpa login, mengusulkan lokasi baru (dengan verifikasi administrator), serta melaporkan fasilitas yang informasinya sudah tidak sesuai.

---

## Tujuan Pengembangan

1. Memudahkan masyarakat menemukan fasilitas ramah lingkungan di seluruh wilayah Bali.
2. Menyediakan pusat informasi lokasi fasilitas publik dan lingkungan secara terstruktur.
3. Mendukung pengelolaan sampah, bank sampah, dan aktivitas daur ulang.
4. Meningkatkan partisipasi serta kesadaran masyarakat terhadap pelestarian lingkungan.
5. Menyediakan sistem yang mudah diperbarui, akurat, bebas ketergantungan API peta berbayar, dan siap dikembangkan ke seluruh 9 Kabupaten/Kota di Bali.

---

## Arsitektur & Tech Stack

Seluruh layanan berjalan terisolasi menggunakan **Docker Compose** dengan arsitektur *modular monolith* berkinerja tinggi:

| Komponen | Teknologi | Peran |
| :--- | :--- | :--- |
| **Backend Core** | **Laravel Rust (`laravel-rust` v0.3)** di atas Tokio & Axum (Rust 1.99) | Routing, autentikasi sesi, otorisasi `#[policy]`, validasi bertipe kuat, ORM/migrasi, seeder, dan API geospasial. |
| **Database & Spasial** | **PostgreSQL 16 + PostGIS 3.4** (`postgis/postgis:16-3.4-alpine`) | Penyimpanan relasional + tipe `geography(Point, 4326)`, indeks spasial `GiST`, dan validasi batas koordinat Bali. |
| **Frontend** | **Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4** | Antarmuka publik, formulir kontribusi, peta interaktif, dan dashboard administrator. |
| **Map Engine** | **MapLibre GL JS + OpenFreeMap / OpenStreetMap** *(Tahap 4–5)* | Peta interaktif open-source 100% gratis tanpa API key berbayar. |
| **Reverse Proxy** | **Caddy 2** (`caddy:2-alpine`) | Reverse proxy, kompresi Zstd/Gzip, serta penyajian aset statis & media. |

---

## Apa yang Sudah Dibangun (Tahap 1 & Tahap 2 — Fondasi)

- **Infrastruktur Docker (`docker-compose.yml`):**
  - `bgm-postgis`: PostgreSQL 16 + PostGIS 3.4 lengkap dengan inisialisasi database utama (`bali_green_map`) dan database uji (`bali_green_map_test`).
  - `bgm-app`: Container Laravel Rust (Rust 1.99 + Node.js 22) dengan *multi-stage Dockerfile* untuk development dan production runtime.
  - `bgm-proxy`: Caddy 2 sebagai reverse proxy pada port `8080`.
- **Struktur Database & PostGIS (`database/migrations/`):**
  - 12 migrasi meliputi `users`, `sessions`, `cache`, `jobs`, ekstensi `postgis`, `regencies`, `categories`, `locations`, `location_photos`, `location_submissions`, `location_reports`, dan `activity_logs`.
  - Trigger PostgreSQL otomatis (`trg_locations_sync_geom`) untuk menyinkronkan `latitude`/`longitude` ke kolom PostGIS `geom geography(Point, 4326)` berindeks `GiST`.
  - *Check constraint* batas koordinat geografis Provinsi Bali (`lat: -8.95..-8.00`, `lng: 114.35..115.80`).
  - Flag eksplisit `is_demo` pada tabel `locations` agar data demonstrasi tidak tercampur dengan data riil.
- **Model, Policy, Factory & Seeder (`src/models/`, `database/seeders/`):**
  - 8 model bertipe kuat beserta enum, authorization policy (`AdminPolicy`, `LocationPolicy`, dll.), dan factory untuk pengujian.
  - Seeder idempoten untuk **9 Kabupaten/Kota resmi Provinsi Bali**, **8 kategori awal fasilitas hijau**, akun awal, dan sampel lokasi berlabel `[DATA DEMO]`.
- **Autentikasi, Role, & Keamanan (`src/http/`):**
  - Autentikasi sesi (`/login`, `/register`, `/logout`) dengan proteksi *rate limiting* (`Throttle::per_minute(5)`), pencegahan eskalasi role saat registrasi, enkripsi riwayat Inertia, middleware `ensure_active_user`, serta proteksi route `/admin` via `(Authenticate, require_admin)`.
- **Pengujian Otomatis (`tests/`):**
  - Feature test autentikasi, otorisasi role, seeder, dan verifikasi trigger spasial PostGIS (`ST_AsText`).

---

## Cara Penggunaan (Menjalankan dengan Docker)

### Prasyarat
- **Docker** & **Docker Compose** (Docker Desktop / Docker Engine)
- **Git**

*(Rust dan PostgreSQL tidak wajib terpasang di host — seluruh kompilasi dan database berjalan di dalam container Docker.)*

### 1. Clone Repositori & Siapkan Environment

```bash
git clone https://github.com/mizhuhara/BaliGreenMap.git
cd BaliGreenMap
cp .env.example .env
```

Pada file `.env`, pastikan variabel koneksi Docker sudah sesuai (default untuk Docker Compose):
```ini
DATABASE_URL=postgres://postgres:postgres@db:5432/bali_green_map
TEST_DATABASE_URL=postgres://postgres:postgres@db:5432/bali_green_map_test
```

Generate `APP_KEY` baru bila masih kosong:
```bash
docker compose run --rm app cargo run -- key:generate
```

### 2. Jalankan Seluruh Layanan Docker

```bash
docker compose up -d --build
```

Tunggu hingga container `bgm-postgis` dan `bgm-app` berstatus `healthy`:
```bash
docker compose ps
```

### 3. Jalankan Migrasi & Seeder Data Awal Bali

```bash
docker compose run --rm app cargo run -- migrate:fresh --seed --force
```

### 4. Akses Aplikasi

- **Melalui Caddy Reverse Proxy:** [http://localhost:8080](http://localhost:8080)
- **Langsung ke Server Laravel Rust:** [http://localhost:8000](http://localhost:8000)
- **Health Check Endpoint:** [http://localhost:8080/up](http://localhost:8080/up)

**Akun Awal Hasil Seeder (untuk pengembangan lokal):**
- **Administrator:** `admin@baligreenmap.id` / `AdminBaliGreen2026!`
- **Kontributor:** `warga@baligreenmap.id` / `WargaBaliGreen2026!`

---

## Perintah Pengembangan & Pengujian

Semua perintah dijalankan di dalam container `app`:

```bash
# Menjalankan seluruh feature test (termasuk uji PostGIS & otorisasi)
docker compose run --rm app cargo test

# Linting ketat Rust
docker compose run --rm app cargo clippy --all-targets -- -D warnings

# Typecheck & lint frontend (TypeScript + Vite Plus)
docker compose run --rm app npm run types:check
docker compose run --rm app npm run check

# Build aset frontend produksi
docker compose run --rm app npm run build

# Melihat daftar seluruh route terdaftar
docker compose run --rm app cargo run -- route:list

# Menghentikan seluruh container
docker compose down
```

---

## Roadmap Pengembangan

- [x] **Tahap 1 — Perencanaan:** Analisis kebutuhan, arsitektur Docker + Laravel Rust, ERD PostGIS, alur pengguna, dan pedoman UI/UX.
- [x] **Tahap 2 — Fondasi:** Inisialisasi Laravel Rust, Docker Compose + PostGIS + Caddy, 12 migrasi, model/policy/factory, seeder Bali, autentikasi & RBAC.
- [x] **Tahap 3 — Backend:** CRUD Kategori, Kabupaten/Kota & Lokasi, pengelolaan foto (`public` disk), sistem usulan lokasi + kode lacak unik (`BGM-`), pelaporan lokasi (`RPT-`), audit `activity_logs`, transaksi persetujuan usulan, validasi batas koordinat Bali, dan API spasial GeoJSON (`/api/locations/geojson`).
- [x] **Tahap 4 — Frontend:** Homepage lengkap (hero, search, statistik, kategori, lokasi terbaru, cara kerja, CTA, footer), halaman Detail Lokasi + form laporan, form Kontribusi + `MapPicker`, halaman Cek Status & Kontribusi Saya, serta Dashboard Admin lengkap bersidebar.
- [x] **Tahap 5 — Integrasi Peta:** Peta interaktif Bali (MapLibre GL JS + OpenFreeMap), marker berwarna per kategori, popup interaktif, filter kategori/kabupaten + `flyTo`, pencarian real-time, tombol Reset Peta, dan tautan petunjuk arah.
- [x] **Tahap 6 — Testing & Hardening:** Feature test suite untuk GeoJSON, validasi batas Bali, alur moderasi usulan & laporan, audit log, delete guard kategori, dan RBAC (`tests/bali_green_map_features.rs`). *(Catatan: jalankan `cargo test` & `cargo clippy` saat Docker Desktop aktif.)*
