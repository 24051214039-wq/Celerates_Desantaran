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
  const priceBounds = useMemo(() => {
    const prices = products.map((p) => Number(p.price) || 0)
    const highest = prices.length ? Math.max(...prices) : 0
    return { min: 0, max: Math.max(100000, Math.ceil(highest / 1000) * 1000) }
  }, [products])
  const [min, setMin] = useState(priceBounds.min)
  const [max, setMax] = useState(priceBounds.max)
  const [sort, setSort] = useState('Terlaris')
  const [applied, setApplied] = useState({ min: '', max: '' })
  const [toast, show] = useToast()

  React.useEffect(() => { setQ(sp.get('q') || ''); setCat(sp.get('cat') || '') }, [sp])

  React.useEffect(() => {
    setMin((value) => Math.min(Number(value) || priceBounds.min, priceBounds.max))
    setMax((value) => {
      const next = Number(value) || priceBounds.max
      return Math.max(priceBounds.min, Math.min(next, priceBounds.max))
    })
  }, [priceBounds.min, priceBounds.max])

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
  const reset = () => { setQ(''); setCat(''); setType('Semua'); setMin(priceBounds.min); setMax(priceBounds.max); setApplied({ min: '', max: '' }) }

  const setMinimum = (value) => {
    const next = Math.min(Number(value), max)
    setMin(next)
  }

  const setMaximum = (value) => {
    const next = Math.max(Number(value), min)
    setMax(next)
  }

  const formatPrice = (value) => 'Rp ' + Number(value).toLocaleString('id-ID')
  const selectedMinPercent = ((min - priceBounds.min) / (priceBounds.max - priceBounds.min)) * 100
  const selectedMaxPercent = ((max - priceBounds.min) / (priceBounds.max - priceBounds.min)) * 100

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
          <div className="price-range">
            <div
              className="price-range-track"
              style={{
                '--range-start': `${selectedMinPercent}%`,
                '--range-end': `${selectedMaxPercent}%`,
              }}
            >
              <input
                className="price-range-input"
                type="range"
                aria-label="Harga minimum"
                min={priceBounds.min}
                max={priceBounds.max}
                step={1000}
                value={min}
                onChange={(e) => setMinimum(e.target.value)}
              />
              <input
                className="price-range-input"
                type="range"
                aria-label="Harga maksimum"
                min={priceBounds.min}
                max={priceBounds.max}
                step={1000}
                value={max}
                onChange={(e) => setMaximum(e.target.value)}
              />
            </div>
            <div className="price-range-values">
              <span>{formatPrice(min)}</span>
              <span>{formatPrice(max)}</span>
            </div>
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
