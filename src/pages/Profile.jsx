import React, { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { request } from '../api.js'
import { STORE } from '../data.js'
import { ProductCard, MapEmbed, Toast, useToast } from '../components/ui.jsx'

export default function Profile() {
  const { products } = useStore()
  const storeProducts = products.filter((product) => product.store === STORE.name)
  const [toast, show] = useToast()
  const mapRef = React.useRef(null)
  return (
    <div className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>/<Link to="/profil-umkm">Profil UMKM</Link>/<b>{STORE.name}</b></div>
      <div className="prof">
        <div className="ph"><img src="/images/umkm-bu-siti-profile.jpg" alt="Bu Siti bersama produk UMKM lokal di stan pameran" /></div>
        <div>
          <div style={{ display: 'flex', gap: 8 }}><span className="pill y">UMKM</span><span className="pill g">Terverifikasi BUMDes</span></div>
          <h1 style={{ fontSize: 36, margin: '8px 0 4px' }}>{STORE.name}</h1>
          <p className="mu">{STORE.village}, Jawa Timur</p>
          <p className="mu" style={{ margin: '12px 0' }}>Usaha mikro olahan makanan ringan khas desa dan kerajinan tangan lokal Sidoarjo yang telah dijalankan selama 5 tahun oleh Ibu Siti. Memproduksi aneka keripik singkong renyah, camilan tradisional warisan desa, dan kriya anyaman tangan warga lokal.</p>
          <div className="card" style={{ padding: 18, background: 'var(--bg)' }}>
            <div className="mu" style={{ fontSize: 11, fontWeight: 700 }}>CERITA KAMI</div>
            <p className="mu" style={{ marginTop: 6 }}>{STORE.story}</p>
          </div>
          <div className="statrow">
            <div className="stat g"><b>{STORE.rating}</b><span className="mu">Rating toko</span></div>
            <div className="stat"><b>{STORE.sold}</b><span className="mu">Produk terjual</span></div>
            <div className="stat"><b>{storeProducts.length}</b><span className="mu">Produk aktif</span></div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <a className="btn pri" style={{ flex: 1 }} target="_blank" rel="noreferrer" href={`https://wa.me/${STORE.wa}`}>Hubungi via WhatsApp</a>
            <button className="btn lt" style={{ flex: 1 }} onClick={() => mapRef.current?.scrollIntoView({ behavior: 'smooth' })}>Lihat Peta Lokasi</button>
          </div>
        </div>
      </div>

      <section className="sec" ref={mapRef}>
        <div className="sec-h">
          <div><div className="eyebrow">Peta Digital & Navigasi Wilayah</div><h2>Lokasi Sentra UMKM Desa Kebonagung</h2><p className="mu">Titik lokasi akurat gerai, dapur olahan keripik, dan sentra kriya anyaman Ibu Siti di Sidoarjo, Jawa Timur.</p></div>
          <a className="btn dk sm" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>Petunjuk Arah GPS</a>
        </div>
        <div className="mapbox">
          <MapEmbed height={420} />
          <div className="card side">
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="avatar" style={{ background: '#dcfce7', borderRadius: 10, width: 44, height: 44, fontSize: 12 }}>C&amp;S</span><div><b>{STORE.name}</b><div className="gtxt" style={{ fontSize: 12 }}>Terverifikasi BUMDes Kebonagung</div></div></div>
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
        <div className="grid4">{storeProducts.map((p) => <ProductCard key={p.id} p={p} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
      </section>
      <Toast msg={toast} />
    </div>
  )
}

export function SellerProfile() {
  const { sellerId } = useParams()
  const [searchParams] = useSearchParams()
  const adminPreview = searchParams.get('preview') === 'admin'
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [toast, show] = useToast()
  const adminPreviewBack = adminPreview && (
    <Link className="btn ol seller-preview-back" to="/admin">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
      Kembali ke Dashboard Desantara
    </Link>
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    request(`/stores/${encodeURIComponent(sellerId)}`)
      .then((result) => { if (active) setData(result) })
      .catch((loadError) => { if (active) setError(loadError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sellerId])

  if (loading) return <main className={`wrap page${adminPreview ? ' seller-storefront seller-storefront-preview' : ''}`}>{adminPreviewBack}<p className="mu">Memuat profil toko…</p></main>
  if (error || !data) return <main className={`wrap page${adminPreview ? ' seller-storefront seller-storefront-preview' : ''}`}>{adminPreviewBack}<div className="err" role="alert">{error || 'Toko tidak ditemukan.'}</div>{!adminPreview && <Link className="btn ol" to="/katalog">Kembali ke katalog</Link>}</main>

  const { store, products } = data
  const storeSettings = store.storeSettings || {}
  const location = [store.district, store.city].filter(Boolean).join(', ')
  const whatsapp = store.phone.replace(/\D/g, '').replace(/^0/, '62')
  const latitude = Number(storeSettings.latitude ?? STORE.lat)
  const longitude = Number(storeSettings.longitude ?? STORE.lng)
  const openTime = storeSettings.openTime || '08:00'
  const closeTime = storeSettings.closeTime || '17:00'
  const deliveryOptions = storeSettings.deliveryOptions || {}
  const deliveryMethods = [
    deliveryOptions.villageCourier !== false && 'Kurir Desa Kebonagung (Antar langsung area Sidoarjo)',
    deliveryOptions.regularCourier !== false && 'Ekspedisi Reguler Lintas Kota (JNE, J&T, SiCepat)',
  ].filter(Boolean)
  const reviewCount = products.reduce((sum, product) => sum + Number(product.reviews || 0), 0)
  const rating = reviewCount
    ? products.reduce((sum, product) => sum + Number(product.rating || 0) * Number(product.reviews || 0), 0) / reviewCount
    : 0
  const sold = products.reduce((sum, product) => sum + Number(product.sold || 0), 0)
  const isOpen = storeSettings.isOpen !== false
  return (
    <main className={`wrap page seller-storefront${adminPreview ? ' seller-storefront-preview' : ''}`}>
      {adminPreviewBack}
      {!adminPreview && <div className="crumb"><Link to="/">Beranda</Link><span>/</span><Link to="/katalog">Katalog</Link><span>/</span><b>{store.storeName}</b></div>}
      <section className="prof seller-store-hero">
        <div className="ph">
          {storeSettings.coverImage
            ? <img src={storeSettings.coverImage} alt={`Sampul ${store.storeName}`} />
            : store.storeName.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <div className="seller-store-badges">
            <span className="pill y">UMKM</span>
            <span className="pill s">{storeSettings.category || 'Kategori utama belum diatur'}</span>
            <span className={`pill ${isOpen ? 'g' : 'y'}`}>{isOpen ? 'Toko buka' : 'Tutup sementara'}</span>
          </div>
          <h1>{store.storeName}</h1>
          <p className="mu">Pemilik: {store.owner}{location ? ` · ${location}` : ''}</p>
          <div className="card seller-store-story">
            <b>Cerita &amp; Deskripsi Toko</b>
            <p className="mu">{storeSettings.story?.trim() || 'Cerita toko belum ditambahkan oleh penjual.'}</p>
          </div>
          <div className="statrow">
            <div className="stat g"><b>{rating ? rating.toFixed(1) : '—'}</b><span className="mu">Rating toko</span></div>
            <div className="stat"><b>{sold}</b><span className="mu">Produk terjual</span></div>
            <div className="stat"><b>{products.length}</b><span className="mu">Produk aktif</span></div>
          </div>
          <div className="seller-store-actions">
            {whatsapp && <a className="btn pri" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsapp}`}>Hubungi via WhatsApp</a>}
            <button className="btn lt" onClick={() => document.getElementById('seller-store-location')?.scrollIntoView({ behavior: 'smooth' })}>Lihat Peta Lokasi</button>
          </div>
        </div>
      </section>

      <section className="sec" id="seller-store-location">
        <div className="sec-h">
          <div>
            <div className="eyebrow">Peta Digital &amp; Navigasi Wilayah</div>
            <h2>Lokasi Produksi {store.storeName}</h2>
            <p className="mu">Alamat toko dan titik lokasi yang dibagikan oleh penjual.</p>
          </div>
          <a className="btn dk sm" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${latitude},${longitude}`}>Petunjuk Arah GPS</a>
        </div>
        <div className="mapbox">
          <MapEmbed height={420} lat={latitude} lng={longitude} />
          <div className="card side">
            <div className="seller-store-location-heading">
              <span className="avatar">{store.storeName.slice(0, 1).toUpperCase()}</span>
              <div><b>{store.storeName}</b><span className="gtxt">{isOpen ? `Buka ${openTime}–${closeTime} WIB` : 'Tutup sementara'}</span></div>
            </div>
            <div className="kv"><b>Alamat lengkap toko</b>{store.address || 'Alamat belum diisi.'}</div>
            <div className="row2">
              <div className="kv"><b>Kecamatan</b>{store.district || '—'}</div>
              <div className="kv"><b>Kota / Kabupaten</b>{store.city || '—'}</div>
            </div>
            <div className="kv"><b>Nomor WhatsApp layanan</b>{whatsapp ? <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">{store.phone}</a> : 'Belum diisi.'}</div>
            <div className="kv"><b>Koordinat peta</b><code>{latitude}, {longitude}</code></div>
            <div className="kv"><b>Jam operasional</b>{isOpen ? `${openTime}–${closeTime} WIB` : 'Toko tutup sementara'}</div>
            <div className="kv"><b>Dukungan pengiriman</b><span>{deliveryMethods.length ? deliveryMethods.join(' · ') : 'Belum ada metode pengiriman yang tersedia.'}</span></div>
            <a className="btn dk block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${latitude},${longitude}`}>Navigasi Rute Google Maps</a>
            <a className="btn ol block" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`}>Buka di OpenStreetMap</a>
          </div>
        </div>
      </section>

      {!adminPreview && <section className="sec">
        <div className="sec-h"><div><div className="eyebrow">Etalase UMKM</div><h2>Produk dari {store.storeName}</h2></div></div>
        {products.length
          ? <div className="grid4">{products.map((product) => <ProductCard key={product.id} p={product} onAdd={(_, message) => show(message || 'Ditambahkan ke keranjang')} />)}</div>
          : <p className="mu">Toko ini belum memiliki produk.</p>}
      </section>}
      <Toast msg={toast} />
    </main>
  )
}
