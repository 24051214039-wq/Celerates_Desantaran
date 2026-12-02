import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE } from '../data.js'
import { ProductCard, MapEmbed, Toast, useToast } from '../components/ui.jsx'

export default function Profile() {
  const { products } = useStore()
  const [toast, show] = useToast()
  const mapRef = React.useRef(null)
  return (
    <div className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>/<Link to="/profil-umkm">Profil UMKM</Link>/<b>{STORE.name}</b></div>
      <div className="prof">
        <div className="ph">🏪</div>
        <div>
          <div style={{ display: 'flex', gap: 8 }}><span className="pill y">UMKM</span><span className="pill g">Terverifikasi BUMDes</span></div>
          <h1 style={{ fontSize: 36, margin: '8px 0 4px' }}>{STORE.name}</h1>
          <p className="mu">📍 {STORE.village}, Jawa Timur</p>
          <p className="mu" style={{ margin: '12px 0' }}>Usaha mikro olahan makanan ringan khas desa dan kerajinan tangan lokal Sidoarjo yang telah dijalankan selama 5 tahun oleh Ibu Siti. Memproduksi aneka keripik singkong renyah, camilan tradisional warisan desa, dan kriya anyaman tangan warga lokal.</p>
          <div className="card" style={{ padding: 18, background: 'var(--bg)' }}>
            <div className="mu" style={{ fontSize: 11, fontWeight: 700 }}>CERITA KAMI</div>
            <p className="mu" style={{ marginTop: 6 }}>{STORE.story}</p>
          </div>
          <div className="statrow">
            <div className="stat g"><b>⭐ {STORE.rating}</b><span className="mu">Rating toko</span></div>
            <div className="stat"><b>{STORE.sold}</b><span className="mu">Produk terjual</span></div>
            <div className="stat"><b>{products.length}</b><span className="mu">Produk aktif</span></div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <a className="btn pri" style={{ flex: 1 }} target="_blank" rel="noreferrer" href={`https://wa.me/${STORE.wa}`}>🟢 Hubungi via WhatsApp</a>
            <button className="btn lt" style={{ flex: 1, background: '#eef2ff', color: '#1e3a8a' }} onClick={() => mapRef.current?.scrollIntoView({ behavior: 'smooth' })}>🗺️ Lihat Peta Lokasi</button>
          </div>
        </div>
      </div>

      <section className="sec" ref={mapRef}>
        <div className="sec-h">
          <div><div className="eyebrow">Peta Digital & Navigasi Wilayah</div><h2>Lokasi Sentra UMKM Desa Kebonagung</h2><p className="mu">Titik lokasi akurat gerai, dapur olahan keripik, dan sentra kriya anyaman Ibu Siti di Sidoarjo, Jawa Timur.</p></div>
          <a className="btn dk sm" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>→ Petunjuk Arah GPS</a>
        </div>
        <div className="mapbox">
          <MapEmbed height={420} />
          <div className="card side">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="avatar" style={{ background: '#dcfce7', borderRadius: 10, width: 44, height: 44, fontSize: 12 }}>C&S</span><div><b>{STORE.name}</b><div className="gtxt" style={{ fontSize: 12 }}>✓ Terverifikasi BUMDes Kebonagung</div></div></div>
            <div className="kv"><b className="mu">ALAMAT LENGKAP GERAI</b>{STORE.address}</div>
            <div className="row2"><div className="kv"><b className="mu">Kecamatan</b>Sukodono</div><div className="kv"><b className="mu">Kabupaten & Pos</b>Sidoarjo 61258</div></div>
            <div className="kv"><b className="mu">Koordinat Titik Peta Digital</b><code>{STORE.lat}, {STORE.lng}</code></div>
            <div className="kv"><b className="mu">Jam Layanan & Operasional</b>{STORE.hours}</div>
            <div className="kv"><b className="mu">Jangkauan Logistik & Antar</b><span className="mu">Pengantaran cepat hari yang sama dengan Kurir Komunitas Desa (khusus area Sukodono, Candi, dan Sidoarjo kota) serta pengiriman paket reguler (JNE, Pos Kilat) ke seluruh Indonesia.</span></div>
            <a className="btn dk block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>Navigasi Rute Google Maps</a>
            <a className="btn ol block" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${STORE.lat}&mlon=${STORE.lng}#map=16/${STORE.lat}/${STORE.lng}`}>Buka di OpenStreetMap</a>
          </div>
        </div>
      </section>

      <section className="sec">
        <h2 style={{ fontSize: 24, marginBottom: 20 }}>Katalog Toko</h2>
        <div className="grid4">{products.map((p) => <ProductCard key={p.id} p={p} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
      </section>
      <Toast msg={toast} />
    </div>
  )
}
