import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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

export default function AccountProfile() {
  const { user, updateProfile, changePassword } = useStore()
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

  return (
    <main className="wrap page account-page">
      <div className="crumb"><Link to="/">Beranda</Link>›<b>Edit Profil</b></div>
      <div className="account-heading">
        <div>
          <div className="eyebrow">Pengaturan akun</div>
          <h1>Edit Profil</h1>
          <p className="mu">Perbarui informasi kontak dan alamat akunmu.</p>
        </div>
        <Link to={user.role === 'seller' ? '/admin' : '/'} className="btn ol">Kembali</Link>
      </div>

      <div className="account-layout">
        <div className="account-main">
          <form className="card account-form" onSubmit={submit}>
            <h2>Informasi pribadi</h2>
            <p className="mu account-intro">Perubahan disimpan ke akun dan database Desantara.</p>
            {error && <div className="err" role="alert">{error}</div>}
            {success && <div className="ok" role="status">{success}</div>}

            <div className="field">
              <label htmlFor="profile-name">Nama lengkap *</label>
              <input id="profile-name" className="inp" name="name" autoComplete="name" maxLength={120} required value={form.name} onChange={updateField} />
            </div>
            <div className="field">
              <label htmlFor="profile-email">Alamat email *</label>
              <input id="profile-email" className="inp" type="email" name="email" autoComplete="email" maxLength={254} required value={form.email} onChange={updateField} />
              <small className="mu">Email ini digunakan untuk masuk ke akun.</small>
            </div>
            <div className="field">
              <label htmlFor="profile-phone">Nomor WhatsApp / HP</label>
              <input id="profile-phone" className="inp" type="tel" name="phone" autoComplete="tel" maxLength={40} value={form.phone} onChange={updateField} />
            </div>

            <h3 className="account-section-title">Alamat pengiriman</h3>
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
            <button className="btn dk" type="submit" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
            </button>
          </form>

          <form className="card account-form" onSubmit={submitPassword}>
            <h2>Ubah password</h2>
            <p className="mu account-intro">Masukkan password sekarang dan pilih password baru minimal 8 karakter.</p>
            {passwordError && <div className="err" role="alert">{passwordError}</div>}
            {passwordSuccess && <div className="ok" role="status">{passwordSuccess}</div>}
            <div className="field">
              <label htmlFor="current-password">Password saat ini *</label>
              <input id="current-password" className="inp" type="password" name="currentPassword" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={updatePasswordField} />
            </div>
            <div className="field">
              <label htmlFor="new-password">Password baru *</label>
              <input id="new-password" className="inp" type="password" name="newPassword" autoComplete="new-password" minLength={8} maxLength={128} required value={passwordForm.newPassword} onChange={updatePasswordField} />
            </div>
            <div className="field">
              <label htmlFor="confirm-password">Konfirmasi password baru *</label>
              <input id="confirm-password" className="inp" type="password" name="confirmPassword" autoComplete="new-password" minLength={8} maxLength={128} required value={passwordForm.confirmPassword} onChange={updatePasswordField} />
            </div>
            <button className="btn dk" type="submit" disabled={savingPassword}>
              {savingPassword ? 'Menyimpan…' : 'Ubah Password'}
            </button>
          </form>
        </div>

        <aside className="card account-summary">
          <span className="avatar account-avatar">{user.name?.[0]?.toUpperCase() || '?'}</span>
          <h2>{user.name}</h2>
          <p className="mu">{user.email}</p>
          <span className="pill s">{user.role === 'seller' ? 'Penjual' : 'Pembeli'}</span>
          <div className="account-note">
            <b>Keamanan akun</b>
            <p className="mu">Data profil hanya dapat diubah setelah masuk ke akunmu.</p>
          </div>
        </aside>
      </div>
    </main>
  )
}
