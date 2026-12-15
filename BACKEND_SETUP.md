# Backend Desantara + Neon

Backend ini memakai Express dan PostgreSQL Neon. Data akun, produk, ulasan, stok, dan pesanan tersimpan di database; keranjang dan token sesi tetap berada di browser.

## Siapkan database Neon

1. Buat project di Neon dan salin connection string PostgreSQL.
2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`, `JWT_SECRET` (minimal 32 karakter acak), dan `CLIENT_ORIGIN`. Backend juga membaca `.env.local` yang dibuat Neon CLI.
3. Jalankan `npm install`.
4. Jalankan `npm run db:setup` untuk membuat tabel, lalu `npm run db:seed` untuk memasukkan produk dan ulasan contoh.

Alternatifnya, jalankan isi [`server/schema.sql`](./server/schema.sql) di Neon SQL Editor, kemudian jalankan `npm run db:seed`.

Untuk membuat akun penjual pertama, isi `SELLER_NAME`, `SELLER_EMAIL`, dan `SELLER_PASSWORD` di `.env` sebelum `npm run db:seed`. Pendaftaran publik hanya membuat akun pembeli; ini mencegah siapa pun mendaftarkan diri sebagai penjual.

## Jalankan lokal

Buka dua terminal di folder proyek:

```powershell
npm start
npm run dev
```

API berjalan pada `http://localhost:3000`, dan aplikasi web pada `http://localhost:5173`. Proxy Vite meneruskan `/api` ke backend.

## Deploy ke Vercel

Frontend dan API berjalan pada satu project Vercel. File `vercel.json` mengatur build Vite ke `dist`, fallback untuk navigasi SPA, serta rewrite semua `/api/*` ke satu fungsi Express agar route bertingkat seperti `/api/auth/login` dapat diproses.

Tambahkan `DATABASE_URL` dan `JWT_SECRET` (minimal 32 karakter acak) di **Vercel > Project Settings > Environment Variables** untuk Production dan Preview. `VITE_API_URL` tidak diperlukan untuk deployment satu domain karena aplikasi menggunakan `/api` secara default. `CLIENT_ORIGIN` hanya diperlukan bila frontend di-host di domain berbeda dari API.

Siapkan schema dan data awal Neon satu kali menggunakan connection string database produksi: jalankan `npm run db:setup`, lalu `npm run db:seed`. Jangan masukkan `.env` atau kredensial database ke frontend maupun repository.

## API yang tersedia

- `GET /api/bootstrap`: katalog dan ulasan publik.
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`: akun dan sesi.
- `POST /api/orders`, `GET /api/orders/track/:id`: checkout dan pelacakan resi publik.
- `GET /api/orders/mine`: riwayat pesanan milik pembeli yang sedang masuk.
- `POST /api/orders/:id/confirm-received`: konfirmasi penerimaan paket oleh pemilik pesanan.
- `GET /api/orders`, `PATCH /api/orders/:id`, `DELETE /api/orders/:id`: pengelolaan pesanan penjual.
- `POST /api/reviews`: kirim ulasan.
- `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` dan `DELETE /api/reviews/:id`: pengelolaan katalog penjual.

Checkout memvalidasi harga/varian dan mengurangi stok dalam satu transaksi database agar stok tidak dapat terjual melebihi jumlah tersedia. Riwayat perubahan status pesanan disimpan di `order_status_history`; jalankan ulang `npm run db:setup` untuk membuat tabel tersebut dan mengisi status awal bagi pesanan yang sudah ada.
