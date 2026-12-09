import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'

function profileFields(user) {
  return {
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
    district: user.district || '',
    city: user.city || '',
  }
}

function AccountSidebar({ user, active = 'profile', activeOrderCount = 0 }) {
  const { logout } = useStore()
  const navigate = useNavigate()
  const initials = user.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'

  return (
    <aside className="account-sidebar">
      <section className="card account-identity">
        <span className="avatar account-avatar">{initials}</span>
        <h2>{user.name}</h2>
        <span className="pill g">{user.role === 'seller' ? 'Penjual Desantara' : 'Pelanggan Desantara'}</span>
        <div className="account-identity-contact">
          <span>{user.email || 'Email belum diisi'}</span>
          <span>{user.phone || 'Nomor HP belum diisi'}</span>
        </div>
      </section>

      <nav className="card account-menu" aria-label="Menu akun">
        <span className="account-menu-title">Menu Pengguna</span>
        <Link className={active === 'profile' ? 'active' : ''} to="/akun">Profil Saya</Link>
        <Link to="/pesanan-saya">
          Riwayat Pesanan
          {activeOrderCount > 0 && <small>{activeOrderCount} aktif</small>}
        </Link>
        <button type="button" className="account-menu-logout" onClick={() => { logout(); navigate('/') }}>Keluar Akun</button>
      </nav>

      <aside className="account-support">
        <div><b>Belanja produk lokal</b><p>Dukung UMKM desa dan temukan produk terbaik di katalog Desantara.</p><Link to="/katalog">Jelajahi katalog</Link></div>
      </aside>
    </aside>
  )
}

