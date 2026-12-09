import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar, Footer } from './components/ui.jsx'
import { useStore } from './store.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Profile, { SellerProfile } from './pages/Profile.jsx'
import Orders from './pages/Orders.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import { Login, Register } from './pages/Auth.jsx'
import Admin from './pages/Admin.jsx'
import About from './pages/About.jsx'
import AccountProfile, { AccountOverview } from './pages/AccountProfile.jsx'
import Tracking from './pages/Tracking.jsx'

function SellerOnly({ children }) {
  const { user, loading } = useStore()
  if (loading) return <div className="wrap page mu">Memuat sesi penjual…</div>
  if (!user || user.role !== 'seller') return <Navigate to="/masuk?role=seller" replace />
  return children
}

function SignedInOnly({ children }) {
  const { user, loading } = useStore()
  if (loading) return <div className="wrap page mu">Memuat profil…</div>
  if (!user) return <Navigate to="/masuk" replace />
  return children
}

export default function App() {
  const { pathname, search } = useLocation()
  const { error, loading } = useStore()
  const isBuyerServicePage = pathname === '/pesanan-saya' || pathname === '/lacak-pesanan'
  const isAdmin = pathname === '/admin'
  const isSellerPreview = pathname.startsWith('/profil-umkm/') &&
    new URLSearchParams(search).get('preview') === 'admin'
  React.useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className={isBuyerServicePage ? 'buyer-service' : undefined}>
      {!isAdmin && !isSellerPreview && <Navbar />}
      {error && <div className="wrap err" role="alert">Backend belum dapat dimuat: {error}</div>}
      {loading && <div className="wrap mu" role="status">Menghubungkan ke server…</div>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/katalog" element={<Catalog />} />
        <Route path="/produk/:id" element={<ProductDetail />} />
        <Route path="/profil-umkm" element={<Profile />} />
        <Route path="/profil-umkm/:sellerId" element={<SellerProfile />} />
        <Route path="/keranjang" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pesanan-saya" element={<Orders />} />
        <Route path="/lacak-pesanan" element={<Tracking />} />
        <Route path="/tentang" element={<About />} />
        <Route path="/masuk" element={<Login />} />
        <Route path="/daftar" element={<Register />} />
        <Route path="/akun" element={<SignedInOnly><AccountOverview /></SignedInOnly>} />
        <Route path="/akun/edit" element={<SignedInOnly><AccountProfile /></SignedInOnly>} />
        <Route path="/admin" element={<SellerOnly><Admin /></SellerOnly>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdmin && !isSellerPreview && <Footer />}
    </div>
  )
}
