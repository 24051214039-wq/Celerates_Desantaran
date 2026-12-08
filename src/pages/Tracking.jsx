import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { rupiah } from '../data.js'
import { CartProductImage } from '../components/ui.jsx'

const STEPS = ['Diterima', 'Dikemas', 'Dikirim', 'Selesai']
const STEP_LABELS = {
  Diterima: 'Pesanan Diterima',
  Dikemas: 'Dikemas Penjual',
  Dikirim: 'Dalam Pengiriman',
  Selesai: 'Pesanan Tiba',
}

export default function Tracking() {
  const { findOrder, products, confirmOrderReceived } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [autoTracking] = useState(() => Boolean(searchParams.get('resi')))
  const [code, setCode] = useState(searchParams.get('resi') || '')
  const [result, setResult] = useState(undefined)
  const [requestError, setRequestError] = useState('')
  const [loading, setLoading] = useState(autoTracking)
  const [confirming, setConfirming] = useState(false)

  const track = async (value) => {
    const resi = value.trim()
    if (!resi) {
      setRequestError('Masukkan nomor pesanan atau resi terlebih dahulu.')
      setResult(undefined)
      return
    }
    try {
      setLoading(true)
      setRequestError('')
      setSearchParams({ resi })
      setResult(await findOrder(resi))
    } catch (error) {
      setRequestError(error.message)
      setResult(undefined)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const resi = searchParams.get('resi')
    if (resi) {
      setCode(resi)
      track(resi)
    }
  }, [])

  const currentStep = result ? STEPS.indexOf(result.status) : -1
  const courierLabel = result?.courier === 'kurir_desa' ? 'Kurir Desa Kebonagung' : result?.courier === 'jne' ? 'JNE Reguler' : 'Pos Kilat Khusus'
  const confirmReceived = async () => {
    if (!window.confirm(`Konfirmasi bahwa pesanan #${result.id} sudah diterima?`)) return
    try {
      setConfirming(true)
      setRequestError('')
      setResult(await confirmOrderReceived(result.id))
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setConfirming(false)
    }
  }

  return (
    <main className="wrap page tracking-page">
      <div className="eyebrow">LAYANAN PEMBELI</div>
      <h1>Lacak Pengiriman Barang</h1>
      <p className="mu tracking-intro">Pantau posisi paket secara langsung dari rumah produksi UMKM hingga tiba di alamat Anda.</p>

      {!result && (!autoTracking || result === null || requestError) && (
        <form className="card tracking-search" onSubmit={(event) => { event.preventDefault(); track(code) }}>
          <label htmlFor="tracking-code">Nomor Pesanan / Resi</label>
          <div className="track-form">
            <input id="tracking-code" className="inp" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Contoh: PSD-A1B2C3D4" />
            <button className="btn dk" disabled={loading}>{loading ? 'Mencari…' : 'Lacak Pengiriman'}</button>
          </div>
          {requestError && <p className="err" role="alert">{requestError}</p>}
        </form>
      )}
      {!result && autoTracking && loading && <p className="mu tracking-loading" role="status">Memuat detail pengiriman…</p>}

      {result === null && <div className="err tracking-error" role="alert">Pesanan tidak ditemukan. Periksa kembali nomor pesanan atau resi Anda.</div>}
      {requestError && result !== null && result !== undefined && <div className="err tracking-error" role="alert">{requestError}</div>}

      {result && (
        <>
          <section className="card tracking-order">
            <div className="tracking-order-overview">
              <CartProductImage item={result.lines[0] || {}} products={products} className="tracking-product-image" />
              <div className="tracking-product-info">
                <div className="mu">#{result.id} · Resi {result.id}</div>
                <h2>{result.lines[0]?.name || 'Pesanan Desantara'}</h2>
                <p className="mu">{result.lines[0]?.qty || result.items} barang · {rupiah(result.lines[0]?.price || result.total)}</p>
              </div>
              <div className="tracking-state">
                <span className={`order-status ${result.status === 'Selesai' ? 'complete' : 'shipped'}`}>{result.status === 'Dikirim' ? 'Dalam Pengiriman' : result.status}</span>
                <b>
                  {result.status === 'Diterima' ? 'Pesanan telah dikonfirmasi penjual'
                    : result.status === 'Dikemas' ? 'Penjual sedang menyiapkan pesanan'
                      : result.status === 'Dikirim' ? 'Estimasi tiba mengikuti jadwal kurir'
                        : 'Pesanan telah diterima'}
                </b>
              </div>
            </div>
            <div className="tracking-steps">
              {STEPS.map((step, index) => (
                <div key={step} className={index <= currentStep ? 'on' : ''} aria-current={index === currentStep ? 'step' : undefined}>
                  <i aria-hidden="true">{index < currentStep ? '✓' : index + 1}</i>
                  <b>{STEP_LABELS[step]}</b>
                  <span>{result.trackingHistory?.find((event) => event.status === step)?.date || (index <= currentStep ? result.date : 'Menunggu konfirmasi')}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="tracking-details">
            <section className="card tracking-history">
              <h2>Riwayat Perjalanan Paket</h2>
              {!result.trackingHistory?.length ? <p className="mu">Belum ada pembaruan perjalanan paket.</p> : (
                <ol>
                  {[...result.trackingHistory].reverse().map((event) => (
                    <li key={event.id}>
                      <time>{event.date}</time>
                      <b>{event.title || event.status}</b>
                      <p className="mu">{event.note || `Status pesanan berubah menjadi ${event.status}.`}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
            <aside className="card tracking-courier">
              <h2>Informasi Kurir</h2>
              <div className="tracking-info-row"><span className="mu">Layanan Pengiriman</span><b>{courierLabel}</b></div>
              {result.courierName && <div className="tracking-info-row"><span className="mu">Nama Kurir</span><b>{result.courierName}</b></div>}
              <div className="tracking-info-row"><span className="mu">Nomor Resi</span><b>{result.id}</b></div>
              <div className="tracking-info-row"><span className="mu">Alamat Tujuan</span><b>{result.address}</b></div>
              <Link className="btn ol block" to="/pesanan-saya">Pesanan Saya</Link>
              {result.status === 'Dikirim' && (
                <button className="btn dk block" disabled={confirming} onClick={confirmReceived}>
                  {confirming ? 'Memproses…' : 'Pesanan Diterima'}
                </button>
              )}
              {requestError && <p className="err" role="alert">{requestError}</p>}
            </aside>
          </div>
          {!autoTracking && (
            <form className="tracking-search tracking-search-again" onSubmit={(event) => { event.preventDefault(); track(code) }}>
              <label htmlFor="tracking-code-again">Lacak pesanan lain</label>
              <div className="track-form">
                <input id="tracking-code-again" className="inp" value={code} onChange={(event) => setCode(event.target.value)} />
                <button className="btn ol" disabled={loading}>{loading ? 'Mencari…' : 'Cari'}</button>
              </div>
              {requestError && <p className="err" role="alert">{requestError}</p>}
            </form>
          )}
        </>
      )}
      {!result && <p className="mu tracking-back">Kembali ke <Link className="gtxt" to="/pesanan-saya">Pesanan Saya</Link> atau <Link className="gtxt" to="/katalog">lihat katalog</Link>.</p>}
    </main>
  )
}
