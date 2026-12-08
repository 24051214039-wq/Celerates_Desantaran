import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cartLineKey, useStore } from '../store.jsx'
import { rupiah } from '../data.js'
import { CartProductImage } from '../components/ui.jsx'

export default function Cart() {
  const { cart, products, setCartQty, removeCart } = useStore()
  const navigate = useNavigate()
  const [selectedKeys, setSelectedKeys] = useState(() => new Set(cart.map(cartLineKey)))
  const previousKeys = useRef(new Set(cart.map(cartLineKey)))
  const selectedItems = cart.filter((item) => selectedKeys.has(cartLineKey(item)))
  const selectedSubtotal = selectedItems.reduce((total, item) => total + item.price * item.qty, 0)
  const selectedQuantity = selectedItems.reduce((total, item) => total + item.qty, 0)
  const allSelected = cart.length > 0 && selectedItems.length === cart.length

  useEffect(() => {
    const currentKeys = new Set(cart.map(cartLineKey))
    const addedKeys = [...currentKeys].filter((key) => !previousKeys.current.has(key))
    setSelectedKeys((previous) => {
      const next = new Set([...previous].filter((key) => currentKeys.has(key)))
      addedKeys.forEach((key) => next.add(key))
      return next
    })
    previousKeys.current = currentKeys
  }, [cart])

  const checkout = () => {
    const params = new URLSearchParams()
    selectedItems.forEach((item) => params.append('item', cartLineKey(item)))
    navigate(`/checkout?${params.toString()}`)
  }

  return (
    <main className="wrap page">
      <div className="crumb"><Link to="/">Beranda</Link>›<b>Keranjang</b></div>
      <h1 style={{ fontSize: 32 }}>Keranjang Belanja</h1>
      <p className="mu" style={{ marginBottom: 24 }}>Periksa produk dan jumlahnya sebelum melanjutkan ke checkout.</p>

      {cart.length === 0 ? (
        <div className="card cart-empty">
          <h2>Keranjang masih kosong</h2>
          <p className="mu">Yuk, temukan produk UMKM yang kamu suka.</p>
          <Link className="btn pri" to="/katalog">Belanja di katalog</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="card cart-list">
            <label className="cart-select-all">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => setSelectedKeys(allSelected ? new Set() : new Set(cart.map(cartLineKey)))}
              />
              <b>Pilih semua</b>
              <span className="mu">{cart.reduce((total, item) => total + item.qty, 0)} produk di keranjang</span>
            </label>
            <div className="cart-items">
              {cart.map((item, index) => (
                <article className="cart-item" key={`${item.productId}-${item.variant}`}>
                  <input
                    type="checkbox"
                    aria-label={`Pilih ${item.name} untuk checkout`}
                    checked={selectedKeys.has(cartLineKey(item))}
                    onChange={() => setSelectedKeys((previous) => {
                      const next = new Set(previous)
                      const key = cartLineKey(item)
                      if (next.has(key)) next.delete(key)
                      else next.add(key)
                      return next
                    })}
                  />
                  <CartProductImage item={item} products={products} />
                  <div className="cart-item-info">
                    <b>{item.name}</b>
                    <span className="mu">{products.find((product) => String(product.id) === String(item.productId))?.store || 'UMKM Lokal'}</span>
                    <span className="mu">Varian {item.variant}</span>
                    <b className="cart-item-price">{rupiah(item.price)}</b>
                  </div>
                  <span className="qty">
                    <button type="button" aria-label={`Kurangi jumlah ${item.name}`} onClick={() => setCartQty(index, item.qty - 1)}>-</button>
                    <span>{item.qty}</span>
                    <button type="button" aria-label={`Tambah jumlah ${item.name}`} onClick={() => setCartQty(index, item.qty + 1)}>+</button>
                  </span>
                  <button type="button" className="btn dg sm" onClick={() => removeCart(index)}>Hapus</button>
                </article>
              ))}
            </div>
          </section>
          <aside className="card cart-summary">
            <h2>Ringkasan Belanja</h2>
            <div className="cart-summary-row"><span className="mu">Produk dipilih</span><b>{selectedQuantity}</b></div>
            <div className="cart-summary-row"><span className="mu">Total harga produk dipilih</span><b>{rupiah(selectedSubtotal)}</b></div>
            <button type="button" className="btn pri block" disabled={!selectedItems.length} onClick={checkout}>
              Checkout ({selectedQuantity})
            </button>
          </aside>
        </div>
      )}
    </main>
  )
}
