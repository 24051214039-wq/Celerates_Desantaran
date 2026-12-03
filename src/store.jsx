import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { clearToken, getToken, request, setToken } from './api.js'
import { SEED_PRODUCTS, SEED_REVIEWS } from './data.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const cartLineKey = (item) => JSON.stringify([String(item.productId), item.variant])

const CART_KEY = 'desantara_cart_v1'

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const cart = raw ? JSON.parse(raw) : []
    return Array.isArray(cart) ? cart : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(SEED_PRODUCTS)
  const [reviews, setReviews] = useState(SEED_REVIEWS)
  const [orders, setOrders] = useState([])
  const [cart, setCart] = useState(loadCart)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    let active = true
    async function initialize() {
      try {
        const data = await request('/bootstrap')
        if (!active) return
        setProducts(data.products)
        setReviews(data.reviews)
        if (getToken()) {
          try {
            const session = await request('/auth/me')
            if (!active) return
            if (session.user.role === 'seller') {
              const result = await request('/orders')
              if (active) setOrders(result.orders)
            }
            if (active) setUser(session.user)
          } catch (sessionError) {
            if (sessionError.status === 401) clearToken()
            else throw sessionError
          }
        }
      } catch (loadError) {
        if (active) setError(loadError.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    initialize()
    return () => { active = false }
  }, [])

  const api = useMemo(() => ({
    products,
    reviews,
    orders,
    cart,
    user,
    loading,
    error,
    cartCount: cart.reduce((total, item) => total + item.qty, 0),

    async login(email, password, role) {
      try {
        const result = await request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password, role }),
        })
        setToken(result.token)
        if (result.user.role === 'seller') {
          try {
            const orderResult = await request('/orders')
            setOrders(orderResult.orders)
          } catch (error) {
            clearToken()
            throw error
          }
        } else {
          setOrders([])
        }
        setUser(result.user)
        return { ok: true, user: result.user }
      } catch (loginError) {
        return { ok: false, msg: loginError.message }
      }
    },

    async register(data) {
      try {
        const result = await request('/auth/register', {
          method: 'POST',
          body: JSON.stringify(data),
        })
        setToken(result.token)
        setUser(result.user)
        return { ok: true, user: result.user }
      } catch (registerError) {
        return { ok: false, msg: registerError.message }
      }
    },

    async updateProfile(profile) {
      const result = await request('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(profile),
      })
      setUser(result.user)
      return result.user
    },

    async changePassword(currentPassword, newPassword) {
      return request('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
    },

    logout() {
      clearToken()
      setUser(null)
      setOrders([])
    },

    addToCart(product, variant, qty = 1) {
      setCart((current) => {
        const index = current.findIndex((item) => item.productId === product.id && item.variant === variant.label)
        if (index >= 0) {
          return current.map((item, i) => i === index
            ? { ...item, qty: item.qty + qty, image: product.image || item.image || '' }
            : item)
        }
        return [...current, {
          productId: product.id,
          name: product.name,
          variant: variant.label,
          price: variant.price,
          qty,
          image: product.image || '',
        }]
      })
    },

    setCartQty(index, qty) {
      setCart((current) => current.map((item, i) => i === index ? { ...item, qty: Math.max(1, qty) } : item))
    },

    removeCart(index) {
      setCart((current) => current.filter((_, i) => i !== index))
    },

    async placeOrder(form, selectedItems = cart) {
      const lines = selectedItems.map(({ productId, variant, qty }) => ({ productId, variant, qty }))
      const result = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({ form, lines }),
      })
      const order = result.order
      setOrders((current) => [order, ...current])
      setProducts((current) => current.map((product) => {
        const sold = order.lines.filter((line) => String(line.productId) === String(product.id))
          .reduce((total, line) => total + line.qty, 0)
        return sold ? { ...product, stock: product.stock - sold, sold: product.sold + sold } : product
      }))
      const purchasedKeys = new Set(selectedItems.map(cartLineKey))
      setCart((current) => current.filter((item) => !purchasedKeys.has(cartLineKey(item))))
      return order
    },

    async findOrder(id) {
      try {
        const result = await request(`/orders/track/${encodeURIComponent(id.replace('#', '').trim())}`)
        return result.order
      } catch (trackError) {
        if (trackError.message === 'Resi tidak ditemukan.') return null
        throw trackError
      }
    },

    async updateOrder(id, patch) {
      const result = await request(`/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      setOrders((current) => current.map((order) => order.id === id ? result.order : order))
    },

    async deleteOrder(id) {
      await request(`/orders/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setOrders((current) => current.filter((order) => order.id !== id))
    },

    async addProduct(product) {
      const result = await request('/products', {
        method: 'POST',
        body: JSON.stringify(product),
      })
      setProducts((current) => [...current, result.product])
    },

    async updateProduct(id, patch) {
      const result = await request(`/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      setProducts((current) => current.map((product) => product.id === id ? result.product : product))
    },

    async deleteProduct(id) {
      await request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setProducts((current) => current.filter((product) => product.id !== id))
    },

    async addReview(productId, review) {
      const result = await request('/reviews', {
        method: 'POST',
        body: JSON.stringify({ productId, ...review }),
      })
      setReviews((current) => [result.review, ...current])
    },

    async deleteReview(id) {
      await request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setReviews((current) => current.filter((review) => review.id !== id))
    },
  }), [products, reviews, orders, cart, user, loading, error])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
