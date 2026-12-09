import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { clearToken, getToken, request, setToken } from './api.js'
import { SEED_PRODUCTS, SEED_REVIEWS } from './data.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const cartLineKey = (item) => JSON.stringify([String(item.productId), item.variant])

const CART_KEY = 'desantara_cart_v1'

function getOrdersErrorMessage(error) {
  if (error.status === 404) {
    return 'Endpoint riwayat pesanan belum ditemukan. Restart backend, lalu coba muat ulang pesanan.'
  }
  if (error.status >= 500) {
    return 'Server gagal memuat data pesanan. Pastikan migrasi database terbaru sudah dijalankan dengan npm run db:setup, lalu coba lagi.'
  }
  return error.message
}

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
  const [sellerProducts, setSellerProducts] = useState([])
  const [reviews, setReviews] = useState(SEED_REVIEWS)
  const [orders, setOrders] = useState([])
  const [cart, setCart] = useState(loadCart)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ordersError, setOrdersError] = useState('')
  const [sellerProductsError, setSellerProductsError] = useState('')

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
            setUser(session.user)
            if (session.user.role === 'seller' || session.user.role === 'buyer') {
              if (session.user.role === 'seller') {
                try {
                  const sellerProductResult = await request('/products/mine')
                  if (active) {
                    setSellerProducts(sellerProductResult.products)
                    setSellerProductsError('')
                  }
                } catch (sellerProductLoadError) {
                  if (active) setSellerProductsError(sellerProductLoadError.message)
                }
              }
              try {
                const result = await request(session.user.role === 'seller' ? '/orders' : '/orders/mine')
                if (active) {
                  setOrders(result.orders)
                  setOrdersError('')
                }
              } catch (ordersLoadError) {
                if (active) setOrdersError(getOrdersErrorMessage(ordersLoadError))
              }
            }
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
    sellerProducts,
    reviews,
    orders,
    cart,
    user,
    loading,
    error,
    ordersError,
    sellerProductsError,
    cartCount: cart.reduce((total, item) => total + item.qty, 0),

    async login(email, password, role) {
      try {
        const result = await request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password, role }),
        })
        setToken(result.token)
        setUser(result.user)
        setOrders([])
        setOrdersError('')
        setSellerProducts([])
        setSellerProductsError('')
        if (result.user.role === 'seller') {
          try {
            const sellerProductResult = await request('/products/mine')
            setSellerProducts(sellerProductResult.products)
          } catch (sellerProductLoadError) {
            setSellerProductsError(sellerProductLoadError.message)
          }
        }
        if (result.user.role === 'buyer') {
          try {
            const orderResult = await request('/orders/mine')
            setOrders(orderResult.orders)
          } catch (ordersLoadError) {
            setOrdersError(getOrdersErrorMessage(ordersLoadError))
          }
        } else if (result.user.role === 'seller') {
          try {
            const orderResult = await request('/orders')
            setOrders(orderResult.orders)
          } catch (ordersLoadError) {
            setOrdersError(getOrdersErrorMessage(ordersLoadError))
          }
        }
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
        setOrders([])
        setSellerProducts([])
        setOrdersError('')
        setSellerProductsError('')
        if (result.user.role === 'seller') {
          try {
            const sellerProductResult = await request('/products/mine')
            setSellerProducts(sellerProductResult.products)
          } catch (workspaceError) {
            setSellerProductsError(workspaceError.message)
          }
          try {
            const orderResult = await request('/orders')
            setOrders(orderResult.orders)
          } catch (workspaceError) {
            setOrdersError(getOrdersErrorMessage(workspaceError))
          }
        }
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

    async updateStoreSettings(profile) {
      const result = await request('/stores/me', {
        method: 'PATCH',
        body: JSON.stringify(profile),
      })
      setUser(result.user)
      setProducts((current) => current.map((product) => (
        String(product.sellerId) === String(result.user.id)
          ? { ...product, store: result.user.storeName }
          : product
      )))
      setSellerProducts((current) => current.map((product) => ({ ...product, store: result.user.storeName })))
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
      setSellerProducts([])
      setOrdersError('')
      setSellerProductsError('')
    },

    async refreshOrders() {
      try {
        const result = await request(user?.role === 'seller' ? '/orders' : '/orders/mine')
        setOrders(result.orders)
        setOrdersError('')
        return true
      } catch (refreshError) {
        setOrdersError(getOrdersErrorMessage(refreshError))
        return false
      }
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

    async confirmOrderReceived(id) {
      const result = await request(`/orders/${encodeURIComponent(id)}/confirm-received`, { method: 'POST' })
      setOrders((current) => current.map((order) => order.id === id ? result.order : order))
      return result.order
    },

    async reorderOrder(order) {
      const lines = order.lines.map((line) => {
        const product = products.find((entry) => String(entry.id) === String(line.productId))
        const variant = product?.variants.find((entry) => entry.label === line.variant)
        if (!product || !variant) throw new Error(`${line.name} sudah tidak tersedia untuk dibeli lagi.`)
        if (product.stock < line.qty) throw new Error(`Stok ${line.name} tidak mencukupi untuk jumlah pesanan sebelumnya.`)
        return { product, variant, qty: line.qty }
      })
      setCart((current) => {
        let next = current
        lines.forEach(({ product, variant, qty }) => {
          const index = next.findIndex((item) => item.productId === product.id && item.variant === variant.label)
          next = index >= 0
            ? next.map((item, i) => i === index ? { ...item, qty: item.qty + qty, image: product.image || item.image || '' } : item)
            : [...next, { productId: product.id, name: product.name, variant: variant.label, price: variant.price, qty, image: product.image || '' }]
        })
        return next
      })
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
      setSellerProducts((current) => [...current, result.product])
    },

    async updateProduct(id, patch) {
      const result = await request(`/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      setProducts((current) => current.map((product) => product.id === id ? result.product : product))
      setSellerProducts((current) => current.map((product) => product.id === id ? result.product : product))
    },

    async deleteProduct(id) {
      await request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setProducts((current) => current.filter((product) => product.id !== id))
      setSellerProducts((current) => current.filter((product) => product.id !== id))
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
  }), [products, sellerProducts, reviews, orders, cart, user, loading, error, ordersError, sellerProductsError])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
