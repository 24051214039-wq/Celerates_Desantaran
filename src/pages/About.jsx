import React from 'react'
import { Link } from 'react-router-dom'

const VALUES = [
  ['Berakar Lokal', 'Mengangkat potensi usaha desa di Sidoarjo.'],
  ['Terbuka', 'Informasi produk mudah dijelajahi.'],
  ['Kolaboratif', 'Mempertemukan penjual dengan pembeli.'],
  ['Bertumbuh', 'Membuka ruang bagi UMKM untuk berkembang.'],
]

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="wrap about-hero-inner">
          <div className="about-hero-copy">
            <span className="about-hero-kicker">DESANTARA · SIDOARJO</span>
            <h1>Memberdayakan UMKM. Menguatkan Komunitas.</h1>
            <p>Ruang digital bagi beragam usaha desa untuk memperkenalkan produk lokal dan menjangkau lebih banyak pelanggan.</p>
            <Link className="btn" to="/katalog">Jelajahi Produk UMKM</Link>
          </div>
        </div>
      </section>

      <section className="wrap about-story" aria-labelledby="about-story-title">
        <div className="about-story-copy">
          <div className="eyebrow">CERITA KAMI</div>
          <h2 id="about-story-title">Potensi desa, lebih dekat dengan pelanggan</h2>
          <p>
            Desantara adalah wadah digital untuk berbagai UMKM desa di Sidoarjo. Kami mempertemukan produk lokal—mulai dari camilan rumahan hingga kerajinan tangan—dengan pelanggan yang ingin mengenal dan mendukung usaha warga.
          </p>
          <p>
            Melalui katalog yang mudah dijelajahi, setiap pelaku usaha memiliki ruang untuk menampilkan produk dan cerita di baliknya.
          </p>
          <Link className="btn pri" to="/katalog">Temukan Produk Lokal</Link>
        </div>
        <div className="about-story-gallery" aria-label="Pelaku UMKM desa">
          <img src="/images/umkm-produksi-keripik.jpeg" alt="Pelaku UMKM sedang mengolah keripik" />
          <img src="/images/umkm-pengrajin-anyaman.jpg" alt="Pengrajin desa membuat kerajinan anyaman" />
          <img src="/images/umkm-pengrajin-sepatu.jpg" alt="Pengrajin sedang membuat produk kerajinan" />
        </div>
      </section>

      <section className="about-identity" aria-labelledby="about-identity-title">
        <div className="wrap">
          <header className="about-identity-heading">
            <div className="eyebrow">TENTANG KAMI</div>
            <h2 id="about-identity-title">Identitas, visi, dan nilai kami</h2>
          </header>
          <div className="about-values">
            {VALUES.map(([title, detail]) => (
              <div className="about-value" key={title}>
                <b>{title}</b>
                <span>{detail}</span>
              </div>
            ))}
          </div>
          <div className="card about-purpose">
            <section>
              <h3>Visi</h3>
              <p>Menjadi ruang digital yang memudahkan produk UMKM desa di Sidoarjo dikenal dan dijangkau lebih luas.</p>
            </section>
            <section>
              <h3>Misi</h3>
              <p>Menghubungkan pelanggan dengan produk lokal dan menyediakan etalase digital yang mendukung pertumbuhan usaha desa.</p>
            </section>
          </div>
        </div>
      </section>

      <section className="wrap about-support">
        <div className="card about-guide">
          <div className="eyebrow">MULAI BERBELANJA</div>
          <h2>Panduan Belanja</h2>
          <ol>
            <li>Jelajahi <Link className="gtxt" to="/katalog">katalog</Link>, gunakan pencarian dan filter kategori, jenis produk, serta rentang harga.</li>
            <li>Pilih varian ukuran lalu pesan lewat WhatsApp atau tambahkan ke keranjang.</li>
            <li>Isi data pengiriman, pilih kurir dan metode pembayaran untuk menerbitkan nomor resi.</li>
            <li>Pantau status pesanan di menu <Link className="gtxt" to="/pesanan-saya">Pesanan Saya</Link>.</li>
          </ol>
        </div>
        <aside className="about-contact">
          <div className="eyebrow">KAMI SIAP MEMBANTU</div>
          <h2>Kontak Desantara</h2>
          <p>Pusat Bantuan <b>081944916665</b></p>
          <p>WhatsApp <b>+62 819-4491-6665</b></p>
          <p>Email <b>halo@Desantara.id</b></p>
          <span>Operasional: 08:00 – 17:00 WIB</span>
        </aside>
      </section>
    </main>
  )
}
