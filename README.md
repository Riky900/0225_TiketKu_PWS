# 0225_TiketKu_PWS — Backend REST API

Backend REST API untuk aplikasi pemesanan tiket bus dan kereta **TiketKu**, disusun sesuai SRS TiketKu dan pedoman Final Project Pengembangan Web Service (PWS).

## Tech Stack
- **Node.js & Express.js** (arsitektur modular: Routes, Middleware, Controller, Model)
- **PostgreSQL (Supabase)** & **Sequelize ORM**
- **Keamanan**: `bcryptjs`, JWT (`accessToken` & `refreshToken` tersimpan di DB), Role-Based Access Control (`admin` / `user`)
- **Dokumentasi**: Swagger / OpenAPI di `/api-docs`
- **Deployment**: Vercel Serverless (`api/index.js` + `vercel.json`)

## Cara Menjalankan Lokal
1. Install dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL` (Supabase/PostgreSQL) serta JWT secret.
3. Jalankan seed data awal (membuat akun Admin & User demo):
   ```bash
   npm run seed
   ```
4. Jalankan server development:
   ```bash
   npm run dev
   ```
5. Buka Swagger UI di `http://localhost:3000/api-docs`.

## Akun Demo (dari seeder)
- **Admin**: `admin@tiketku.com` / `admin1234`
- **User**: `user@tiketku.com` / `user1234`

## Daftar Endpoint Utama
- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`
- `GET/POST /rute`, `GET/PUT/DELETE /rute/:id` (query: `q`, `jenis`)
- `GET /jadwal/search`, `GET/POST /jadwal`, `GET/PUT/DELETE /jadwal/:id`
- `GET/POST /pesanan`, `GET/PUT/DELETE /pesanan/:id`, `PATCH /pesanan/:id/bayar`
- `GET/PUT /users/me`, `GET/POST /users`, `GET/PUT/DELETE /users/:id`
- `GET /api-docs` (Swagger UI)

## Deploy ke Vercel
1. Push repository ke GitHub (`0225_TiketKu_PWS`) secara bertahap (minimal 25 commit).
2. Import repository di Vercel.
3. Tambahkan Environment Variables di Vercel sesuai `.env.example` (`DATABASE_URL`, `DB_SSL=true`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).
4. Deploy dan pastikan URL publik serta `/api-docs` dapat diakses.

## Sesi 2 — Deployment & Dokumentasi API

### Live Deployment
- **Base URL API:** https://0225-tiket-ku-pws.vercel.app
- **Swagger UI:** https://0225-tiket-ku-pws.vercel.app/api-docs
- **Repository:** https://github.com/Riky900/0225_TiketKu_PWS

### Stack & Infrastruktur
- **Runtime & Framework:** Node.js, Express.js (entry point serverless: `api/index.js`)
- **ORM:** Sequelize
- **Database:** PostgreSQL (Supabase — region `eu-west-1`, Transaction Pooler port `6543`)
- **Hosting:** Vercel

### Environment Variables (Vercel)
Atur variabel berikut di **Vercel → Settings → Environment Variables**:
- `NODE_ENV` — `production`
- `PORT` — `3000`
- `DATABASE_URL` — Connection string Transaction Pooler Supabase (`postgresql://...`:6543/postgres)
- `JWT_ACCESS_SECRET` — Secret key untuk access token *(sesuaikan dengan kode)*
- `JWT_REFRESH_SECRET` — Secret key untuk refresh token *(sesuaikan dengan kode)*

> **Catatan Deployment Vercel:**
> - Modul `pg` di-require secara eksplisit (`require('pg');`) di `api/index.js` agar ikut terbawa oleh bundler serverless Vercel.
> - Gunakan port **Transaction Pooler (`6543`)** dari Supabase untuk mencegah batas koneksi pada fungsi serverless.

### Akun Uji (Seed Data)
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@tiketku.com` | `admin1234` |
| User | `user@tiketku.com` | `user1234` |

### Cara Pengujian di Swagger UI
1. Buka [Swagger UI Production](https://0225-tiket-ku-pws.vercel.app/api-docs).
2. Pastikan dropdown **Servers** mengarah ke `https://0225-tiket-ku-pws.vercel.app`.
3. Jalankan `POST /auth/login` menggunakan akun uji di atas untuk mendapatkan `accessToken`.
4. Klik tombol **Authorize**, tempel `accessToken` (tanpa tanda kutip), lalu klik **Authorize → Close**.
5. Uji endpoint lain seperti `GET /rute` atau `GET /rute?jenis=kereta` (dan endpoint manajemen lainnya sesuai role).
