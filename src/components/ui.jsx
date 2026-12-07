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
  const [searchOpen, setSearchOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const links = [
    ['/', 'Beranda'],
    ['/katalog', 'Katalog'],
    ['/pesanan-saya', 'Pesanan Saya'],
    ['/tentang', 'Tentang Kami'],
  ]
  if (user?.role === 'seller') links.splice(2, 0, ['/profil-umkm', 'Profil UMKM'])
  const closeMenus = () => {
    setSearchOpen(false)
    setAccountOpen(false)
    setMobileOpen(false)
  }
  const search = (e) => {
    e.preventDefault()
    closeMenus()
    nav('/katalog?q=' + encodeURIComponent(q))
  }

  return (
    <header className="nav">
      <div className="wrap nav-top">
        <Logo />
        <div className="nav-actions">
          <div className="nav-action-wrap">
            <button
              className="nav-action-button"
              onClick={() => { setSearchOpen((open) => !open); setAccountOpen(false) }}
              aria-expanded={searchOpen}
              aria-controls="nav-search-menu"
              aria-label={searchOpen ? 'Tutup pencarian' : 'Cari produk'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4.5 4.5" /></svg>
            </button>
            {searchOpen && (
              <form className="nav-search-popover" id="nav-search-menu" onSubmit={search}>
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari produk desa..."
                  aria-label="Cari produk"
                />
                <button className="btn pri" type="submit">Cari</button>
              </form>
            )}
          </div>
          <div className="nav-account">
            <button
              className="nav-action-button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-expanded={accountOpen}
              aria-controls="nav-account-menu"
              aria-label={user ? `Menu akun: ${user.name}` : 'Masuk atau daftar'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.3" /><path d="M5.5 20v-1.3a6.5 6.5 0 0 1 13 0V20z" /></svg>
            </button>
            {accountOpen && (
              <div className="card nav-dropdown nav-account-menu" id="nav-account-menu">
                {user ? (
                  <>
                    <div className="nav-dropdown-heading">
                      <b>{user.name}</b>
                      <small>{user.role === 'seller' ? 'Penjual' : 'Pembeli'}</small>
                    </div>
                    <Link to="/akun" onClick={closeMenus}>Edit Profil</Link>
                    {user.role === 'seller' && <Link to="/admin" onClick={closeMenus}>Dasbor Penjual</Link>}
                    <Link to="/pesanan-saya" onClick={closeMenus}>Pesanan Saya</Link>
                    <button onClick={() => { closeMenus(); logout(); nav('/') }}>Keluar</button>
                  </>
                ) : (
                  <>
                    <Link to="/masuk" onClick={closeMenus}>Masuk</Link>
                    <Link to="/daftar" onClick={closeMenus}>Daftar</Link>
                  </>
                )}
              </div>
            )}
          </div>
          <Link to="/keranjang" className="nav-action-button nav-cart" aria-label={`Keranjang, ${cartCount} item`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6M10 21h.01M18 21h.01" /></svg>
            {cartCount > 0 && <span className="badge-n">{cartCount}</span>}
          </Link>
          <button
            className="nav-mobile-toggle"
            onClick={() => { setMobileOpen((open) => !open); setAccountOpen(false); setSearchOpen(false) }}
            aria-expanded={mobileOpen}
            aria-controls="nav-mobile-menu"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            <span aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
      </div>
      <nav className="nav-bottom" aria-label="Navigasi utama">
        <div className="wrap nav-links">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
              {label}
            </NavLink>
          ))}
          <Link to="/daftar?role=seller" onClick={closeMenus}>Buka Toko</Link>
        </div>
      </nav>
      {mobileOpen && (
        <div className="nav-mobile-panel" id="nav-mobile-menu">
          <form className="nav-mobile-search" onSubmit={search}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk..." aria-label="Cari produk" />
            <button className="btn pri" type="submit">Cari</button>
          </form>
          <nav className="nav-mobile-links" aria-label="Navigasi utama">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')} onClick={closeMenus}>
                {label}
              </NavLink>
            ))}
            <Link to="/daftar?role=seller" onClick={closeMenus}>Buka Toko</Link>
          </nav>
        </div>
      )}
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
              Pusat digital dan e-commerce produk UMKM desa di Sidoarjo. Menghubungkan produk dan karya usaha lokal dengan pelanggan di berbagai daerah.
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
              <li><Link to="/pesanan-saya">Riwayat Pesanan</Link></li>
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
