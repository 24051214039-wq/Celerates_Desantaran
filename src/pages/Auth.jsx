import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'

export function Login() {
  const { login } = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const registered = sp.get('registered') === '1'
  const [role, setRole] = useState(sp.get('role') === 'seller' ? 'seller' : 'buyer')
  const [f, setF] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (f.password.length < 6) return setErr('Password minimal 6 karakter.')
    const r = await login(f.email, f.password, role)
    if (!r.ok) return setErr(r.msg)
    nav(role === 'seller' ? '/admin' : '/')
  }
  return (
    <div className="wrap page">
      <div className="authwrap">
        <h1>Masuk ke Desantara</h1>
        <p className="mu">Pilih peran Anda dan akses layanan digital UMKM desa</p>
        <div className="roletabs">
          <button className={role === 'buyer' ? 'on' : ''} onClick={() => setRole('buyer')}>Sebagai Pembeli</button>
          <button className={role === 'seller' ? 'on' : ''} onClick={() => setRole('seller')}>Sebagai Penjual</button>
        </div>
        <form className="card authform" onSubmit={submit}>
          {err && <div className="err">{err}</div>}
          {registered && <div className="ok" role="status">Akun berhasil dibuat. Silakan masuk dengan email dan password Anda.</div>}
          <div className="field"><label>Alamat Email *</label><input className="inp" type="email" required placeholder="nama@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div className="field"><label style={{ display: 'flex', justifyContent: 'space-between' }}>Password * <span className="mu" style={{ fontWeight: 400 }}>Min. 6 karakter</span></label>
            <div style={{ position: 'relative' }}>
              <input className="inp" type={show ? 'text' : 'password'} required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              <button type="button" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 10, top: 9, fontSize: 12 }}>{show ? 'Sembunyikan' : 'Lihat'}</button>
            </div></div>
          <label style={{ display: 'flex', gap: 8, fontSize: 13, marginBottom: 16 }}><input type="checkbox" defaultChecked /> Ingat saya</label>
          <button className="btn dk block" style={{ padding: 14 }}>Masuk sebagai {role === 'seller' ? 'Penjual' : 'Pembeli'}</button>
          <p className="mu" style={{ textAlign: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid #f1f5f9', fontSize: 13 }}>
            Belum memiliki akun? <Link className="gtxt" style={{ fontWeight: 700 }} to="/daftar">Daftar Akun Baru</Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export function Register() {
  const { register } = useStore()
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const [role, setRole] = useState(sp.get('role') === 'seller' ? 'seller' : 'buyer')
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', address: '', district: '', city: 'Sidoarjo' })
  const [err, setErr] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    if (f.password.length < 6) return setErr('Password minimal 6 karakter.')
    const r = await register({ ...f, role })
    if (!r.ok) return setErr(r.msg)
    nav(`/masuk?role=${encodeURIComponent(role)}&registered=1`)
  }
  return (
    <div className="wrap page">
      <div className="authwrap" style={{ maxWidth: 620 }}>
        <h1>Pendaftaran Akun Desantara</h1>
        <p className="mu">Gabung bersama ekosistem digitalisasi UMKM desa</p>
        <form className="card authform" onSubmit={submit}>
          {err && <div className="err">{err}</div>}
          <div className="rolecards">
            <button type="button" className={'rolecard' + (role === 'buyer' ? ' on' : '')} onClick={() => setRole('buyer')}><b>Sebagai Pembeli</b><small>Belanja aneka produk olahan pangan dan kriya asli desa.</small></button>
            <button type="button" className={'rolecard' + (role === 'seller' ? ' on' : '')} onClick={() => setRole('seller')}><b>Sebagai Penjual</b><small>Buka toko UMKM digital desa.</small></button>
          </div>
            {role === 'seller' && <p className="mu" style={{ fontSize: 12, marginBottom: 14 }}>Untuk keamanan, akun penjual dibuat administrator setelah backend disiapkan.</p>}
          <div className="field"><label>Nama Lengkap Pengguna *</label><input className="inp" required placeholder="Contoh: Siti Rahayu atau Budi Santoso" value={f.name} onChange={s('name')} /></div>
          <div className="row2">
            <div className="field"><label>Alamat Email *</label><input className="inp" type="email" required placeholder="nama@email.com" value={f.email} onChange={s('email')} /></div>
            <div className="field"><label>Nomor WhatsApp / HP *</label><input className="inp" required placeholder="08123456789" value={f.phone} onChange={s('phone')} /></div>
          </div>
          <div className="field">
            <label htmlFor="register-password">Password *</label>
            <div className="register-password-wrap">
              <input id="register-password" className="inp" type={showPassword ? 'text' : 'password'} required placeholder="Minimal 6 karakter" value={f.password} onChange={s('password')} />
              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {!showPassword && <path d="m4 4 16 16" />}
                </svg>
              </button>
            </div>
          </div>
          <b className="gtxt" style={{ fontSize: 12 }}>Alamat Pengiriman Default (Opsional)</b>
          <div className="field" style={{ marginTop: 8 }}><label>Alamat Lengkap</label><textarea className="inp" placeholder="Jl. Melati No. 12, RT 01 / RW 03" value={f.address} onChange={s('address')} /></div>
          <div className="row2">
            <div className="field"><label>Kecamatan</label><input className="inp" placeholder="Kecamatan" value={f.district} onChange={s('district')} /></div>
            <div className="field"><label>Kota / Kabupaten</label><input className="inp" value={f.city} onChange={s('city')} /></div>
          </div>
          <button className="btn dk block" style={{ padding: 14 }}>Daftar sebagai {role === 'seller' ? 'Penjual' : 'Pembeli'}</button>
          <p className="mu" style={{ textAlign: 'center', marginTop: 16, fontSize: 13 }}>Sudah memiliki akun? <Link className="gtxt" style={{ fontWeight: 700 }} to="/masuk">Masuk di sini</Link></p>
        </form>
      </div>
    </div>
  )
}
