import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE, CATEGORIES, TYPES, UNITS, rupiah } from '../data.js'
import { ProductImage, Toast, useToast } from '../components/ui.jsx'

const NEXT = { Diterima: ['Dikemas', 'Tandai dikemas'], Dikemas: ['Dikirim', 'Tandai dikirim'], Dikirim: ['Selesai', 'Tandai selesai'] }
const statusPill = { Diterima: 's', Dikemas: 'b', Dikirim: 'y', Selesai: 'g' }
const ORDER_MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5, Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11 }
const ORDER_STATUS_LABEL = { Diterima: 'Perlu diproses', Dikemas: 'Perlu dikirim', Dikirim: 'Dalam pengiriman', Selesai: 'Selesai' }

function orderDate(value) {
  const [day, month, year] = String(value || '').split(' ')
  if (!ORDER_MONTHS.hasOwnProperty(month) || !day || !year) return null
  const date = new Date(Number(year), ORDER_MONTHS[month], Number(day))
  return Number.isNaN(date.getTime()) ? null : date
}

function AdminIcon({ name }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>
      {name === 'overview' && <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>}
      {name === 'products' && <><path d="m4 8 8-4 8 4-8 4-8-4Z" /><path d="M4 8v8l8 4 8-4V8M12 12v8" /></>}
      {name === 'orders' && <><path d="M5 5h14v15H5z" /><path d="M9 5V3h6v2M8 10h8M8 14h8M8 17h4" /></>}
      {name === 'reports' && <><path d="M4 19h16" /><path d="M7 16v-5M12 16V5M17 16V9" /></>}
      {name === 'settings' && <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" /></>}
      {name === 'store' && <><path d="M4 10h16v10H4zM3 10l2-6h14l2 6" /><path d="M9 20v-6h6v6M3 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" /></>}
      {name === 'search' && <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4.5 4.5" /></>}
      {name === 'calendar' && <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>}
      {name === 'wallet' && <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 9h18M16 14h2" /><path d="M6 6V4h12" /></>}
      {name === 'star' && <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />}
      {name === 'arrow' && <><path d="M5 12h14M13 6l6 6-6 6" /></>}
      {name === 'back' && <><path d="m14 18-6-6 6-6" /><path d="M8 12h12" /></>}
    </svg>
  )
}

const EMPTY = { name: '', category: CATEGORIES[0], type: 'Handmade', unit: 'pack', price: '', oldPrice: '', stock: '', desc: '', pirt: '', featured: false, tag: '', image: '', emoji: '🛍️', color: '#e2e8f0' }

function ProductForm({ initial, onSave, onClose, storeName }) {
  const [f, setF] = useState(initial || EMPTY)
  const [vars, setVars] = useState(initial?.variants || [])
  const [err, setErr] = useState('')
  const s = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const upload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) return setErr('Ukuran gambar maksimal 1,5 MB.')
    const r = new FileReader()
    r.onload = () => setF((p) => ({ ...p, image: r.result }))
    r.readAsDataURL(file)
  }
  const setVar = (i, k, val) => setVars(vars.map((v, j) => (j === i ? { ...v, [k]: val } : v)))

  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Nama produk wajib diisi.')
    if (!(+f.price > 0)) return setErr('Harga harus lebih dari 0.')
    if (f.stock === '' || +f.stock < 0) return setErr('Stok tidak valid.')
    const variants = vars.filter((v) => v.label.trim() && +v.price > 0).map((v) => ({ ...v, price: +v.price }))
    onSave({
      ...f, price: +f.price, oldPrice: f.oldPrice ? +f.oldPrice : 0, stock: +f.stock,
      store: storeName,
      variants: variants.length ? variants : [{ label: 'Standar', note: 'Kemasan Standar', price: +f.price }],
    })
  }

  return (
    <div className="modalbg" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{initial ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
        {err && <div className="err">{err}</div>}
        <div className="field"><label>Nama Produk *</label><input className="inp" value={f.name} onChange={s('name')} /></div>
        <div className="row2">
          <div className="field"><label>Kategori</label><select className="inp" value={f.category} onChange={s('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="field"><label>Jenis Produk</label><select className="inp" value={f.type} onChange={s('type')}>{TYPES.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className="row2">
          <div className="field"><label>Harga (Rp) *</label><input className="inp" type="number" value={f.price} onChange={s('price')} /></div>
          <div className="field"><label>Harga Coret (opsional)</label><input className="inp" type="number" value={f.oldPrice} onChange={s('oldPrice')} /></div>
        </div>
        <div className="row2">
          <div className="field"><label>Stok *</label><input className="inp" type="number" value={f.stock} onChange={s('stock')} /></div>
          <div className="field"><label>Satuan</label><select className="inp" value={f.unit} onChange={s('unit')}>{UNITS.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className="row2">
          <div className="field"><label>Nomor P-IRT</label><input className="inp" value={f.pirt} onChange={s('pirt')} /></div>
          <div className="field"><label>Label Lencana (mis. Best Seller)</label><input className="inp" value={f.tag} onChange={s('tag')} /></div>
        </div>
        <div className="field"><label>Deskripsi</label><textarea className="inp" value={f.desc} onChange={s('desc')} /></div>
        <div className="field">
          <label>Foto Produk (upload dari HP/laptop)</label>
          <input type="file" accept="image/*" onChange={upload} />
          {f.image && <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}><ProductImage p={f} className="thumb" /><button type="button" className="btn dg sm" onClick={() => setF({ ...f, image: '' })}>Hapus foto</button></div>}
        </div>
        <div className="field">
          <label style={{ display: 'flex', justifyContent: 'space-between' }}>Varian Ukuran & Harga
            <button type="button" className="gtxt" onClick={() => setVars([...vars, { label: '', note: '', price: '' }])}>+ Tambah varian</button></label>
          {vars.map((v, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 30px', gap: 8 }}>
              <input className="inp" placeholder="250 gram" value={v.label} onChange={(e) => setVar(i, 'label', e.target.value)} />
              <input className="inp" placeholder="Catatan" value={v.note} onChange={(e) => setVar(i, 'note', e.target.value)} />
              <input className="inp" type="number" placeholder="Harga" value={v.price} onChange={(e) => setVar(i, 'price', e.target.value)} />
              <button type="button" style={{ color: '#dc2626' }} onClick={() => setVars(vars.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
        </div>
        <label style={{ display: 'flex', gap: 8, marginBottom: 20 }}><input type="checkbox" checked={f.featured} onChange={s('featured')} /> Tandai sebagai Produk Unggulan</label>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn ol" onClick={onClose}>Batal</button>
          <button className="btn dk">Simpan Produk</button>
        </div>
      </form>
    </div>
  )
}

export default function Admin() {
  const { user, logout, sellerProducts: products, sellerProductsError, orders, addProduct, updateProduct, deleteProduct, updateOrder, deleteOrder } = useStore()
  const nav = useNavigate()
  const [tab, setTab] = useState('overview')
  const [modal, setModal] = useState(null) // null | 'new' | product
  const [toast, show] = useToast()
  const storeProfilePath = user?.id ? `/profil-umkm/${user.id}` : '/profil-umkm'

  const low = products.filter((p) => p.stock <= 5).length
  const pending = orders.filter((o) => o.status === 'Diterima' || o.status === 'Dikemas').length
  const completed = orders.filter((o) => o.status === 'Selesai')
  const revenue = completed.reduce((sum, order) => sum + Number(order.total || 0), 0)
  const reviewCount = products.reduce((sum, product) => sum + Number(product.reviews || 0), 0)
  const rating = reviewCount
    ? products.reduce((sum, product) => sum + Number(product.rating || 0) * Number(product.reviews || 0), 0) / reviewCount
    : 0
  const recentOrders = [...orders].sort((a, b) => (orderDate(b.date)?.getTime() || 0) - (orderDate(a.date)?.getTime() || 0)).slice(0, 4)
  const datedOrders = orders.map((order) => ({ order, date: orderDate(order.date) })).filter((entry) => entry.date)
  const latestOrderDate = datedOrders.reduce((latest, entry) => entry.date > latest ? entry.date : latest, datedOrders[0]?.date || new Date())
  const weekStart = new Date(latestOrderDate)
  weekStart.setDate(weekStart.getDate() - 6)
  const weeklySales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const total = datedOrders.reduce((sum, entry) => (
      entry.date.toDateString() === date.toDateString() ? sum + Number(entry.order.total || 0) : sum
    ), 0)
    return {
      date,
      total,
      label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date).replace('.', ''),
    }
  })
  const maxDailySales = Math.max(...weeklySales.map((day) => day.total), 1)
  const topProducts = [...products].sort((a, b) => Number(b.sold || 0) - Number(a.sold || 0)).slice(0, 3)
  const menu = [
    { id: 'overview', label: 'Ringkasan', icon: 'overview' },
    { id: 'products', label: 'Produk Saya', icon: 'products', count: products.length },
    { id: 'orders', label: 'Pesanan Masuk', icon: 'orders', count: pending || null },
    { id: 'reports', label: 'Laporan Penjualan', icon: 'reports' },
    { id: 'settings', label: 'Pengaturan Toko', icon: 'settings' },
  ]

  const save = (data) => {
    if (modal === 'new') { addProduct(data); show('Produk ditambahkan') }
    else { updateProduct(modal.id, data); show('Produk diperbarui') }
    setModal(null)
  }
  const del = (p) => { if (confirm(`Hapus produk "${p.name}"?`)) { deleteProduct(p.id); show('Produk dihapus') } }
  const advance = (o) => {
    const [next] = NEXT[o.status]
    let courierName = o.courierName
    if (next === 'Dikirim' && o.courier === 'kurir_desa') {
      const n = prompt('Masukkan nama kurir desa:', courierName || '')
      if (n === null) return
      courierName = n
    }
    updateOrder(o.id, { status: next, courierName })
    show(`Pesanan #${o.id} → ${next}`)
  }

  const renderOrders = (items) => (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>Pesanan</th><th>Pembeli & Produk</th><th>Total</th><th>Status</th><th className="admin-action-cell">Aksi</th></tr></thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan={5} className="mu admin-empty">Belum ada pesanan masuk.</td></tr>}
          {items.map((o) => (
            <tr key={o.id}>
              <td><b className="rcode">#{o.id}</b><span className="admin-date">{o.date}</span></td>
              <td><b>{o.name}</b><span className="admin-date">{o.lines?.map((line) => line.name).filter(Boolean).join(', ') || `${o.items} barang`}</span></td>
              <td><b>{rupiah(o.total)}</b></td>
              <td><span className={'pill ' + statusPill[o.status]}>{ORDER_STATUS_LABEL[o.status] || o.status}</span></td>
              <td className="admin-action-cell">
                {NEXT[o.status] ? <button className="btn dk sm" onClick={() => advance(o)}>{NEXT[o.status][1]}</button> : <span className="mu admin-detail">Detail</span>}
                <button className="admin-delete-order" title="Hapus pesanan" onClick={() => confirm(`Hapus pesanan #${o.id}?`) && deleteOrder(o.id)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  const renderSalesChart = () => (
    <div className="admin-chart">
      <div className="admin-chart-total">{rupiah(weeklySales.reduce((sum, day) => sum + day.total, 0))}</div>
      <p className="mu">Total nilai pesanan pada 7 hari terakhir dari transaksi yang tersedia.</p>
      <div className="admin-chart-bars" role="img" aria-label="Grafik nilai pesanan selama tujuh hari">
        {weeklySales.map((day) => (
          <div className="admin-chart-day" key={day.date.toISOString()}>
            <div className="admin-bar-track">
              <span
                className={'admin-bar' + (day.total === maxDailySales && day.total > 0 ? ' is-high' : '')}
                style={{ height: `${day.total ? Math.max(12, day.total / maxDailySales * 100) : 4}%` }}
                title={`${day.label}: ${rupiah(day.total)}`}
              />
            </div>
            <span className="admin-chart-label">{day.label}</span>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <Link to="/" className="logo admin-logo"><i><img src="/logo.svg" alt="" width="20" height="20" /></i><span>Desan<b>tara</b></span></Link>
        <span className="admin-role">Dasbor Penjual</span>
        <div className="admin-top-actions">
          <span className="admin-hours"><span className="admin-online-dot" /> Toko buka · 08:00–17:00 WIB</span>
          <Link to={storeProfilePath} className="btn ol sm">Lihat Toko</Link>
          <button className="btn dk sm" onClick={() => setModal('new')}>＋ Tambah Produk</button>
          <button className="admin-icon-button" aria-label="Keluar dari akun" onClick={() => { logout(); nav('/masuk') }}><AdminIcon name="back" /></button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-profile">
            <div className="admin-avatar">{(user?.name || 'P').slice(0, 1).toUpperCase()}</div>
            <div className="admin-profile-copy"><b>{user?.name || STORE.owner}</b><span>{user?.storeName || STORE.name}</span><small>{[user?.district, user?.city].filter(Boolean).join(', ') || STORE.village}</small></div>
          </div>
          <nav className="admin-menu" aria-label="Navigasi dasbor">
            {menu.map((item) => (
              <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
                <AdminIcon name={item.icon} /><span>{item.label}</span>{item.count ? <small>{item.count}</small> : null}
              </button>
            ))}
          </nav>
          <Link to="/" className="admin-back-link"><AdminIcon name="back" /> Kembali ke Beranda</Link>
        </aside>

        <main className="admin-content">
          {sellerProductsError && <div className="err" role="alert">{sellerProductsError}</div>}
          {tab === 'overview' && (
            <>
              <div className="admin-heading">
                <div><span className="admin-eyebrow">Ringkasan Performa</span><h1>Ringkasan Toko</h1><p>Pantau pesanan masuk, stok produk, dan pencairan dana toko.</p></div>
                <span className="admin-period"><AdminIcon name="calendar" /> 7 hari terakhir</span>
              </div>

              <section className="admin-metrics" aria-label="Ringkasan performa toko">
                <article className="admin-metric"><div className="admin-metric-label">Pendapatan Bersih <AdminIcon name="wallet" /></div><b>{rupiah(revenue)}</b><span className="admin-metric-note">Dari {completed.length} pesanan selesai</span></article>
                <article className="admin-metric"><div className="admin-metric-label">Perlu Dikirim <AdminIcon name="orders" /></div><b>{pending} Pesanan</b><span className="admin-metric-note">{orders.filter((o) => o.status === 'Dikirim').length} pesanan dalam pengiriman</span></article>
                <article className="admin-metric"><div className="admin-metric-label">Produk Aktif <AdminIcon name="products" /></div><b>{products.length} Produk</b><span className={low ? 'admin-metric-alert' : 'admin-metric-note'}>{low ? `${low} produk stok menipis` : 'Semua stok tersedia'}</span></article>
                <article className="admin-metric"><div className="admin-metric-label">Rating Toko <AdminIcon name="star" /></div><b>{rating ? `${rating.toFixed(1)} / 5.0` : '— / 5.0'}</b><span className="admin-metric-note">{reviewCount} ulasan pembeli</span></article>
              </section>

              <section className="admin-panel admin-recent">
                <div className="admin-panel-heading"><div><h2>Pesanan Terbaru</h2><p>Pesanan yang membutuhkan konfirmasi dan pengiriman segera.</p></div><button className="admin-text-button" onClick={() => setTab('orders')}>Lihat Semua <AdminIcon name="arrow" /></button></div>
                {renderOrders(recentOrders)}
              </section>

              <div className="admin-bottom-grid">
                <section className="admin-panel admin-inventory">
                  <div className="admin-panel-heading"><div><h2>Stok & Produk Terlaris</h2><p>Produk dengan penjualan tertinggi di toko.</p></div><button className="admin-text-button" onClick={() => setTab('products')}>Kelola <AdminIcon name="arrow" /></button></div>
                  <div className="admin-top-products">
                    {topProducts.length === 0 && <p className="mu admin-empty">Belum ada produk.</p>}
                    {topProducts.map((product) => (
                      <div className="admin-product-summary" key={product.id}>
                        <ProductImage p={product} className="admin-product-thumb" />
                        <div><b>{product.name}</b><span>Sisa {product.stock} {product.unit} · {product.sold || 0} terjual</span></div>
                        <strong>{rupiah(product.price)}</strong>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="admin-panel admin-sales-panel">
                  <div className="admin-panel-heading"><div><h2>Penjualan Mingguan</h2><p>Nilai pesanan berdasarkan tanggal transaksi.</p></div></div>
                  {renderSalesChart()}
                </section>
              </div>
            </>
          )}

          {tab === 'products' && (
            <>
              <div className="admin-heading"><div><span className="admin-eyebrow">Katalog Toko</span><h1>Produk Saya</h1><p>Kelola produk, harga, dan ketersediaan stok toko.</p></div><button className="btn dk" onClick={() => setModal('new')}>＋ Tambah Produk</button></div>
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><h2>Semua Produk</h2><p>{products.length} produk terdaftar · {low} stok menipis</p></div></div>
                <div className="admin-table-wrap"><table className="admin-table admin-products-table">
                  <thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th className="admin-action-cell">Aksi</th></tr></thead>
                  <tbody>
                    {products.length === 0 && <tr><td colSpan={5} className="mu admin-empty">Belum ada produk. Klik “Tambah Produk”.</td></tr>}
                    {products.map((p) => <tr key={p.id}>
                      <td><div className="pcell"><ProductImage p={p} className="thumb" /><div><b>{p.name}</b><span className="admin-date">{p.store}</span></div></div></td>
                      <td>{p.category}</td><td><b>{rupiah(p.price)}</b></td><td><b className={p.stock <= 5 ? 'admin-stock-low' : ''}>{p.stock}</b> {p.unit}</td>
                      <td className="admin-action-cell"><button className="btn ol sm" onClick={() => setModal(p)}>Edit</button><button className="btn dg sm" onClick={() => del(p)}>Hapus</button></td>
                    </tr>)}
                  </tbody>
                </table></div>
              </section>
            </>
          )}

          {tab === 'orders' && (
            <>
              <div className="admin-heading"><div><span className="admin-eyebrow">Transaksi Toko</span><h1>Pesanan Masuk</h1><p>Kelola pesanan pelanggan hingga selesai dikirim.</p></div></div>
              <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Semua Pesanan</h2><p>{orders.length} pesanan · {pending} perlu diproses</p></div></div>{renderOrders(orders)}</section>
            </>
          )}

          {tab === 'reports' && (
            <>
              <div className="admin-heading"><div><span className="admin-eyebrow">Performa Toko</span><h1>Laporan Penjualan</h1><p>Ringkasan nilai transaksi dari pesanan yang tercatat.</p></div><span className="admin-period"><AdminIcon name="calendar" /> 7 hari terakhir</span></div>
              <div className="admin-report-grid">
                <section className="admin-panel admin-report-total"><span>Total Pendapatan Selesai</span><b>{rupiah(revenue)}</b><small>{completed.length} pesanan selesai</small></section>
                <section className="admin-panel admin-report-total"><span>Total Nilai Pesanan</span><b>{rupiah(orders.reduce((sum, order) => sum + Number(order.total || 0), 0))}</b><small>{orders.length} pesanan tercatat</small></section>
              </div>
              <section className="admin-panel admin-report-chart"><div className="admin-panel-heading"><div><h2>Penjualan Mingguan</h2><p>Nilai pesanan berdasarkan tanggal transaksi.</p></div></div>{renderSalesChart()}</section>
            </>
          )}

          {tab === 'settings' && (
            <>
              <div className="admin-heading"><div><span className="admin-eyebrow">Informasi Toko</span><h1>Pengaturan Toko</h1><p>Informasi publik yang ditampilkan kepada pembeli.</p></div></div>
              <section className="admin-panel admin-settings">
                <div className="admin-settings-icon"><AdminIcon name="store" /></div>
                <div><span className="admin-eyebrow">Profil Toko</span><h2>{user?.storeName || STORE.name}</h2><p>Informasi dan katalog publik untuk toko UMKM Anda.</p>
                  <dl><div><dt>Pemilik</dt><dd>{user?.name || STORE.owner}</dd></div><div><dt>Lokasi</dt><dd>{[user?.address, user?.district, user?.city].filter(Boolean).join(', ') || STORE.village}</dd></div><div><dt>Jam operasional</dt><dd>{STORE.hours}</dd></div></dl>
                  <Link to={storeProfilePath} className="btn ol sm">Lihat profil publik</Link>
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      {modal && <ProductForm initial={modal === 'new' ? null : modal} onSave={save} onClose={() => setModal(null)} storeName={user?.storeName || STORE.name} />}
      <Toast msg={toast} />
    </div>
  )
}
