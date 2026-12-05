import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE, rupiah } from '../data.js'
import { ProductCard, ProductImage, MapEmbed, Toast, useToast } from '../components/ui.jsx'

const TABS = ['Deskripsi & Khasiat', 'Spesifikasi & Legalitas', 'Peta Lokasi UMKM (Desa Kebonagung)', 'Ulasan Pembeli']

export default function ProductDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const { products, reviews, addToCart, addReview, deleteReview, user } = useStore()
  const p = products.find((x) => String(x.id) === id)
  const [vi, setVi] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState(0)
  const [toast, show] = useToast()
  const [rv, setRv] = useState({ name: '', rating: 5, text: '' })

  useEffect(() => { setVi(0); setQty(1); setTab(0) }, [id])
  useEffect(() => { if (searchParams.get('ulasan')) setTab(3) }, [searchParams])
  useEffect(() => { if (user) setRv((r) => ({ ...r, name: user.name })) }, [user])

  if (!p) return <div className="wrap page"><div className="card" style={{ padding: 40 }}>Produk tidak ditemukan. <Link className="gtxt" to="/katalog">Kembali ke katalog</Link></div></div>

  const v = p.variants[vi] || { label: 'Standar', price: p.price }
  const revs = reviews.filter((r) => r.productId === p.id)
  const others = products.filter((x) => x.id !== p.id).slice(0, 4)
  const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0
  const url = typeof location !== 'undefined' ? location.href : ''
  const waText = `Halo Bu Siti, saya ingin memesan:%0A- Produk: ${p.name}%0A- Varian: ${v.label}%0A- Jumlah: ${qty}%0A- Subtotal: ${rupiah(v.price * qty)}%0AApakah stok tersedia?`
  const share = (net) => {
    const t = encodeURIComponent(p.name + ' - Desantara')
    const u = encodeURIComponent(url)
    const m = { wa: `https://wa.me/?text=${t}%20${u}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${u}`, x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, tg: `https://t.me/share/url?url=${u}&text=${t}` }
    window.open(m[net], '_blank')
  }
  const submitReview = async (e) => {
    e.preventDefault()
    if (!rv.name.trim() || !rv.text.trim()) return show('Nama dan ulasan wajib diisi')
    try {
      await addReview(p.id, rv)
      setRv({ name: rv.name, rating: 5, text: '' })
      show('Ulasan terkirim, terima kasih!')
    } catch (error) {
      show(error.message)
    }
  }

  const spec = [
    ['Kategori', p.category], ['Jenis', p.type], ['Satuan', p.unit], ['Stok', p.stock],
    ['Produsen', STORE.name + ' (UMKM)'], ['Asal', 'Desa Kebonagung, Sidoarjo, Jawa Timur'],
    ['Elevasi', 'Dataran Rendah (<50 mdpl)'], ['Periode panen', 'Sepanjang Tahun'],
    ['Kadar air', 'Rendah (<3%) / Higienis & Kering'], ['Sertifikasi & Legalitas', p.pirt ? 'P-IRT No. ' + p.pirt : '-'],
  ]

  return (
    <div className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>›<Link to="/katalog">{p.category}</Link>›<b>{p.name}</b></div>
      <div className="card detail">
        <div>
          <ProductImage p={p} className="dimg">
            <div className="tags"><span className="tag-d">Sidoarjo, Jawa Timur</span>{p.tag && <span className="tag-a">{p.tag}</span>}</div>
          </ProductImage>
          <div className="guar">
            <div><b style={{ display: 'block' }}>Buatan Tangan</b><small>Perajin Lokal</small></div>
            <div><b style={{ display: 'block' }}>Binaan UMKM</b><small>Mitra Resmi Desa</small></div>
            <div><b style={{ display: 'block' }}>Izin P-IRT</b><small>Pangan Teruji</small></div>
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottom: '1px solid #f1f5f9' }}>
            <span className="avatar" style={{ background: 'var(--gm)', color: '#fff', fontSize: 12 }}>CB</span>
            <b>{STORE.name}</b>
            <span className="mu" style={{ marginLeft: 'auto', fontSize: 12 }}>Desa Kebonagung, Sidoarjo <Link to="/profil-umkm" className="gtxt" style={{ fontWeight: 700 }}>Lihat profil</Link></span>
          </div>
          <h1 style={{ fontSize: 32, margin: '14px 0 4px' }}>{p.name}</h1>
          <p className="mu">{p.desc.split('.')[0]}.</p>
          <div style={{ display: 'flex', gap: 16, margin: '12px 0', fontSize: 13, flexWrap: 'wrap' }}>
            <span>Rating <b style={{ color: 'var(--am)' }}>{p.rating.toFixed(1)}</b> <span className="mu">({p.reviews + revs.length - 0} Ulasan)</span></span>
            <span>{p.sold} Terjual</span><span className="gtxt">Jaminan 100% Asli</span>
          </div>
          <div className="price-box">
            <div>
              <div className="mu" style={{ fontSize: 12 }}>Harga Pilihan:</div>
              <span className="big">{rupiah(v.price)}</span>{p.oldPrice && vi === 0 && <s>{rupiah(p.oldPrice)}</s>}
              {discount > 0 && vi === 0 && <div><span className="pill y" style={{ marginTop: 6 }}>Hemat {discount}% dari {STORE.name} Langsung</span></div>}
            </div>
            <span className="pill s" style={{ background: '#fff', border: '1px solid var(--bd)' }}>Stok: {p.stock} {p.unit} tersedia</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><b>Pilih Varian Ukuran</b><span className="gtxt">Kemasan Standar</span></div>
          <div className="variants">
            {p.variants.map((x, i) => (
              <button key={x.label} className={'variant' + (vi === i ? ' on' : '')} onClick={() => setVi(i)}>
                <b>{x.label}</b><b style={{ fontWeight: 500 }}>{rupiah(x.price)}</b><small>{x.note}</small>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><b style={{ fontSize: 12 }}>Jumlah: </b>
              <span className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))}>-</button><span>{qty}</span><button onClick={() => setQty(Math.min(p.stock || 1, qty + 1))}>+</button></span>
            </span>
            <span className="mu">Subtotal: <b style={{ color: 'var(--tx)', fontSize: 18 }}>{rupiah(v.price * qty)}</b></span>
          </div>
          <div className="actions">
            <button className="btn pri" disabled={p.stock < 1} onClick={() => { addToCart(p, v, qty); show('Ditambahkan ke keranjang') }}>Tambah ke Keranjang</button>
            <a className="btn lt" target="_blank" rel="noreferrer" href={`https://wa.me/${STORE.wa}?text=${waText}`}>Pesan via WhatsApp</a>
            <button className="btn ol sm" onClick={() => show('Disimpan ke favorit')}>Simpan</button>
          </div>
          <div className="share">
            <b>Bagikan Informasi Produk:</b>
            <button className="sh" style={{ background: '#22c55e' }} onClick={() => share('wa')}>WhatsApp</button>
            <button className="sh" style={{ background: '#1877f2' }} onClick={() => share('fb')}>Facebook</button>
            <button className="sh" style={{ background: '#000' }} onClick={() => share('x')}>X</button>
            <button className="sh" style={{ background: '#229ed9' }} onClick={() => share('tg')}>Telegram</button>
            <button className="sh" style={{ background: '#e2e8f0', color: '#334155' }} onClick={() => { navigator.clipboard?.writeText(url); show('Tautan disalin') }}>Salin Tautan</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 10 }} className="mu">
            <span>Dikirim dari Sidoarjo via <b>JNE / Pos Kilat Khusus</b></span><span className="gtxt">Garansi Pecah Ganti Baru</span>
          </div>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t, i) => (
          <button key={t} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>
            {t}{i === 3 && <span className="pill b" style={{ marginLeft: 8 }}>{p.reviews + revs.length}</span>}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className="card tabcard desc-grid">
          <div>
            <h3>Karakteristik & Keaslian {p.name}</h3>
            <p className="mu" style={{ margin: '8px 0 20px' }}>{p.desc}</p>
            <h4 style={{ marginBottom: 10 }}>Khasiat Alami untuk Daya Tahan Tubuh</h4>
            <div className="ben"><b>Bahan Baku Segar</b><div className="mu" style={{ fontSize: 12 }}>Diambil langsung dari panen kebun desa Sidoarjo, bebas pestisida sintetis.</div></div>
            <div className="ben"><b>Minyak Kelapa Berkualitas</b><div className="mu" style={{ fontSize: 12 }}>Digoreng dengan minyak kelapa jernih tanpa pemakaian berulang.</div></div>
            <div className="ben"><b>Bebas MSG & Pengawet Kimia</b><div className="mu" style={{ fontSize: 12 }}>Rasa gurih alami dari bawang putih lokal dan garam laut rempah pilihan.</div></div>
            <div className="ben" style={{ background: 'var(--bg)', borderColor: 'var(--bd)' }}>
              <b>Anjuran Cara Konsumsi & Penyimpanan</b>
              <div className="mu" style={{ fontSize: 12, marginTop: 4 }}>Cocok untuk camilan santai keluarga saat minum teh atau kopi hangat.<br />Simpan rapat di toples kedap udara agar ketahanan renyah bertahan hingga 3 bulan.<br />Hindari terkena sinar matahari langsung dan tempat lembab.</div>
            </div>
          </div>
          <div>
            <div className="card" style={{ padding: 20 }}>
              <div className="mu" style={{ fontSize: 11, fontWeight: 700 }}>PROFIL PERAJIN</div>
              <p className="mu" style={{ fontSize: 12, margin: '8px 0 12px' }}>Diproduksi langsung oleh Ibu Siti dan keluarga di Desa Kebonagung, Sidoarjo dengan resep tradisi turun-temurun sejak 2012.</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, borderTop: '1px solid #f1f5f9', paddingTop: 10 }}><span className="mu">Desa Kebonagung, Sidoarjo</span><b className="gtxt">Mitra Binaan</b></div>
            </div>
            <div className="jamin">
              <b>Jaminan Mutu Desa</b>
              <p style={{ fontSize: 12, opacity: .85, marginTop: 8 }}>Garansi 100% ganti baru jika keripik melempem atau remuk saat pengiriman. Dikemas dengan bubble wrap tebal dan kardus tebal food grade.</p>
            </div>
          </div>
        </div>
      )}

      {tab === 1 && (
        <div className="card tabcard">
          <h3 style={{ marginBottom: 12 }}>Spesifikasi Produk</h3>
          <div className="specgrid">
            {spec.map(([k, val], i) => (
              <div className="specrow" key={k} style={{ order: i % 2 === 0 ? i : i }}>
                <span>{k}</span><span style={k.startsWith('Sertifikasi') ? { color: 'var(--g)', fontWeight: 700 } : { fontWeight: 500 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 2 && (
        <div className="mapbox">
          <div className="card tabcard">
            <div className="eyebrow">Peta Digital Interaktif</div>
            <h3 style={{ fontSize: 22 }}>Lokasi Sentra UMKM Desa Kebonagung, Sidoarjo</h3>
            <p className="mu" style={{ margin: '4px 0 16px', fontSize: 12 }}>Produk ini diproduksi dan dikirim langsung dari rumah produksi mitra UMKM di Desa Kebonagung, Sukodono, Sidoarjo, Jawa Timur.</p>
            <MapEmbed height={380} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 12 }}><span>Titik Koordinat: <b style={{ fontFamily: 'monospace' }}>{STORE.lat}, {STORE.lng}</b></span><span className="mu">Mendukung Kurir Antar Desa & Ekspedisi Reguler</span></div>
          </div>
          <div>
            <div className="card side">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><span className="avatar" style={{ background: 'var(--gd)', color: '#fff', borderRadius: 12, width: 48, height: 48 }}>C&amp;S</span><div><b>{STORE.name}</b><div className="gtxt" style={{ fontSize: 12 }}>Mitra Resmi Desa</div></div></div>
              <div className="kv" style={{ marginTop: 10 }}><b>Alamat Produksi:</b><span className="mu">{STORE.address}</span></div>
              <div className="kv"><b>Jam Operasional:</b><span className="mu">{STORE.hours}</span></div>
              <div className="kv"><b>Wilayah Geografis:</b><span className="mu">Desa Kebonagung, Kec. Sukodono, Kab. Sidoarjo, Jawa Timur</span></div>
              <a className="btn dk block" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${STORE.lat},${STORE.lng}`}>Petunjuk Arah Google Maps</a>
              <Link className="btn ol block" to="/profil-umkm">Kunjungi Profil Toko UMKM</Link>
            </div>
            <div className="card" style={{ marginTop: 16, padding: 16, background: '#eef2ff', fontSize: 12 }} >Titik lokasi terverifikasi oleh pengurus BUMDes Desa Kebonagung guna memastikan legalitas dan keaslian produk UMKM.</div>
          </div>
        </div>
      )}

      {tab === 3 && (
        <div className="mapbox" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <div className="card tabcard">
            <h3 style={{ marginBottom: 16 }}>Ulasan Pembeli</h3>
            {revs.length === 0 && <p className="mu">Belum ada ulasan untuk produk ini.</p>}
            {revs.map((r) => (
              <div key={r.id} style={{ padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><b>{r.name}</b><span className="mu" style={{ fontSize: 12 }}>{r.date}{user?.role === 'seller' && <button className="gtxt" style={{ marginLeft: 10, color: '#dc2626' }} onClick={async () => { try { await deleteReview(r.id) } catch (error) { show(error.message) } }}>hapus</button>}</span></div>
                <div className="mu">Rating {r.rating}/5</div>
                <p className="mu" style={{ marginTop: 4 }}>{r.text}</p>
              </div>
            ))}
          </div>
          <form className="card tabcard" onSubmit={submitReview}>
            <h4 style={{ marginBottom: 14 }}>Tulis ulasan</h4>
            <div className="field"><label>Nama</label><input className="inp" value={rv.name} onChange={(e) => setRv({ ...rv, name: e.target.value })} /></div>
            <div className="field"><label>Rating</label>
              <div className="rating-options">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={rv.rating === n ? 'on' : ''} onClick={() => setRv({ ...rv, rating: n })}>{n}</button>)}</div></div>
            <div className="field"><label>Ulasan</label><textarea className="inp" value={rv.text} onChange={(e) => setRv({ ...rv, text: e.target.value })} /></div>
            <button className="btn dk block">Kirim Ulasan</button>
          </form>
        </div>
      )}

      <section className="sec">
        <div className="sec-h">
          <div><div className="eyebrow">Etalase Kolektif Desa Kebonagung</div><h2>Produk Pilihan Lain dari {STORE.name}</h2></div>
          <Link to="/katalog" className="gtxt" style={{ fontWeight: 600 }}>Lihat Semua Produk Desa</Link>
        </div>
        <div className="grid4">{others.map((x) => <ProductCard key={x.id} p={x} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
      </section>
      <Toast msg={toast} />
    </div>
  )
}
