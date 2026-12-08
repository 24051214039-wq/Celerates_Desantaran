import React, { createContext, useContext, useEffect, useState } from 'react'
import { SEED_PRODUCTS, SEED_ORDERS, SEED_REVIEWS, SEED_USERS } from './data.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const KEY = 'desantara_v2'
function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {}
  return { products: SEED_PRODUCTS, orders: SEED_ORDERS, reviews: SEED_REVIEWS, users: SEED_USERS, cart: [], user: null }
}

export function StoreProvider({ children }) {
  const [s, setS] = useState(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) {}
  }, [s])
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }))

  const api = {
    ...s,
    cartCount: s.cart.reduce((a, c) => a + c.qty, 0),
    // ---- auth
    login(email, password, role) {
      const u = s.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password && x.role === role)
      if (!u) return { ok: false, msg: 'Email, password, atau peran tidak sesuai.' }
      set({ user: u })
      return { ok: true, user: u }
    },
    register(data) {
      if (s.users.some((x) => x.email.toLowerCase() === data.email.toLowerCase())) return { ok: false, msg: 'Email sudah terdaftar.' }
      const u = { id: Date.now(), ...data }
      set({ users: [...s.users, u], user: u })
      return { ok: true, user: u }
    },
    logout: () => set({ user: null }),
    // ---- cart
    addToCart(product, variant, qty = 1) {
      set((p) => {
        const idx = p.cart.findIndex((c) => c.productId === product.id && c.variant === variant.label)
        const cart = [...p.cart]
        if (idx >= 0) cart[idx] = { ...cart[idx], qty: cart[idx].qty + qty }
        else cart.push({ productId: product.id, name: product.name, variant: variant.label, price: variant.price, qty })
        return { cart }
      })
    },
    setCartQty: (i, qty) => set((p) => ({ cart: p.cart.map((c, k) => (k === i ? { ...c, qty: Math.max(1, qty) } : c)) })),
    removeCart: (i) => set((p) => ({ cart: p.cart.filter((_, k) => k !== i) })),
    // ---- orders
    placeOrder(form, shippingFee = 0) {
      const id = 'PSD-' + Math.floor(10000 + Math.random() * 89999)
      const total = s.cart.reduce((a, c) => a + c.price * c.qty, 0) + shippingFee
      const d = new Date()
      const date = `${d.getDate()} ${['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][d.getMonth()]} ${d.getFullYear()}`
      const order = { id, date, name: form.name, phone: form.phone, address: form.address + ', ' + form.village, items: s.cart.reduce((a, c) => a + c.qty, 0), lines: s.cart, payment: form.payment, courier: form.courier, total, status: 'Diterima' }
      set((p) => ({
        orders: [order, ...p.orders],
        cart: [],
        products: p.products.map((pr) => {
          const q = p.cart.filter((c) => c.productId === pr.id).reduce((a, c) => a + c.qty, 0)
          return q ? { ...pr, stock: Math.max(0, pr.stock - q), sold: (pr.sold || 0) + q } : pr
        }),
      }))
      return order
    },
    findOrder: (id) => s.orders.find((o) => o.id.toUpperCase() === id.replace('#', '').trim().toUpperCase()),
    updateOrder: (id, patch) => set((p) => ({ orders: p.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
    deleteOrder: (id) => set((p) => ({ orders: p.orders.filter((o) => o.id !== id) })),
    // ---- products CRUD
    addProduct: (pr) => set((p) => ({ products: [...p.products, { id: Date.now(), rating: 0, reviews: 0, sold: 0, ...pr }] })),
    updateProduct: (id, patch) => set((p) => ({ products: p.products.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    deleteProduct: (id) => set((p) => ({ products: p.products.filter((x) => x.id !== id) })),
    // ---- reviews
    addReview(productId, r) {
      const d = new Date()
      const date = `${d.getDate()} ${['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][d.getMonth()]} ${d.getFullYear()}`
      set((p) => ({ reviews: [{ id: Date.now(), productId, date, ...r }, ...p.reviews] }))
    },
    deleteReview: (id) => set((p) => ({ reviews: p.reviews.filter((r) => r.id !== id) })),
    resetData: () => { localStorage.removeItem(KEY); window.location.reload() },
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
