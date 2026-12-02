import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { rupiah } from '../data.js'

const STEPS = ['Diterima', 'Dikemas', 'Dikirim', 'Selesai']
const COURIERS = [
  { v: 'kurir_desa', label: 'Kurir Desa (Sidoarjo & sekitar)', fee: 5000 },
  { v: 'jne', label: 'JNE Reguler', fee: 15000 },
  { v: 'pos', label: 'Pos Kilat Khusus', fee: 12000 },
]

export default function Orders() {
  const { cart, setCartQty, removeCart, placeOrder, findOrder, user } = useStore()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', village: '', courier: 'kurir_desa', payment: 'QRIS' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState(undefined)

  const sub = cart.reduce((a, c) => a + c.price * c.qty, 0)
  const fee = cart.length ? COURIERS.find((c) => c.v === form.courier).fee : 0
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.name.trim()) er.name = 'Nama wajib diisi'
    if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(form.phone.replace(/[\s-]/g, ''))) er.phone = 'Nomor WhatsApp tidak valid'
    if (!form.address.trim()) er.address = 'Alamat wajib diisi'
    if (!form.village.trim()) er.village = 'Desa/kecamatan wajib diisi'
    setErrors(er)
    if (Object.keys(er).length) return
    const o = placeOrder(form, fee)
    setDone(o)
    setCode(o.id)
  }

  const track = (e) => {
    e.preventDefault()
    setResult(findOrder(code) || null)
  }

  return (
    <div className="wrap page">
      <h1 style={{ fontSize: 32 }}>Keranjang, Checkout & Lacak Pesanan</h1>
      <p className="mu" style={{ marginBottom: 24 }}>Selesaikan pemesanan Anda dan pantau status pengiriman dengan nomor resi.</p>

      {done && (
        <div className="ok" style={{ fontSize: 15, padding: 16 }}>
          ✅ Pesanan berhasil dibuat! Nomor resi Anda: <b>#{done.id}</b> — simpan untuk melacak pesanan. Total {rupiah(done.total)} ({done.payment}).
        </div>
      )}

      <div className="mapbox" style={{ gridTemplateColumns: '1.3fr 1fr', alignItems: 'start' }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 14 }}>🛍️ Keranjang Belanja</h3>
          {cart.length === 0 ? (
            <p className="mu">Keranjang masih kosong. <Link className="gtxt" to="/katalog">Belanja di katalog →</Link></p>
          ) : (
            <table>
              <tbody>
                {cart.map((c, i) => (
                  <tr key={i}>
                    <td style={{ padding: '10px 0' }}><b>{c.name}</b><div className="mu" style={{ fontSize: 12 }}>Varian {c.variant} · {rupiah(c.price)}</div></td>
                    <td style={{ padding: '10px 8px' }}><span className="qty"><button onClick={() => setCartQty(i, c.qty - 1)}>-</button><span>{c.qty}</span><button onClick={() => setCartQty(i, c.qty + 1)}>+</button></span></td>
                    <td style={{ padding: '10px 8px' }}><b>{rupiah(c.price * c.qty)}</b></td>
                    <td style={{ padding: '10px 0' }}><button onClick={() => removeCart(i)} style={{ color: '#dc2626' }}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <form onSubmit={submit} style={{ marginTop: 24, opacity: cart.length ? 1 : .5, pointerEvents: cart.length ? 'auto' : 'none' }}>
            <h3 style={{ marginBottom: 14 }}>📍 Data Pengiriman</h3>
            <div className="row2">
              <div className="field"><label>Nama Penerima *</label><input className="inp" value={form.name} onChange={set('name')} />{errors.name && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.name}</span>}</div>
              <div className="field"><label>Nomor WhatsApp *</label><input className="inp" placeholder="08123456789" value={form.phone} onChange={set('phone')} />{errors.phone && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.phone}</span>}</div>
            </div>
            <div className="field"><label>Alamat Lengkap *</label><textarea className="inp" value={form.address} onChange={set('address')} />{errors.address && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.address}</span>}</div>
            <div className="field"><label>Desa / Kecamatan *</label><input className="inp" value={form.village} onChange={set('village')} />{errors.village && <span style={{ color: '#dc2626', fontSize: 12 }}>{errors.village}</span>}</div>
            <div className="row2">
              <div className="field"><label>Pilihan Kurir</label>
                <select className="inp" value={form.courier} onChange={set('courier')}>{COURIERS.map((c) => <option key={c.v} value={c.v}>{c.label} — {rupiah(c.fee)}</option>)}</select></div>
              <div className="field"><label>Metode Pembayaran</label>
                <select className="inp" value={form.payment} onChange={set('payment')}><option value="QRIS">QRIS</option><option value="COD">COD (Bayar di Tempat)</option></select></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--bd)' }}>
              <span className="mu">Subtotal {rupiah(sub)} + Ongkir {rupiah(fee)}</span><b style={{ fontSize: 18 }}>{rupiah(sub + fee)}</b>
            </div>
            <button className="btn pri block" style={{ padding: 14 }}>Buat Pesanan & Terbitkan Resi</button>
          </form>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 14 }}>🔎 Lacak Pesanan</h3>
          <form onSubmit={track} style={{ display: 'flex', gap: 8 }}>
            <input className="inp" placeholder="Masukkan resi, mis. PSD-18867" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn dk">Cari</button>
          </form>
          {result === null && <div className="err" style={{ marginTop: 14 }}>Resi tidak ditemukan. Periksa kembali nomor resi Anda.</div>}
          {result && (
            <div style={{ marginTop: 18 }}>
              <div className="rcode" style={{ fontSize: 18 }}>#{result.id}</div>
              <div className="mu" style={{ fontSize: 12 }}>{result.date} · {result.name} · {result.items} barang · {result.payment} · {result.courier}</div>
              <div className="timeline">
                {STEPS.map((s, i) => (
                  <div key={s} className={i <= STEPS.indexOf(result.status) ? 'on' : ''}><i>{i + 1}</i>{s}</div>
                ))}
              </div>
              {result.courierName && <p className="mu" style={{ fontSize: 13 }}>Kurir: <b>{result.courierName}</b></p>}
              <p style={{ fontWeight: 700 }}>Total: {rupiah(result.total)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
