import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { rupiah } from '../data.js'

const STEPS = ['Diterima', 'Dikemas', 'Dikirim', 'Selesai']

export default function Orders() {
  const { findOrder } = useStore()
  const [code, setCode] = useState(() => new URLSearchParams(location.search).get('resi') || '')
  const [result, setResult] = useState(undefined)
  const [requestError, setRequestError] = useState('')
  const track = async (e) => {
    e.preventDefault()
    try {
      setRequestError('')
      setResult(await findOrder(code))
    } catch (error) {
      setRequestError(error.message)
      setResult(undefined)
    }
  }

  return (
    <main className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>›<b>Lacak Pesanan</b></div>
      <h1 style={{ fontSize: 32 }}>Lacak Pesanan</h1>
      <p className="mu" style={{ marginBottom: 24 }}>Masukkan nomor resi untuk melihat status dan detail pengiriman.</p>
      {requestError && <div className="err" role="alert">{requestError}</div>}

      <div className="card track-card">
        <h2 style={{ marginBottom: 14 }}>Cari resi</h2>
        <form onSubmit={track} className="track-form">
          <input className="inp" aria-label="Nomor resi" placeholder="Masukkan nomor resi, mis. PSD-18867" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn dk">Lacak</button>
        </form>
        {result === null && <div className="err" style={{ marginTop: 14 }}>Resi tidak ditemukan. Periksa kembali nomor resi Anda.</div>}
        {result && (
          <div className="track-result">
            <div className="rcode" style={{ fontSize: 18 }}>#{result.id}</div>
            <div className="mu" style={{ fontSize: 12 }}>{result.date} · {result.name} · {result.items} barang · {result.payment} · {result.courier}</div>
            <div className="timeline">
              {STEPS.map((step, index) => (
                <div key={step} className={index <= STEPS.indexOf(result.status) ? 'on' : ''}><i>{index + 1}</i>{step}</div>
              ))}
            </div>
            {result.courierName && <p className="mu" style={{ fontSize: 13 }}>Kurir: <b>{result.courierName}</b></p>}
            <p style={{ fontWeight: 700 }}>Total: {rupiah(result.total)}</p>
          </div>
        )}
      </div>
      <p className="mu track-back">Mau belanja dulu? <Link className="gtxt" to="/keranjang">Buka keranjang</Link> atau <Link className="gtxt" to="/katalog">lihat katalog</Link>.</p>
    </main>
  )
}
