import React from 'react'
import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="wrap page">
      <div className="card" style={{ padding: 36, maxWidth: 860, margin: '0 auto' }}>
        <div className="eyebrow">Tentang Desa</div>
        <h1 style={{ fontSize: 34, margin: '6px 0 12px' }}>Desantara: Pusat Digital UMKM Desa</h1>
        <p className="mu">Desantara adalah platform marketplace dan katalog kolektif yang menjembatani pelaku UMKM tingkat desa dengan konsumen lokal maupun luar daerah. Studi kasus awal: Camilan & Kerajinan Bu Siti, Desa Kebonagung, Kec. Sukodono, Kab. Sidoarjo, Jawa Timur.</p>
        <h3 style={{ margin: '24px 0 8px' }}>Panduan Belanja</h3>
        <ol className="mu" style={{ paddingLeft: 20, lineHeight: 2 }}>
          <li>Jelajahi <Link className="gtxt" to="/katalog">katalog</Link>, gunakan pencarian dan filter kategori, jenis produk, serta rentang harga.</li>
          <li>Pilih varian ukuran lalu pesan lewat WhatsApp atau tambahkan ke keranjang.</li>
          <li>Isi data pengiriman, pilih kurir dan metode pembayaran (QRIS/COD) untuk menerbitkan nomor resi <b>#PSD-xxxxx</b>.</li>
          <li>Pantau status pesanan dari Diterima, Dikemas, Dikirim, hingga Selesai di menu <Link className="gtxt" to="/lacak-pesanan">Lacak Pesanan</Link>.</li>
        </ol>
        <h3 style={{ margin: '24px 0 8px' }}>Kontak</h3>
        <p className="mu">Pusat Bantuan 081944916665 · WhatsApp +62 819-4491-6665 · halo@Desantara.id · Operasional 08:00 – 17:00 WIB</p>
      </div>
    </div>
  )
}
