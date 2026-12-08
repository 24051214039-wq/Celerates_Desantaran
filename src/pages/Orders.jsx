import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { rupiah } from '../data.js'
import { CartProductImage } from '../components/ui.jsx'

const TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'Diterima', label: 'Perlu Diproses' },
  { key: 'Dikemas', label: 'Dikemas' },
  { key: 'Dikirim', label: 'Dalam Pengiriman' },
  { key: 'Selesai', label: 'Selesai' },
]

export default function Orders() {
  const {
    user,
    orders,
    products,
    loading,
    ordersError,
    refreshOrders,
    reorderOrder,
    confirmOrderReceived,
  } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')

  const visibleOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return orders.filter((order) => (
      (tab === 'all' || order.status === tab)
      && (!normalizedQuery
        || String(order.id).toLowerCase().includes(normalizedQuery)
        || order.lines?.some((line) => line.name?.toLowerCase().includes(normalizedQuery)))
    ))
  }, [orders, tab, query])

  const buyAgain = async (order) => {
    try {
      await reorderOrder(order)
      navigate('/keranjang')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const receive = async (order) => {
    if (!window.confirm(`Konfirmasi pesanan #${order.id} sudah diterima?`)) return
    try {
      await confirmOrderReceived(order.id)
      setMessage('Pesanan berhasil dikonfirmasi diterima.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  if (loading) {
    return <main className="wrap page orders-page"><p className="mu">Memuat pesanan...</p></main>
  }

  if (!user) {
    return (
      <main className="wrap page orders-page">
        <div className="orders-empty card">
          <h1>Pesanan Saya</h1>
          <p className="mu">Masuk untuk melihat riwayat dan melacak pesanan Anda.</p>
          <Link className="btn pri" to="/masuk">Masuk Sekarang</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="wrap page orders-page">
      <div className="orders-heading">
        <div>
          <div className="eyebrow">RIWAYAT PEMBELIAN</div>
          <h1>Pesanan Saya</h1>
          <p className="mu">Pantau pesanan dan status pengiriman dari toko UMKM.</p>
        </div>
        <Link className="btn ol" to="/katalog">Belanja Lagi</Link>
      </div>

      {ordersError && (
        <div className="err orders-error" role="alert">
          <span>{ordersError}</span>
          <button className="btn ol sm" type="button" onClick={refreshOrders}>Muat Ulang</button>
        </div>
      )}
      {message && <div className="err" role="alert">{message}</div>}

      <div className="orders-toolbar">
        <div className="orders-tabs" role="tablist" aria-label="Filter status pesanan">
          {TABS.map((item) => {
            const count = item.key === 'all'
              ? orders.length
              : orders.filter((order) => order.status === item.key).length
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                className={tab === item.key ? 'on' : ''}
                onClick={() => setTab(item.key)}
              >
                {item.label} <small>{count}</small>
              </button>
            )
          })}
        </div>
        <label className="orders-search">
          <span>Cari pesanan</span>
          <input
            className="inp"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nomor pesanan atau nama produk"
          />
        </label>
      </div>

      <div className="orders-list">
        {visibleOrders.length === 0 ? (
          <div className="card orders-empty">
            <h2>Belum ada pesanan</h2>
            <p className="mu">Pesanan dengan status ini belum tersedia.</p>
            <Link className="btn pri" to="/katalog">Mulai Belanja</Link>
          </div>
        ) : visibleOrders.map((order) => (
          <article className="card order-card" key={order.id}>
            <header className="order-card-head">
              <div className="order-shop">
                <span className="order-shop-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M4 10h16v10H4zM3 10l2-6h14l2 6" /><path d="M8 20v-6h8v6" /></svg>
                </span>
                <div>
                  <b>{order.sellerName || 'Toko UMKM'}</b>
                  <span>Pesanan #{order.id}</span>
                </div>
              </div>
              <span className={`order-status ${order.status === 'Selesai' ? 'complete' : order.status === 'Dikirim' ? 'shipped' : 'processing'}`}>
                {order.status}
              </span>
            </header>

            {order.lines?.map((line, index) => (
              <div className="order-line" key={`${line.productId}-${line.variant}-${index}`}>
                <CartProductImage
                  item={{ ...line, name: line.name, productId: line.productId, image: line.image || '' }}
                  products={products}
                  className="order-product-image"
                />
                <div className="order-line-copy">
                  <b>{line.name}</b>
                  <span>Varian {line.variant || 'Standar'} · x{line.qty}</span>
                </div>
                <strong>{rupiah(line.price * line.qty)}</strong>
              </div>
            ))}

            <footer className="order-card-foot">
              <div className="order-total">
                <span className="mu">Total Pesanan</span>
                <b>{rupiah(order.total)}</b>
              </div>
              <div className="order-actions">
                {order.status === 'Dikirim' && (
                  <button className="btn dk sm" type="button" onClick={() => receive(order)}>Pesanan Diterima</button>
                )}
                <Link className="btn ol sm" to={`/lacak-pesanan?resi=${encodeURIComponent(order.id)}`}>Lacak Pesanan</Link>
                {order.status === 'Selesai' && (
                  <button className="btn dk sm" type="button" onClick={() => buyAgain(order)}>Beli Lagi</button>
                )}
              </div>
            </footer>
          </article>
        ))}
      </div>
    </main>
  )
}
