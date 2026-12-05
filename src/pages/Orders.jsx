import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE, rupiah } from '../data.js'
import { CartProductImage } from '../components/ui.jsx'

const TABS = [
  { id: 'semua', label: 'Semua' },
  { id: 'Dikemas', label: 'Dikemas' },
  { id: 'Dikirim', label: 'Dalam Pengiriman' },
  { id: 'Selesai', label: 'Selesai' },
]
const STATUS_CLASS = { Diterima: 'received', Dikemas: 'packed', Dikirim: 'shipped', Selesai: 'complete' }

export default function Orders() {
  const { user, loading, orders, ordersError, products, confirmOrderReceived, reorderOrder, refreshOrders } = useStore()
  const [tab, setTab] = useState('semua')
  const [query, setQuery] = useState('')
  const [busyOrder, setBusyOrder] = useState('')
  const [message, setMessage] = useState('')
  const [retryingOrders, setRetryingOrders] = useState(false)
  const navigate = useNavigate()

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesTab = tab === 'semua' || order.status === tab
    const searchText = `${order.id} ${order.lines.map((line) => line.name).join(' ')}`.toLowerCase()
    return matchesTab && searchText.includes(query.trim().toLowerCase())
  }), [orders, query, tab])

  const confirmReceived = async (order) => {
    if (!window.confirm(`Konfirmasi bahwa pesanan #${order.id} sudah diterima?`)) return
    try {
      setMessage('')
      setBusyOrder(order.id)
      await confirmOrderReceived(order.id)
      setMessage(`Penerimaan pesanan #${order.id} berhasil dikonfirmasi.`)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusyOrder('')
    }
  }

  const buyAgain = async (order) => {
    try {
      setMessage('')
      setBusyOrder(order.id)
      await reorderOrder(order)
      navigate('/keranjang')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusyOrder('')
    }
  }

  return (
    <main className="wrap page orders-page">
      <div className="orders-heading">
        <div>
          <div className="eyebrow">LAYANAN PEMBELI</div>
          <h1>Pesanan Saya</h1>
          <p className="mu">Pantau status pengiriman, riwayat belanja, dan konfirmasi penerimaan paket UMKM.</p>
        </div>
        {user?.role === 'buyer' && (
          <label className="orders-search">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nomor pesanan atau produk..." aria-label="Cari nomor pesanan atau produk" />
          </label>
        )}
      </div>

      {message && <div className="orders-message" role="status">{message}</div>}
      {loading ? (
        <div className="card orders-empty">Memuat pesanan…</div>
      ) : !user ? (
        <div className="card orders-empty">
          <h2>Masuk untuk melihat pesanan</h2>
          <p className="mu">Riwayat belanja dan konfirmasi penerimaan tersedia setelah masuk ke akun pembeli.</p>
          <Link className="btn dk" to="/masuk">Masuk sebagai Pembeli</Link>
          <p className="mu orders-guest-track">Sudah punya nomor resi? <Link className="gtxt" to="/lacak-pesanan">Lacak pengiriman tanpa masuk</Link>.</p>
        </div>
      ) : user.role !== 'buyer' ? (
        <div className="card orders-empty">
          <h2>Belum Ada Pesanan</h2>
          <Link className="btn dk" to="/katalog">Ayo Berbelanja</Link>
        </div>
      ) : (
        <>
          <div className="orders-tabs" role="tablist" aria-label="Filter pesanan">
            {TABS.map(({ id, label }) => {
              const count = id === 'semua' ? orders.length : orders.filter((order) => order.status === id).length
              return (
                <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
                  {label} ({ordersError ? '—' : count})
                </button>
              )
            })}
          </div>
          {ordersError ? (
            <div className="orders-list">
              <div className="card orders-empty" role="alert">
                <h2>Riwayat pesanan belum dapat dimuat</h2>
                <p className="mu">{ordersError}</p>
                <button
                  className="btn dk"
                  disabled={retryingOrders}
                  onClick={async () => {
                    setRetryingOrders(true)
                    await refreshOrders()
                    setRetryingOrders(false)
                  }}
                >
                  {retryingOrders ? 'Memuat…' : 'Coba Lagi'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="orders-list">
                {!filteredOrders.length ? (
                  <div className="card orders-empty">
                    <h2>
                      {query
                        ? 'Pesanan tidak ditemukan'
                        : tab === 'Dikemas'
                          ? 'Tidak ada pesanan dikemas'
                          : tab === 'Dikirim'
                            ? 'Belum ada pesanan dalam pengiriman'
                            : tab === 'Selesai'
                              ? 'Belum ada pesanan selesai'
                              : 'Belum Ada Pesanan'}
                    </h2>
                    {query && <p className="mu">Coba ubah kata pencarian atau pilih status lainnya.</p>}
                    {tab === 'semua' && !query && <Link className="btn dk" to="/katalog">Ayo Berbelanja</Link>}
                  </div>
                ) : filteredOrders.map((order) => (
                  <article className="card order-card" key={order.id}>
                <header className="order-card-head">
                  <div className="order-shop">
                    <span className="order-shop-icon" aria-hidden="true">▦</span>
                    <b>{STORE.name}</b>
                    <span className="mu">· {order.date}</span>
                    <span className="mu">· #{order.id}</span>
                  </div>
                  <span className={`order-status ${STATUS_CLASS[order.status] || ''}`}>
                    {order.status === 'Diterima' ? 'Pesanan Dibuat' : order.status}
                  </span>
                </header>

                <div className="order-lines">
                  {order.lines.map((line, index) => {
                    return (
                      <div className="order-line" key={`${line.productId}-${line.variant}-${index}`}>
                        <CartProductImage item={line} products={products} className="order-product-image" />
                        <div className="order-line-info">
                          <b>{line.name}</b>
                          <span className="mu">{line.qty} bungkus ({line.variant}) · {rupiah(line.price)}</span>
                          {index === 0 && order.status === 'Selesai' && <span className="mu">Diterima pada {order.trackingHistory?.[order.trackingHistory.length - 1]?.date || order.date}</span>}
                        </div>
                        {index === 0 && <div className="order-total"><span className="mu">Total Pesanan</span><b>{rupiah(order.total)}</b></div>}
                      </div>
                    )
                  })}
                </div>

                <div className="order-card-foot">
                  <p className="mu">
                    {order.status === 'Dikirim'
                      ? order.trackingHistory?.[order.trackingHistory.length - 1]?.note || 'Paket sedang dalam perjalanan ke alamat tujuan.'
                      : order.status === 'Dikemas'
                        ? 'Penjual sedang menyiapkan pesanan.'
                        : order.status === 'Selesai'
                          ? 'Pesanan telah selesai.'
                          : 'Pesanan berhasil dibuat dan menunggu diproses.'}
                  </p>
                  <div className="order-actions">
                    {order.status === 'Dikirim' && (
                      <>
                        <Link className="btn ol sm" to={`/lacak-pesanan?resi=${encodeURIComponent(order.id)}`}>Lacak Pengiriman</Link>
                        <button className="btn dk sm" disabled={busyOrder === order.id} onClick={() => confirmReceived(order)}>
                          {busyOrder === order.id ? 'Memproses…' : 'Pesanan Diterima'}
                        </button>
                      </>
                    )}
                    {order.status === 'Dikemas' && (
                      <a className="btn ol sm" href={`https://wa.me/${STORE.wa}?text=${encodeURIComponent(`Halo, saya ingin menanyakan pesanan #${order.id}.`)}`} target="_blank" rel="noreferrer">Hubungi Penjual</a>
                    )}
                    {order.status === 'Selesai' && (
                      <>
                        {order.lines.some((line) => products.some((product) => String(product.id) === String(line.productId))) && (
                          <button className="btn ol sm" onClick={() => {
                            const line = order.lines.find((item) => products.some((product) => String(product.id) === String(item.productId)))
                            navigate(`/produk/${line.productId}?ulasan=1`)
                          }}>Beri Ulasan</button>
                        )}
                        <button className="btn dk sm" disabled={busyOrder === order.id} onClick={() => buyAgain(order)}>
                          {busyOrder === order.id ? 'Memproses…' : 'Beli Lagi'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  )
}
