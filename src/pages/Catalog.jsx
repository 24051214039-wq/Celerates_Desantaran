import React, { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES } from '../data.js'
import { ProductCard, Toast, useToast } from '../components/ui.jsx'

export default function Catalog() {
  const { products } = useStore()
  const [sp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') || '')
  const [cat, setCat] = useState(sp.get('cat') || '')
  const [type, setType] = useState('Semua')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState('Terlaris')
  const [applied, setApplied] = useState({ min: '', max: '' })
  const [toast, show] = useToast()

  React.useEffect(() => { setQ(sp.get('q') || ''); setCat(sp.get('cat') || '') }, [sp])

  const list = useMemo(() => {
    let r = products.filter((p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (!cat || p.category === cat) &&
      (type === 'Semua' || p.type === type) &&
      (!applied.min || p.price >= +applied.min) &&
      (!applied.max || p.price <= +applied.max))
    if (sort === 'Terlaris') r = [...r].sort((a, b) => b.sold - a.sold)
    if (sort === 'Termurah') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'Termahal') r = [...r].sort((a, b) => b.price - a.price)
    if (sort === 'Rating') r = [...r].sort((a, b) => b.rating - a.rating)
    return r
  }, [products, q, cat, type, applied, sort])

  const count = (c) => products.filter((p) => !c || p.category === c).length
  const reset = () => { setQ(''); setCat(''); setType('Semua'); setMin(''); setMax(''); setApplied({ min: '', max: '' }) }

  return (
    <div className="wrap page">
      <div className="catalog">
        <aside className="card filter">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, paddingBottom: 12, borderBottom: '1px solid #f1f5f9' }}>
            Filter <button className="gtxt" style={{ fontWeight: 500, fontSize: 13 }} onClick={reset}>Atur ulang</button>
          </div>
          <h4>Kata kunci</h4>
          <input className="inp" placeholder="Cari produk..." value={q} onChange={(e) => setQ(e.target.value)} />
          <h4>Kategori</h4>
          {['', ...CATEGORIES].map((c) => (
            <label className="radio" key={c}>
              <input type="radio" checked={cat === c} onChange={() => setCat(c)} /> {c || 'Semua kategori'}
              <span className="c">{count(c)}</span>
            </label>
          ))}
          <h4>Jenis produk</h4>
          <div>
            {['Semua', 'Organik', 'Handmade'].map((t) => (
              <button key={t} className={'chip' + (type === t ? ' on' : '')} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
          <h4>Rentang harga (Rp)</h4>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input className="inp" type="number" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} />-
            <input className="inp" type="number" placeholder="Maks" value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
          <button className="btn dk block" style={{ marginTop: 16 }} onClick={() => setApplied({ min, max })}>Terapkan Filter</button>
        </aside>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span className="mu">Menampilkan <b>{list.length}</b> produk</span>
            <span className="mu">Urutkan{' '}
              <select className="inp" style={{ width: 'auto', display: 'inline-block', marginLeft: 8, background: '#fff' }} value={sort} onChange={(e) => setSort(e.target.value)}>
                {['Terlaris', 'Termurah', 'Termahal', 'Rating'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </span>
          </div>
          {list.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center' }} >Produk tidak ditemukan. Coba ubah filter pencarian.</div>
          ) : (
            <div className="grid3p">{list.map((p) => <ProductCard key={p.id} p={p} onAdd={(_, m) => show(m || 'Ditambahkan ke keranjang')} />)}</div>
          )}
        </div>
      </div>
      <Toast msg={toast} />
    </div>
  )
}
