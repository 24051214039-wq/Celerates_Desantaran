import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { STORE, CATEGORIES, TYPES, UNITS, rupiah } from '../data.js'
import { ProductImage, Toast, useToast } from '../components/ui.jsx'

const NEXT = { Diterima: ['Dikemas', 'Tandai dikemas'], Dikemas: ['Dikirim', 'Tandai dikirim'], Dikirim: ['Selesai', 'Tandai selesai'] }
const statusPill = { Diterima: 's', Dikemas: 'b', Dikirim: 'y', Selesai: 'g' }

const EMPTY = { name: '', category: CATEGORIES[0], type: 'Handmade', unit: 'pack', price: '', oldPrice: '', stock: '', desc: '', pirt: '', featured: false, tag: '', image: '', color: '#e2e8f0' }

function ProductForm({ initial, onSave, onClose }) {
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
      store: STORE.name,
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
              <button type="button" className="btn dg sm" onClick={() => setVars(vars.filter((_, j) => j !== i))}>Hapus</button>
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
  const { user, logout, products, orders, ordersError, refreshOrders, addProduct, updateProduct, deleteProduct, updateOrder, deleteOrder } = useStore()
  const nav = useNavigate()
  const [tab, setTab] = useState('katalog')
  const [modal, setModal] = useState(null) // null | 'new' | product
  const [toast, show] = useToast()

  const low = products.filter((p) => p.stock <= 5).length
  const feat = products.filter((p) => p.featured).length

  const save = async (data) => {
    try {
      if (modal === 'new') { await addProduct(data); show('Produk ditambahkan') }
      else { await updateProduct(modal.id, data); show('Produk diperbarui') }
      setModal(null)
    } catch (error) {
      show(error.message)
    }
  }
  const del = async (p) => {
    if (!confirm(`Hapus produk "${p.name}"?`)) return
    try { await deleteProduct(p.id); show('Produk dihapus') } catch (error) { show(error.message) }
  }
  const advance = async (o) => {
    const [next] = NEXT[o.status]
    let courierName = o.courierName
    if (next === 'Dikirim' && o.courier === 'kurir_desa') {
      const n = prompt('Masukkan nama kurir desa:', courierName || '')
      if (n === null) return
      courierName = n
    }
    try {
      await updateOrder(o.id, { status: next, courierName })
      show(`Pesanan #${o.id} diperbarui: ${next}`)
    } catch (error) {
      show(error.message)
    }
  }
  const removeOrder = async (id) => {
    if (!confirm(`Hapus pesanan #${id}?`)) return
    try { await deleteOrder(id); show('Pesanan dihapus') } catch (error) { show(error.message) }
  }

  return (
    <div className="wrap page" style={{ paddingTop: 24 }}>
      <div className="card sellerhead">
        <div className="ph">C&amp;S</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><h3 style={{ fontSize: 20 }}>{user.name}</h3><span className="pill y">Penjual Terverifikasi</span></div>
          <div style={{ marginTop: 2 }}><b className="gtxt">{STORE.name}</b> <span className="mu">• {STORE.village}</span></div>
          <div className="mu" style={{ fontSize: 12 }}>{STORE.tagline}</div>
        </div>
        <Link to="/profil-umkm" className="btn ol sm">Lihat Toko Publik</Link>
        <button className="btn dg sm" onClick={() => { logout(); nav('/masuk') }}>Ganti Akun</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 32 }}>
        <div><h1 style={{ fontSize: 36 }}>Dasbor Toko Penjual</h1><p className="mu">Kelola produk olahan pangan, kerajinan tangan, dan pantau pesanan pelanggan.</p></div>
        <button className="btn dk" onClick={() => setModal('new')}>Tambah Produk</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill" style={{ background: 'var(--gd)', color: '#fff', padding: '6px 14px' }}>{STORE.name} (Sidoarjo)</span>
          <span className="pill s" style={{ padding: '6px 14px' }}>Desa Kebonagung, Sidoarjo, Jawa Timur</span>
          <Link to="/profil-umkm" className="pill y" style={{ padding: '6px 14px' }}>Peta Digital Toko</Link>
        </div>
        <div className="seg">
          <button className={tab === 'katalog' ? 'on' : ''} onClick={() => setTab('katalog')}>Katalog Produk</button>
          <button className={tab === 'pesanan' ? 'on' : ''} onClick={() => setTab('pesanan')}>Pesanan Masuk</button>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi"><div><b>{products.length}</b><span className="mu">Total Produk Aktif</span></div></div>
        <div className="card kpi"><div><b>{low}</b><span className="mu">Stok Menipis (≤5)</span></div></div>
        <div className="card kpi"><div><b>{feat}</b><span className="mu">Produk Unggulan</span></div></div>
        <div className="card kpi"><div><b>{ordersError ? '—' : orders.length}</b><span className="mu">{ordersError ? 'Data Pesanan Gagal Dimuat' : 'Pesanan Masuk'}</span></div></div>
      </div>

      {tab === 'katalog' && (
        <div className="card" style={{ overflow: 'auto' }}>
          <table>
            <thead><tr><th>Produk</th><th>Toko / UMKM</th><th>Kategori</th><th>Harga</th><th>Stok</th><th style={{ textAlign: 'right' }}>Aksi</th></tr></thead>
            <tbody>
              {products.length === 0 && <tr><td colSpan={6} className="mu" style={{ textAlign: 'center', padding: 40 }}>Belum ada produk. Klik “Tambah Produk”.</td></tr>}
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="pcell">
                      <ProductImage p={p} className="thumb" />
                      <div>
                        <b style={{ fontSize: 13 }}>{p.name}</b>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                          {p.featured && <span className="pill y" style={{ fontSize: 10, padding: '1px 8px' }}>Unggulan</span>}
                          {p.tag && <span className="pill b" style={{ fontSize: 10, padding: '1px 8px' }}>{p.tag}</span>}
                          <span className="pill s" style={{ fontSize: 10, padding: '1px 8px' }}>{p.type}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="mu">{p.store}</td>
                  <td className="mu">{p.category}</td>
                  <td><b>{rupiah(p.price)}</b></td>
                  <td><b style={p.stock <= 5 ? { color: '#dc2626' } : null}>{p.stock}</b> <span className="mu">{p.unit}</span></td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button title="Edit" className="btn ol sm" style={{ marginRight: 6 }} onClick={() => setModal(p)}>Edit</button>
                    <button title="Hapus" className="btn dg sm" onClick={() => del(p)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'pesanan' && (
        <>
        {ordersError && (
          <div className="err" role="alert" style={{ marginBottom: 12 }}>
            <div>{ordersError}</div>
            <button className="btn ol sm" style={{ marginTop: 10 }} onClick={refreshOrders}>Coba Muat Ulang Pesanan</button>
          </div>
        )}
        <div className="card" style={{ overflow: 'auto' }}>
          <table>
            <thead><tr><th>Resi</th><th>Penerima & Kontak</th><th>Total</th><th>Status</th><th style={{ textAlign: 'right' }}>Aksi</th></tr></thead>
            <tbody>
              {orders.length === 0 && !ordersError && <tr><td colSpan={5} className="mu" style={{ textAlign: 'center', padding: 40 }}>Belum ada pesanan masuk.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><div className="rcode">#{o.id}</div><div className="mu" style={{ fontSize: 12 }}>{o.date}</div></td>
                  <td><b>{o.name}</b><div className="mu" style={{ fontSize: 12 }}>{o.items} barang • {o.payment} • {o.courier}{o.courierName ? ` (${o.courierName})` : ''}</div></td>
                  <td><b>{rupiah(o.total)}</b></td>
                  <td><span className={'pill ' + statusPill[o.status]}>{o.status}</span></td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {NEXT[o.status] ? <button className="btn dk sm" onClick={() => advance(o)}>{NEXT[o.status][1]}</button> : <span className="mu" style={{ fontSize: 12 }}>Pesanan Selesai</span>}
                    <button title="Hapus pesanan" className="btn dg sm" style={{ marginLeft: 8 }} onClick={() => removeOrder(o.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {modal && <ProductForm initial={modal === 'new' ? null : modal} onSave={save} onClose={() => setModal(null)} />}
      <Toast msg={toast} />
    </div>
  )
}
