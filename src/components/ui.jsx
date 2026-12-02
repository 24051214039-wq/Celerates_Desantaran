import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE, rupiah } from '../data.js'

export function Logo() {
  return (
    <Link to="/" className="logo">
      <i><img src="/logo.svg" alt="Desantara Logo" width="20" height="20" /></i>
      <span>Desan<b>tara</b></span>
    </Link>
  )
}

export function ProductImage({ p, className = 'pimg', children }) {
  const [bad, setBad] = useState(false)
  const src = p.image && !bad ? p.image : null
  return (
    <div className={className} style={{ background: p.color || '#e2e8f0' }}>
      {!src && <span className="image-empty">Foto produk</span>}
      {src && <img src={src} alt={p.name} onError={() => setBad(true)} />}
      {children}
    </div>
  )
}

export function CartProductImage({ item, products, className = 'cart-product-image' }) {
  const product = products.find((entry) => String(entry.id) === String(item.productId))
  const imageProduct = {
    ...product,
    name: item.name,
    image: item.image || product?.image || '',
    color: product?.color,
  }
  return <ProductImage p={imageProduct} className={className} />
}

export function Stars({ v }) {
  return <span><b>{Number(v).toFixed(1)}</b></span>
}

export function ProductCard({ p, onAdd }) {
  const { addToCart } = useStore()
  const nav = useNavigate()
  const add = (e) => {
    e.preventDefault()
    addToCart(p, p.variants[0], 1)
    onAdd && onAdd(p)
  }
  const share = (e) => {
    e.preventDefault()
    const url = location.origin + '/produk/' + p.id
    navigator.clipboard?.writeText(url)
    onAdd && onAdd(p, 'Tautan produk disalin')
  }
  return (
    <div className="card pcard" style={{ cursor: 'pointer' }} onClick={() => nav('/produk/' + p.id)}>
      <ProductImage p={p}>
        <span className="loc">Desa Kebonagung, Sidoarjo</span>
      </ProductImage>
      <div className="pbody">
        <span className="st">{p.store}</span>
        <h3>{p.name}</h3>
        <span style={{ fontSize: 12 }} className="mu"><Stars v={p.rating} /> ({p.reviews} ulasan)</span>
        <div className="pfoot" onClick={(e) => e.stopPropagation()}>
          <b>{rupiah(p.price)}</b>
          <button className="btn ol sm" onClick={share} title="Salin tautan">Salin</button>
          <button className="btn lt sm" onClick={add} disabled={p.stock < 1}>Keranjang</button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ msg }) {
  return msg ? <div className="toast">{msg}</div> : null
}

export function useToast() {
  const [msg, setMsg] = useState('')
  const show = (m) => { setMsg(m); setTimeout(() => setMsg(''), 2200) }
  return [msg, show]
}

export function Navbar() {
  const { user, cartCount, logout } = useStore()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  const links = [['/', 'Beranda'], ['/katalog', 'Katalog'], ['/profil-umkm', 'Profil UMKM'], ['/lacak-pesanan', 'Lacak Pesanan'], ['/tentang', 'Tentang Desa']]
  return (
    <header className="nav">
      <div className="wrap">
        <Logo />
        <nav className="nav-links">
          {links.map(([to, l]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>{l}</NavLink>
          ))}
        </nav>
        <form className="search" onSubmit={(e) => { e.preventDefault(); nav('/katalog?q=' + encodeURIComponent(q)) }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari keripik, anyaman, hasil tani UMKM..." />
        </form>
        <Link to="/keranjang" className="iconbtn" title="Keranjang">
          Keranjang{cartCount > 0 && <span className="badge-n">{cartCount}</span>}
        </Link>
        {user ? (
          <div style={{ position: 'relative' }}>
            <button className="userchip" onClick={() => setMenu(!menu)}>
              <span className="avatar">{user.name[0]}</span>
              <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <b style={{ fontSize: 12 }}>{user.name}</b>
                <small>{user.role === 'seller' ? 'Penjual' : 'Pembeli'}</small>
              </span>
              
            </button>
            {menu && (
              <div className="card" style={{ position: 'absolute', right: 0, top: 48, width: 190, padding: 8, zIndex: 60 }} onClick={() => setMenu(false)}>
                <Link className="btn ol block sm" style={{ marginBottom: 6 }} to="/akun">Edit Profil</Link>
                {user.role === 'seller' && <Link className="btn ol block sm" style={{ marginBottom: 6 }} to="/admin">Dasbor Penjual</Link>}
                <Link className="btn ol block sm" style={{ marginBottom: 6 }} to="/lacak-pesanan">Pesanan Saya</Link>
                <button className="btn dg block sm" onClick={() => { logout(); nav('/') }}>Keluar</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/masuk" style={{ fontWeight: 500 }}>Masuk</Link>
            <Link to="/daftar" className="btn pri">Daftar</Link>
            <Link to="/daftar?role=seller" className="btn am">Buka Toko</Link>
          </>
        )}
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-g">
          <div>
            <Logo />
            <p className="mu" style={{ marginTop: 14, fontSize: 13, maxWidth: 300 }}>
              Pusat digital dan e-commerce produk UMKM desa. Menghubungkan potensi camilan khas Ibu Siti dan mitra UMKM desa langsung ke konsumen.
            </p>
          </div>
          <div>
            <h4>Kemitraan UMKM</h4>
            <ul>
              <li><Link to="/profil-umkm">UMKM Ibu Siti (Sidoarjo)</Link></li>
              <li><Link to="/profil-umkm">Daftar UMKM Mitra</Link></li>
              <li><Link to="/daftar?role=seller">Pendaftaran Toko Baru</Link></li>
              <li><Link to="/admin">Dasbor Penjual</Link></li>
            </ul>
          </div>
          <div>
            <h4>Layanan Pembeli</h4>
            <ul>
              <li><Link to="/katalog">Katalog Produk</Link></li>
              <li><Link to="/keranjang">Keranjang</Link></li>
              <li><Link to="/lacak-pesanan">Riwayat Pesanan</Link></li>
              <li><Link to="/lacak-pesanan">Lacak Pengiriman</Link></li>
              <li><Link to="/tentang">Panduan Belanja</Link></li>
            </ul>
          </div>
          <div>
            <h4>Kontak Layanan</h4>
            <ul>
              <li>Pusat Bantuan: <b className="gtxt">081944916665</b></li>
              <li>WhatsApp: <b className="gtxt">+62 819-4491-6665</b></li>
              <li>Email: halo@<b>Desantara</b>.id</li>
            </ul>
            <span className="opr">Operasional: 08:00 - 17:00 WIB</span>
          </div>
        </div>
        <div className="foot-b">
          <span>© 2026 <b>Desantara</b>. Project Fantastic Four (Alif, Putra, dsb.) — CELERATES</span>
          <span style={{ display: 'flex', gap: 20 }}><a href="#">Privasi</a><a href="#">Ketentuan</a></span>
        </div>
      </div>
    </footer>
  )
}

export function MapEmbed({ height = 340 }) {
  const { lat, lng } = STORE
  const d = 0.012
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d}%2C${lat - d}%2C${lng + d}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lng}`
  return <iframe className="map" style={{ height, minHeight: height }} src={src} title="Peta Lokasi UMKM" loading="lazy" />
}
