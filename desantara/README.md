# Desantara — Frontend React

Marketplace UMKM desa (Vite + React + react-router). Data disimpan di `localStorage` (belum ada backend).

## Menjalankan
```bash
npm install
npm run dev
```

## Akun demo
- Penjual (admin): `siti@desantara.id` / `siti123`
- Pembeli: `budi@email.com` / `budi123`

## Fitur
- Beranda, Katalog (cari + filter kategori/jenis/harga + urutkan), Detail Produk (varian, 4 tab, WhatsApp, bagikan sosmed)
- Profil UMKM + peta OpenStreetMap
- Keranjang, Checkout (QRIS/COD, kurir), resi `#PSD-xxxxx`, Lacak Pesanan 4 tahap
- Login / Daftar (Pembeli & Penjual)
- Dasbor Penjual: CRUD produk (upload foto, varian), ubah status pesanan, hapus pesanan

## Foto produk
Taruh gambar di `public/images/` dengan nama sesuai `src/data.js`
(mis. `keripik-singkong.jpg`). Jika tidak ada, tampil placeholder emoji.
Produk baru dari admin bisa upload foto langsung.

## Menuju backend
Semua operasi data ada di `src/store.jsx`. Ganti fungsi-fungsinya dengan panggilan API
(PostgreSQL/MySQL) sesuai skema di dokumen Blueprint.
