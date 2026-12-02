import React, { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { cartLineKey, useStore } from '../store.jsx'
import { rupiah } from '../data.js'
import { CartProductImage } from '../components/ui.jsx'

const COURIERS = [
  { v: 'kurir_desa', label: 'Kurir Desa (Sidoarjo & sekitar)', fee: 5000 },
  { v: 'jne', label: 'JNE Reguler', fee: 15000 },
  { v: 'pos', label: 'Pos Kilat Khusus', fee: 12000 },
]

export default function Checkout() {
  const { cart, products, placeOrder, user } = useStore()
  const [searchParams] = useSearchParams()
  const selectedKeys = new Set(searchParams.getAll('item'))
  const selectedItems = cart.filter((item) => selectedKeys.has(cartLineKey(item)))
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', village: '', courier: 'kurir_desa', payment: 'QRIS' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)
  const [requestError, setRequestError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const subtotal = selectedItems.reduce((total, item) => total + item.price * item.qty, 0)
  const shippingFee = selectedItems.length ? COURIERS.find((courier) => courier.v === form.courier).fee : 0
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const validationErrors = {}
    if (!form.name.trim()) validationErrors.name = 'Nama wajib diisi'
    if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(form.phone.replace(/[\s-]/g, ''))) validationErrors.phone = 'Nomor WhatsApp tidak valid'
    if (!form.address.trim()) validationErrors.address = 'Alamat wajib diisi'
    if (!form.village.trim()) validationErrors.village = 'Desa/kecamatan wajib diisi'
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length) return

    try {
      setRequestError('')
      setSubmitting(true)
      setDone(await placeOrder(form, selectedItems))
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!selectedItems.length && !done && !submitting) return <Navigate to="/keranjang" replace />

  return (
    <main className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>›<Link to="/keranjang">Keranjang</Link>›<b>Checkout</b></div>
      <h1 style={{ fontSize: 32 }}>Checkout</h1>
      <p className="mu" style={{ marginBottom: 24 }}>Lengkapi alamat dan pilih pengiriman untuk menyelesaikan pesanan.</p>

      {done ? (
        <div className="card checkout-success">
          <div className="ok" style={{ fontSize: 15, padding: 16 }}>
            Pesanan berhasil dibuat. Resi <b>#{done.id}</b> · Total {rupiah(done.total)} ({done.payment}).
          </div>
          <div className="checkout-success-actions">
            <Link className="btn pri" to={`/lacak-pesanan?resi=${encodeURIComponent(done.id)}`}>Lacak pesanan</Link>
            <Link className="btn ol" to="/katalog">Lanjut belanja</Link>
          </div>
        </div>
      ) : (
        <>
          {requestError && <div className="err" role="alert">{requestError}</div>}
          <div className="checkout-layout">
            <form onSubmit={submit} className="card checkout-form-card">
              <h2 style={{ marginBottom: 18 }}>Alamat Pengiriman</h2>
              <div className="row2">
                <div className="field">
                  <label htmlFor="checkout-name">Nama Penerima *</label>
                  <input id="checkout-name" className="inp" autoComplete="name" value={form.name} onChange={set('name')} />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="field">
                  <label htmlFor="checkout-phone">Nomor WhatsApp *</label>
                  <input id="checkout-phone" className="inp" type="tel" autoComplete="tel" placeholder="08123456789" value={form.phone} onChange={set('phone')} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
              </div>
              <div className="field">
                <label htmlFor="checkout-address">Alamat Lengkap *</label>
                <textarea id="checkout-address" className="inp" autoComplete="street-address" value={form.address} onChange={set('address')} />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>
              <div className="field">
                <label htmlFor="checkout-village">Desa / Kecamatan *</label>
                <input id="checkout-village" className="inp" value={form.village} onChange={set('village')} />
                {errors.village && <span className="field-error">{errors.village}</span>}
              </div>
              <div className="field">
                <label htmlFor="checkout-courier">Pilihan Kurir</label>
                <select id="checkout-courier" className="inp" value={form.courier} onChange={set('courier')}>
                  {COURIERS.map((courier) => <option key={courier.v} value={courier.v}>{courier.label} — {rupiah(courier.fee)}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="checkout-payment">Metode Pembayaran</label>
                <select id="checkout-payment" className="inp" value={form.payment} onChange={set('payment')}>
                  <option value="QRIS">QRIS</option>
                  <option value="COD">COD (Bayar di Tempat)</option>
                </select>
              </div>
              <button className="btn pri block" style={{ padding: 14 }} disabled={submitting}>
                {submitting ? 'Memproses pesanan…' : 'Buat Pesanan'}
              </button>
            </form>

            <aside className="card checkout-summary">
              <h2>Ringkasan Pesanan</h2>
              <div className="checkout-order-items">
                {selectedItems.map((item) => (
                  <div className="checkout-order-item" key={`${item.productId}-${item.variant}`}>
                    <CartProductImage item={item} products={products} className="checkout-product-image" />
                    <span>{item.name} <span className="mu">× {item.qty}</span></span>
                    <b>{rupiah(item.price * item.qty)}</b>
                  </div>
                ))}
              </div>
              <div className="checkout-summary-row"><span className="mu">Subtotal</span><span>{rupiah(subtotal)}</span></div>
              <div className="checkout-summary-row"><span className="mu">Ongkos kirim</span><span>{rupiah(shippingFee)}</span></div>
              <div className="checkout-total">
                <span>Total pembayaran</span>
                <b>{rupiah(subtotal + shippingFee)}</b>
              </div>
              <Link className="gtxt checkout-back" to="/keranjang">Kembali ke keranjang</Link>
            </aside>
          </div>
        </>
      )}
    </main>
  )
}
