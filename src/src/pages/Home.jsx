import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE } from '../data.js'
import { ProductCard, MapEmbed, Toast, useToast } from '../components/ui.jsx'

export default function Home() {
  const { products } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [filter, setFilter] = useState('Semua')
  const [toast, show] = useToast()

  const list = products
    .filter((p) => filter === 'Semua' || p.type === filter)
    .slice(0, 8)

  const go = (e) => {
    e.preventDefault()
    nav(`/katalog?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}`)
  }

  return (
    <div className="wrap page">
      <section className="hero">
        <span className="pill g" style={{ marginBottom: 20 }}>Produk lokal dari Desa Kebonagung</span>
        <h1>Belanja produk desa,<br /><em>dukung usaha warga.</em></h1>
        <p>Temukan camilan rumahan dan kerajinan tangan dari pelaku usaha Desa Kebonagung, Sidoarjo.</p>
        <form className="searchbar" onSubmit={go}>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Semua Kategori</option>
            <option>Olahan Pangan & Camilan</option>
            <option>Kriya & Kerajinan Tangan</option>
          </select>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari keripik, rengginang, tas anyaman..." />
          <button className="btn pri">Cari Produk</button>
        </form>
        <div className="chips">
          Populer:
          {['Keripik singkong', 'Rengginang', 'Keripik tempe', 'Tas anyaman'].map((t) => (
            <button key={t} onClick={() => nav('/katalog?q=' + encodeURIComponent(t.split(' ')[0]))}>{t}</button>
          ))}
        </div>
        <div className="trust">
          <span>Dibuat oleh pelaku usaha lokal</span>
          <span>Berbasis di Kebonagung, Sidoarjo</span>
          <span>Pesanan dikemas langsung oleh penjual</span>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h">
          <div><div className="eyebrow">Katalog Utama</div><h2>Kategori Pilihan</h2></div>
          <Link to="/katalog" className="gtxt" style={{ fontWeight: 600 }}>Lihat Semua Kategori →</Link>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/katalog?cat=Olahan Pangan %26 Camilan" className="card catcard"><i>🥨</i>Camilan Gurih</Link>
          <Link to="/katalog?cat=Kriya %26 Kerajinan Tangan" className="card catcard"><i>👜</i>Kriya Tangan</Link>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h">
          <div><div className="eyebrow">Dari Toko Bu Siti</div><h2>Produk yang tersedia</h2></div>
          <div className="seg">
            {['Semua', 'Organik', 'Handmade'].map((f) => (
              <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div className="grid4">{list.map((p) => <ProductCard key={p.id} p={p} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
      </section>

      <section className="sec">
        <div className="eyebrow" style={{ marginBottom: 6 }}>Cerita pelaku usaha</div>
        <h2 style={{ fontSize: 24, marginBottom: 20 }}>Kenalan dengan Toko Bu Siti</h2>
        <div className="card story">
          <img src={STORE.spotlightImage} alt={STORE.name} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12 }} />
          <div>
            <span className="pill y">Camilan Tradisional & Kerajinan Kriya</span>
            <div className="mu" style={{ margin: '8px 0 4px', fontSize: 12 }}>{STORE.village}</div>
            <h3 style={{ fontSize: 22 }}>Camilan & Kerajinan Bu Siti: Usaha mikro olahan makanan ringan khas desa dan kerajinan tangan</h3>
            <p className="mu" style={{ margin: '12px 0' }}>
              Usaha Bu Siti berawal dari menitipkan keripik singkong di warung sekitar dan menerima pesanan dari tetangga. Sekarang, usahanya juga menyediakan rengginang, camilan rumahan, serta kerajinan anyaman bersama warga sekitar.
            </p>
            <Link to="/profil-umkm" className="gtxt" style={{ fontWeight: 600 }}>Kunjungi Profil UMKM & Katalog Toko →</Link>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="card" style={{ padding: 28 }}>
          <div className="sec-h" style={{ marginBottom: 14 }}>
            <div>
              <div className="eyebrow">📍 Peta Digital Desa</div>
              <h2>Lokasi Sentra UMKM Desa Kebonagung, Sidoarjo</h2>
              <p className="mu">Jelajahi sentra produksi keripik renyah Bu Siti dan kriya anyaman lokal langsung di titik geografis Desa Kebonagung, Sukodono, Sidoarjo, Jawa Timur.</p>
            </div>
            <Link to="/profil-umkm" className="btn dk sm">Lihat Semua UMKM →</Link>
          </div>
          <div className="mapbox">
            <MapEmbed />
            <div className="card side">
              <b>{STORE.name}</b>
              <span className="pill g" style={{ width: 'max-content' }}>✔ {STORE.village}</span>
              <p className="mu" style={{ fontSize: 12 }}>{STORE.address}</p>
              <div className="kv"><b>Koordinat</b>{STORE.lat}, {STORE.lng}</div>
              <div className="kv"><b>Jam Layanan</b>08:00 – 17:00 WIB</div>
              <div className="kv"><b>Dukungan</b>Kurir Desa & Ekspedisi</div>
              <a className="btn pri block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>🗺️ Petunjuk Arah Google Maps</a>
              <Link className="btn ol block" to="/profil-umkm">Kunjungi Toko Bu Siti</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="card steps" style={{ display: 'block', textAlign: 'center' }}>
          <div className="eyebrow">Proses Transparan</div>
          <h2 style={{ fontSize: 26, margin: '4px 0' }}>Cara belanja di Desantara</h2>
          <p className="mu" style={{ marginBottom: 28 }}>Pilih produk, hubungi penjual, lalu tunggu pesanan diproses.</p>
          <div className="steps" style={{ padding: 0 }}>
            {[
              ['Pilih produk', 'Lihat foto, keterangan, pilihan ukuran, dan harga produk yang tersedia.'],
              ['Buat pesanan', 'Ikuti petunjuk pemesanan dan pilih metode pembayaran yang disediakan penjual.'],
              ['Tunggu konfirmasi', 'Penjual akan menyiapkan pesanan dan memberi informasi pengiriman.'],
            ].map(([t, d], i) => (
              <div key={t}><i>{i + 1}</i><b>{t}</b><p className="mu" style={{ fontSize: 12, marginTop: 6 }}>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="cta">
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', opacity: .85 }}>🏬 MITRA UMKM & BUMDES</div>
            <h2>Punya usaha di desa? Yuk, bergabung.</h2>
            <p style={{ opacity: .85, marginTop: 8 }}>Tampilkan produk dan ceritakan usaha Anda agar lebih mudah ditemukan pembeli.</p>
          </div>
          <Link to="/daftar?role=seller" className="btn" style={{ background: '#fff', color: 'var(--gd)', whiteSpace: 'nowrap' }}>Daftar Toko Sekarang →</Link>
        </div>
      </section>
      <Toast msg={toast} />
    </div>
  )
}