export function AccountOverview() {
  const { user, orders } = useStore()
  const activeOrders = orders.filter((order) => order.status !== 'Selesai').length
  const completedOrders = orders.filter((order) => order.status === 'Selesai').length
  const location = [user.district, user.city].filter(Boolean).join(', ')

  return (
    <main className="wrap page account-page account-overview">
      <div className="crumb"><Link to="/">Beranda</Link><span>›</span><Link to="/akun">Akun Saya</Link><span>›</span><b>Profil Saya</b></div>
      <div className="account-layout">
        <AccountSidebar user={user} activeOrderCount={activeOrders} />
        <div className="account-content">
          <header className="card account-page-heading">
            <div className="account-heading-mark" aria-hidden="true" />
            <div>
              <h1>Informasi Pribadi</h1>
              <p>Kelola informasi akun agar nyaman bertransaksi di Desantara.</p>
            </div>
            <Link to="/akun/edit" className="btn dk">
              Edit Profil
            </Link>
          </header>

          <section className="card account-overview-panel">
            <div className="account-panel-title">
              <div><h2>Biodata Pengguna</h2></div>
              <small>Informasi akun Desantara</small>
            </div>
            <div className="account-data-grid">
              <div className="account-data-item"><small>Nama lengkap</small><b>{user.name || 'Belum diisi'}</b></div>
              <div className="account-data-item"><small>Alamat email</small><b>{user.email || 'Belum diisi'}</b></div>
              <div className="account-data-item"><small>Nomor WhatsApp / HP</small><b>{user.phone || 'Belum diisi'}</b></div>
              <div className="account-data-item"><small>Jenis akun</small><b>{user.role === 'seller' ? 'Penjual' : 'Pelanggan'}</b></div>
            </div>
          </section>

          <section className="card account-overview-panel">
            <div className="account-panel-title">
              <div><h2>Alamat Pengiriman Utama</h2></div>
              <Link to="/akun/edit#alamat">Kelola alamat</Link>
            </div>
            <div className="account-address-card">
              <div className="account-address-heading"><b>{user.name}</b><span className="pill g">Utama</span></div>
              <p>{user.address || 'Alamat lengkap belum ditambahkan.'}</p>
              <small>{location || 'Kecamatan dan kota belum dilengkapi.'}</small>
            </div>
          </section>

          <section className="card account-overview-panel account-activity-panel">
            <div className="account-panel-title">
              <div><h2>Aktivitas Belanja</h2></div>
              <Link to="/pesanan-saya">Lihat pesanan</Link>
            </div>
            <div className="account-activity-grid">
              <div><small>Total Pesanan</small><b>{orders.length}</b><span>Pesanan tercatat</span></div>
              <div><small>Pesanan Selesai</small><b>{completedOrders}</b><span>Berhasil diterima</span></div>
              <div><small>Pesanan Berjalan</small><b>{activeOrders}</b><span>Dalam proses</span></div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default function AccountProfile() {
  const { user, orders, updateProfile, changePassword } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => profileFields(user))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    setForm(profileFields(user))
  }, [user])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    setSuccess('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await updateProfile(form)
      setSuccess('Profil berhasil disimpan.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  const updatePasswordField = (event) => {
    const { name, value } = event.target
    setPasswordForm((current) => ({ ...current, [name]: value }))
    setPasswordError('')
    setPasswordSuccess('')
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Konfirmasi password baru belum sama.')
      return
    }

    setSavingPassword(true)
    setPasswordError('')
    setPasswordSuccess('')
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordSuccess('Password berhasil diubah.')
    } catch (saveError) {
      setPasswordError(saveError.message)
    } finally {
      setSavingPassword(false)
    }
  }

  const activeOrders = orders.filter((order) => order.status !== 'Selesai').length
  const cancelPath = user.role === 'seller' ? '/admin' : '/akun'

  return (
    <main className="wrap page account-page account-edit-page">
      <div className="crumb"><Link to="/">Beranda</Link><span>›</span><Link to="/akun">Akun Saya</Link><span>›</span><b>Edit Profil</b></div>
      <div className="account-layout">
        <AccountSidebar user={user} activeOrderCount={activeOrders} />
        <div className="account-content">
          <header className="card account-page-heading">
            <div className="account-heading-mark" aria-hidden="true" />
            <div><h1>Edit Profil Akun</h1><p>Perbarui informasi pribadi, kontak, dan alamat pengiriman Anda.</p></div>
            <span className="account-status">Akun aktif</span>
          </header>

          <form className="card account-form" onSubmit={submit}>
            <div className="account-panel-title">
              <div><h2>Data Pribadi</h2></div>
            </div>
            {error && <div className="err" role="alert">{error}</div>}
            {success && <div className="ok" role="status">{success}</div>}

            <div className="account-edit-fields">
              <div className="field">
                <label htmlFor="profile-name">Nama lengkap <em>*</em></label>
                <input id="profile-name" className="inp" name="name" autoComplete="name" maxLength={120} required value={form.name} onChange={updateField} />
              </div>
              <div className="field">
                <label htmlFor="profile-email">Alamat email <em>*</em></label>
                <input id="profile-email" className="inp" type="email" name="email" autoComplete="email" maxLength={254} required value={form.email} onChange={updateField} />
                <small className="mu">Email ini digunakan untuk masuk ke akun.</small>
              </div>
              <div className="field">
                <label htmlFor="profile-phone">Nomor WhatsApp / HP</label>
                <input id="profile-phone" className="inp" type="tel" name="phone" autoComplete="tel" maxLength={40} value={form.phone} onChange={updateField} />
              </div>
            </div>

            <section id="alamat" className="account-edit-section">
              <div className="account-panel-title">
                <div><h2>Alamat Pengiriman Utama</h2></div>
                <span className="pill g">Alamat utama</span>
              </div>
              <div className="field">
                <label htmlFor="profile-address">Alamat lengkap</label>
                <textarea id="profile-address" className="inp" name="address" autoComplete="street-address" maxLength={500} value={form.address} onChange={updateField} />
              </div>
              <div className="row2">
                <div className="field">
                  <label htmlFor="profile-district">Kecamatan</label>
                  <input id="profile-district" className="inp" name="district" autoComplete="address-level3" maxLength={120} value={form.district} onChange={updateField} />
                </div>
                <div className="field">
                  <label htmlFor="profile-city">Kota / Kabupaten</label>
                  <input id="profile-city" className="inp" name="city" autoComplete="address-level2" maxLength={120} value={form.city} onChange={updateField} />
                </div>
              </div>
            </section>
            <div className="account-form-actions">
              <Link className="btn ol" to={cancelPath}>Batal</Link>
              <button className="btn dk" type="submit" disabled={saving}>
                {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>

          <form id="keamanan" className="card account-form account-password-form" onSubmit={submitPassword}>
            <div className="account-panel-title">
              <div><h2>Keamanan &amp; Kata Sandi</h2></div>
            </div>
            <p className="mu account-intro">Gunakan password yang kuat dan berbeda dari akun lainnya.</p>
            {passwordError && <div className="err" role="alert">{passwordError}</div>}
            {passwordSuccess && <div className="ok" role="status">{passwordSuccess}</div>}
            <div className="account-edit-fields account-password-fields">
              <div className="field">
                <label htmlFor="current-password">Password saat ini <em>*</em></label>
                <input id="current-password" className="inp" type="password" name="currentPassword" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={updatePasswordField} />
              </div>
              <div className="field">
                <label htmlFor="new-password">Password baru <em>*</em></label>
                <input id="new-password" className="inp" type="password" name="newPassword" autoComplete="new-password" minLength={8} maxLength={128} required value={passwordForm.newPassword} onChange={updatePasswordField} />
              </div>
              <div className="field">
                <label htmlFor="confirm-password">Konfirmasi password baru <em>*</em></label>
                <input id="confirm-password" className="inp" type="password" name="confirmPassword" autoComplete="new-password" minLength={8} maxLength={128} required value={passwordForm.confirmPassword} onChange={updatePasswordField} />
              </div>
            </div>
            <button className="btn dk" type="submit" disabled={savingPassword}>
              {savingPassword ? 'Menyimpan…' : 'Ubah Password'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
