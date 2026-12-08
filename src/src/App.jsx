import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar, Footer } from './components/ui.jsx'
import { useStore } from './store.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Profile from './pages/Profile.jsx'
import Orders from './pages/Orders.jsx'
import { Login, Register } from './pages/Auth.jsx'
import Admin from './pages/Admin.jsx'
import About from './pages/About.jsx'

function SellerOnly({ children }) {
  const { user } = useStore()
  if (!user || user.role !== 'seller') return <Navigate to="/masuk?role=seller" replace />
  return children
}

export default function App() {
  const { pathname } = useLocation()
  const isAdmin = pathname === '/admin'
  React.useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      {!isAdmin && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/katalog" element={<Catalog />} />
        <Route path="/produk/:id" element={<ProductDetail />} />
        <Route path="/profil-umkm" element={<Profile />} />
        <Route path="/lacak-pesanan" element={<Orders />} />
        <Route path="/tentang" element={<About />} />
        <Route path="/masuk" element={<Login />} />
        <Route path="/daftar" element={<Register />} />
        <Route path="/admin" element={<SellerOnly><Admin /></SellerOnly>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdmin && <Footer />}
    </>
  )
}
