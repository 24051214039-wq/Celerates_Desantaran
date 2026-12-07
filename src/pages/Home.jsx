import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, STORE } from '../data.js'
import { ProductCard, MapEmbed, Toast, useToast } from '../components/ui.jsx'

export default function Home() {
  const { products } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [filter, setFilter] = useState('Semua')
  const [toast, show] = useToast()

  const list = products
    .filter((p) =>
      (!selectedCategory || p.category === selectedCategory) &&
      (filter === 'Semua' || p.type === filter))
    .slice(0, 8)

  const go = (e) => {
    e.preventDefault()
    nav(`/katalog?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}`)
  }

  return (
    <div className="wrap page">
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-kicker">Pasar UMKM Desa Kebonagung</span>
          <h1>Rasa desa, dibawa pulang.</h1>
          <p>Camilan tradisional dan karya tangan dari rumah-rumah produksi Sidoarjo. Dipilih langsung, dikemas rapi, dikirim ke mana saja.</p>
          <form className="searchbar" onSubmit={go}>
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">Semua Kategori</option>
              <option>Olahan Pangan & Camilan</option>
              <option>Kriya & Kerajinan Tangan</option>
            </select>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari keripik, rengginang, tas anyaman..." />
            <button className="btn pri">Cari</button>
          </form>
          <div className="popular" aria-label="Pencarian populer">
            <span>Sering dicari</span>
            {['Keripik Singkong', 'Rengginang', 'Keripik Tempe', 'Anyaman Pandan'].map((t) => (
              <button key={t} type="button" onClick={() => nav('/katalog?q=' + encodeURIComponent(t.split(' ')[0]))}>{t}</button>
            ))}
          </div>
        </div>
        <div className="hero-art">
          <img src="https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&w=900&q=85" alt="Produk makanan dan kerajinan khas desa" />
          <div className="hero-note">
            <span>Dari 1 desa</span>
            <strong>8 pilihan UMKM</strong>
          </div>
        </div>
        <div className="trust" aria-label="Keunggulan layanan">
          <h2 className="trust-heading">Belanja Produk Desa dengan Nyaman</h2>
          <div className="trust-gallery" aria-label="Produk UMKM Desa Kebonagung">
            <img src="/images/umkm-produksi-keripik.jpeg" alt="Pengusaha UMKM sedang mengolah keripik" />
            <img src="/images/umkm-pengrajin-sepatu.jpg" alt="Pengrajin sepatu membuat produk secara manual" />
          </div>
          <div className="trust-benefits">
            <div className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M20 4c-8 0-14 4-14 11a5 5 0 0 0 5 5c7 0 9-6 9-16Z" /><path d="M4 20c3-5 7-8 12-11" /></svg>
              </span>
              <div className="trust-copy">
                <b>Produk hasil usaha warga</b>
                <span>Camilan dan kriya dibuat oleh UMKM lokal.</span>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z" /><path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4" /></svg>
              </span>
              <div className="trust-copy">
                <b>Dikemas dengan aman</b>
                <span>Pesanan disiapkan rapi sebelum dikirim.</span>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18.5" r="1.5" /><circle cx="17.5" cy="18.5" r="1.5" /></svg>
              </span>
              <div className="trust-copy">
                <b>Bisa dikirim lintas kota</b>
                <span>Pilih produk favorit dan kirim ke alamat tujuan.</span>
              </div>
            </div>
          </div>
          <img
            className="trust-feature-photo trust-feature-photo-weaving"
            src="/images/umkm-pengrajin-anyaman.jpg"
            alt="Kelompok pengrajin sedang membuat kerajinan anyaman"
          />
        </div>
      </section>

      <section className="sec">
        <div className="sec-h">
          <div><div className="eyebrow">Katalog Utama</div><h2>Produk Unggulan & Terbaru</h2></div>
          <Link to="/katalog" className="gtxt" style={{ fontWeight: 600 }}>Lihat Semua Produk</Link>
        </div>
        <div className="product-controls">
          <div className="category-tabs" aria-label="Filter kategori produk">
            <button className={selectedCategory === '' ? 'on' : ''} onClick={() => setSelectedCategory('')}>Semua</button>
            {CATEGORIES.map((category, i) => (
              <button key={category} className={selectedCategory === category ? 'on' : ''} onClick={() => setSelectedCategory(category)}>
                {i === 0 ? 'Camilan' : 'Kriya'}
              </button>
            ))}
          </div>
          <div className="seg">
            {['Semua', 'Organik', 'Handmade'].map((f) => (
              <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
        {list.length
          ? <div className="grid4">{list.map((p) => <ProductCard key={p.id} p={p} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
          : <div className="card" style={{ padding: 32, textAlign: 'center' }}>Belum ada produk dengan kombinasi filter ini.</div>}
      </section>

      <section className="sec">
        <div className="eyebrow" style={{ marginBottom: 6 }}>Cerita dari Pelosok</div>
        <h2 style={{ fontSize: 24, marginBottom: 20 }}>UMKM Inspiratif Desa</h2>
        <div className="card story">
          <img src={STORE.spotlightImage} alt={STORE.name} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12 }} />
          <div>
            <span className="pill y">Camilan Tradisional & Kerajinan Kriya</span>
            <div className="mu" style={{ margin: '8px 0 4px', fontSize: 12 }}>{STORE.village}</div>
            <h3 style={{ fontSize: 22 }}>Camilan & Kerajinan Bu Siti: Usaha mikro olahan makanan ringan khas desa dan kerajinan tangan</h3>
            <p className="mu" style={{ margin: '12px 0' }}>
              Bermula dari 5 tahun lalu menitipkan keripik singkong renyah di warung sekitar dan melayani pesanan tetangga desa, Ibu Siti kini memberdayakan ibu-ibu rumah tangga setempat guna memproduksi aneka kriya & keripik tradisional berkualitas.
            </p>
            <Link to="/profil-umkm" className="gtxt" style={{ fontWeight: 600 }}>Kunjungi Profil UMKM & Katalog Toko</Link>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="card" style={{ padding: 28 }}>
          <div className="sec-h" style={{ marginBottom: 14 }}>
            <div>
              <div className="eyebrow">Peta Digital Desa</div>
              <h2>Lokasi Sentra UMKM Desa Kebonagung, Sidoarjo</h2>
              <p className="mu">Jelajahi sentra produksi keripik renyah Bu Siti dan kriya anyaman lokal langsung di titik geografis Desa Kebonagung, Sukodono, Sidoarjo, Jawa Timur.</p>
            </div>
            <Link to="/profil-umkm" className="btn dk sm">Lihat Semua UMKM</Link>
          </div>
          <div className="mapbox">
            <MapEmbed />
            <div className="card side">
              <b>{STORE.name}</b>
              <span className="pill g" style={{ width: 'max-content' }}>{STORE.village}</span>
              <p className="mu" style={{ fontSize: 12 }}>{STORE.address}</p>
              <div className="kv"><b>Koordinat</b>{STORE.lat}, {STORE.lng}</div>
              <div className="kv"><b>Jam Layanan</b>08:00 – 17:00 WIB</div>
              <div className="kv"><b>Dukungan</b>Kurir Desa & Ekspedisi</div>
              <a className="btn pri block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>Petunjuk Arah Google Maps</a>
              <Link className="btn ol block" to="/profil-umkm">Kunjungi Toko Bu Siti</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="card steps" style={{ display: 'block', textAlign: 'center' }}>
          <div className="eyebrow">Proses Transparan</div>
          <h2 style={{ fontSize: 26, margin: '4px 0' }}>Cara Berbelanja Sangat Mudah</h2>
          <p className="mu" style={{ marginBottom: 28 }}>Dukung pengrajin dan petani langsung dengan kenyamanan bertransaksi modern.</p>
          <div className="steps" style={{ padding: 0 }}>
            {[
              ['Pilih Produk Desa', 'Jelajahi etalase komoditas terverifikasi dari ratusan desa se-Indonesia dengan informasi asal-usul yang jelas.'],
              ['Bayar Aman (Transfer/COD)', 'Metode pembayaran lengkap dengan escrow proteksi. Dana diteruskan ke petani setelah pesanan Anda tiba.'],
              ['Kurir Antar ke Rumah', 'Dukungan ekspedisi logistik terintegrasi hingga kecamatan, paket dikemas rapi dan aman sampai ke pintu rumah.'],
            ].map(([t, d], i) => (
              <div key={t}><i>{i + 1}</i><b>{t}</b><p className="mu" style={{ fontSize: 12, marginTop: 6 }}>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="cta">
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', opacity: .85 }}>MITRA UMKM & BUMDES</div>
            <h2>Punya Produk Desa? Buka Toko Gratis dalam 5 Menit</h2>
            <p style={{ opacity: .85, marginTop: 8 }}>Dapatkan akses pasar nasional, pelatihan foto produk, dan bimbingan digital marketing gratis dari tim pendamping desa.</p>
          </div>
          <Link to="/daftar?role=seller" className="btn" style={{ background: '#fff', color: 'var(--gd)', whiteSpace: 'nowrap' }}>Daftar Toko Sekarang</Link>
        </div>
      </section>
      <Toast msg={toast} />
    </div>
  )
}
