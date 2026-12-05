import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import { randomBytes } from 'node:crypto'
import { pool } from './db.js'

const app = express()
const port = Number(process.env.PORT || 3000)
const jwtSecret = process.env.JWT_SECRET
const shippingFees = { kurir_desa: 5000, jne: 15000, pos: 12000 }
const allowedStatuses = ['Diterima', 'Dikemas', 'Dikirim', 'Selesai']

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET wajib diatur dengan minimal 32 karakter.')
}

app.use((req, res, next) => {
  const origin = process.env.CLIENT_ORIGIN
  if (origin && req.headers.origin === origin) res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.use(express.json({ limit: '3mb' }))

const publicUser = (row) => ({
  id: Number(row.id),
  name: row.name,
  email: row.email,
  role: row.role,
  phone: row.phone,
  address: row.address,
  district: row.district,
  city: row.city,
})

function validProductInput(product) {
  return typeof product.name === 'string' && Boolean(product.name.trim()) &&
    Number.isInteger(Number(product.price)) && Number(product.price) > 0 &&
    Number.isInteger(Number(product.oldPrice || 0)) && Number(product.oldPrice || 0) >= 0 &&
    Number.isInteger(Number(product.stock)) && Number(product.stock) >= 0 &&
    Array.isArray(product.variants) && product.variants.length > 0 &&
    product.variants.every((variant) => variant && typeof variant.label === 'string' &&
      Boolean(variant.label.trim()) && Number.isInteger(Number(variant.price)) &&
      Number(variant.price) > 0)
}

const productSelect = `SELECT id, name, store, category, type, unit, pirt, image, color, price,
  old_price AS "oldPrice", stock, featured, tag, rating::float, review_count AS reviews,
  sold, description AS "desc", variants FROM products`

async function loadOrder(id) {
  const { rows } = await pool.query(
    `SELECT id, created_at, recipient_name AS name, phone, address, items, payment, courier,
       courier_name AS "courierName", shipping_fee AS "shippingFee", total, status
     FROM orders WHERE id = $1`,
    [id],
  )
  if (!rows[0]) return null
  const order = rows[0]
  order.date = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta',
  }).format(order.created_at)
  delete order.created_at
  const items = await pool.query(
    `SELECT product_id AS "productId", product_name AS name, variant, price, quantity AS qty
     FROM order_items WHERE order_id = $1 ORDER BY id`,
    [id],
  )
  const history = await pool.query(
    `SELECT id, status, note, created_at AS "createdAt"
     FROM order_status_history WHERE order_id = $1 ORDER BY created_at, id`,
    [id],
  )
  const trackingHistory = history.rows.map((event) => ({
    ...event,
    title: event.status === 'Diterima' ? 'Pesanan dikonfirmasi' :
      event.status === 'Dikemas' ? 'Pesanan dikemas penjual' :
        event.status === 'Dikirim' ? 'Paket dalam perjalanan' : 'Pesanan selesai',
    date: new Intl.DateTimeFormat('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(event.createdAt),
  }))
  return { ...order, lines: items.rows, trackingHistory }
}

function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Silakan masuk terlebih dahulu.' })
  try {
    req.auth = jwt.verify(token, jwtSecret)
    next()
  } catch {
    return res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir. Silakan masuk kembali.' })
  }
}

function sellerOnly(req, res, next) {
  if (req.auth?.role !== 'seller') return res.status(403).json({ error: 'Akses khusus penjual.' })
  next()
}

function buyerOnly(req, res, next) {
  if (req.auth?.role !== 'buyer') return res.status(403).json({ error: 'Akses khusus pembeli.' })
  next()
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.get('/api/bootstrap', async (_req, res, next) => {
  try {
    const [products, reviews] = await Promise.all([
      pool.query(`${productSelect} ORDER BY id`),
      pool.query(
        `SELECT id, product_id AS "productId", name, rating, date, text
         FROM reviews ORDER BY created_at DESC, id DESC`,
      ),
    ])
    res.json({ products: products.rows, reviews: reviews.rows })
  } catch (error) {
    next(error)
  }
})

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, phone = '', address = '', district = '', city = '' } = req.body || {}
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' ||
        !email.trim() || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Nama, email, dan password minimal 6 karakter wajib diisi.' })
    }
    if (req.body?.role === 'seller') {
      return res.status(403).json({ error: 'Akun penjual harus dibuat oleh administrator melalui proses setup.' })
    }
    const hash = await bcrypt.hash(password, 12)
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, phone, address, district, city)
       VALUES ($1, LOWER($2), $3, $4, $5, $6, $7)
       RETURNING id, name, email, role, phone, address, district, city`,
      [name.trim(), email.trim(), hash, phone, address, district, city],
    )
    const user = publicUser(rows[0])
    res.status(201).json({ user })
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Email sudah terdaftar.' })
    next(error)
  }
})

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password, role } = req.body || {}
    if (typeof email !== 'string' || typeof password !== 'string' || !['buyer', 'seller'].includes(role)) {
      return res.status(400).json({ error: 'Email, password, dan peran wajib diisi.' })
    }
    const { rows } = await pool.query('SELECT * FROM users WHERE email = LOWER($1)', [email.trim()])
    const row = rows[0]
    if (!row || row.role !== role || !(await bcrypt.compare(password, row.password_hash))) {
      return res.status(401).json({ error: 'Email, password, atau peran tidak sesuai.' })
    }
    const user = publicUser(row)
    const token = jwt.sign({ sub: String(user.id), role: user.role }, jwtSecret, { expiresIn: '7d' })
    res.json({ user, token })
  } catch (error) {
    next(error)
  }
})

app.get('/api/auth/me', authenticate, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, role, phone, address, district, city FROM users WHERE id = $1`,
      [req.auth.sub],
    )
    if (!rows[0]) return res.status(401).json({ error: 'Akun tidak ditemukan.' })
    res.json({ user: publicUser(rows[0]) })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/auth/password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {}
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' ||
        newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ error: 'Password baru wajib 8–128 karakter.' })
    }

    const { rows } = await pool.query(
      'SELECT password_hash FROM users WHERE id=$1',
      [req.auth.sub],
    )
    if (!rows[0]) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
    const currentHash = rows[0].password_hash
    if (!(await bcrypt.compare(currentPassword, currentHash))) {
      return res.status(401).json({ error: 'Password saat ini tidak sesuai.' })
    }
    if (await bcrypt.compare(newPassword, currentHash)) {
      return res.status(400).json({ error: 'Password baru harus berbeda dari password saat ini.' })
    }

    const newHash = await bcrypt.hash(newPassword, 12)
    const result = await pool.query(
      'UPDATE users SET password_hash=$1 WHERE id=$2 AND password_hash=$3',
      [newHash, req.auth.sub, currentHash],
    )
    if (!result.rowCount) {
      return res.status(409).json({ error: 'Password berubah bersamaan. Coba lagi.' })
    }
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/auth/me', authenticate, async (req, res, next) => {
  try {
    const profile = req.body || {}
    const fields = ['name', 'email', 'phone', 'address', 'district', 'city']
    if (fields.some((field) => typeof profile[field] !== 'string')) {
      return res.status(400).json({ error: 'Semua field profil harus berupa teks.' })
    }

    const name = profile.name.trim()
    const email = profile.email.trim().toLowerCase()
    const values = {
      name,
      email,
      phone: profile.phone.trim(),
      address: profile.address.trim(),
      district: profile.district.trim(),
      city: profile.city.trim(),
    }
    if (!name || name.length > 120 || !email || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        values.phone.length > 40 || values.address.length > 500 ||
        values.district.length > 120 || values.city.length > 120) {
      return res.status(400).json({ error: 'Periksa nama, email, dan batas panjang field profil.' })
    }

    const { rows } = await pool.query(
      `UPDATE users SET name=$1, email=$2, phone=$3, address=$4, district=$5, city=$6
       WHERE id=$7
       RETURNING id, name, email, role, phone, address, district, city`,
      [values.name, values.email, values.phone, values.address, values.district, values.city, req.auth.sub],
    )
    if (!rows[0]) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
    res.json({ user: publicUser(rows[0]) })
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Email sudah digunakan akun lain.' })
    next(error)
  }
})

app.post('/api/products', authenticate, sellerOnly, async (req, res, next) => {
  try {
    const p = req.body || {}
    if (!validProductInput(p)) {
      return res.status(400).json({ error: 'Nama, harga, stok, dan varian produk harus valid.' })
    }
    const { rows } = await pool.query(
      `INSERT INTO products
       (name, store, category, type, unit, pirt, image, color, price, old_price, stock,
        featured, tag, rating, review_count, sold, description, variants)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,0,0,0,$14,$15)
       RETURNING id, name, store, category, type, unit, pirt, image, color, price,
        old_price AS "oldPrice", stock, featured, tag, rating::float,
        review_count AS reviews, sold, description AS "desc", variants`,
      [
        p.name.trim(), p.store || '', p.category || '', p.type || '', p.unit || '', p.pirt || '',
        p.image || '', p.color || '#e2e8f0', Number(p.price), Number(p.oldPrice) || 0,
        Number(p.stock), Boolean(p.featured), p.tag || '', p.desc || '',
        JSON.stringify(Array.isArray(p.variants) ? p.variants : []),
      ],
    )
    res.status(201).json({ product: rows[0] })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/products/:id', authenticate, sellerOnly, async (req, res, next) => {
  try {
    const p = req.body || {}
    if (!validProductInput(p)) {
      return res.status(400).json({ error: 'Nama, harga, stok, dan varian produk harus valid.' })
    }
    const { rows } = await pool.query(
      `UPDATE products SET name=$1, store=$2, category=$3, type=$4, unit=$5, pirt=$6,
       image=$7, color=$8, price=$9, old_price=$10, stock=$11, featured=$12, tag=$13,
       description=$14, variants=$15
       WHERE id=$16
       RETURNING id, name, store, category, type, unit, pirt, image, color, price,
        old_price AS "oldPrice", stock, featured, tag, rating::float,
        review_count AS reviews, sold, description AS "desc", variants`,
      [
        p.name?.trim(), p.store || '', p.category || '', p.type || '', p.unit || '', p.pirt || '',
        p.image || '', p.color || '#e2e8f0', Number(p.price), Number(p.oldPrice) || 0,
        Number(p.stock), Boolean(p.featured), p.tag || '', p.desc || '',
        JSON.stringify(Array.isArray(p.variants) ? p.variants : []), req.params.id,
      ],
    )
    if (!rows[0]) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
    res.json({ product: rows[0] })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/products/:id', authenticate, sellerOnly, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE id=$1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
    res.sendStatus(204)
  } catch (error) {
    next(error)
  }
})

app.post('/api/orders', async (req, res, next) => {
  const client = await pool.connect()
  try {
    const { form, lines } = req.body || {}
    if (!form?.name?.trim() || !form?.phone?.trim() || !form?.address?.trim() ||
        !form?.village?.trim() || !Array.isArray(lines) || !lines.length ||
        !['kurir_desa', 'jne', 'pos'].includes(form.courier) || !['QRIS', 'COD'].includes(form.payment)) {
      return res.status(400).json({ error: 'Data pengiriman, pembayaran, atau keranjang tidak valid.' })
    }
    await client.query('BEGIN')
    const quantities = new Map()
    for (const line of lines) {
      const productId = Number(line.productId)
      const qty = Number(line.qty)
      if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'Jumlah produk tidak valid.' })
      }
      quantities.set(productId, (quantities.get(productId) || 0) + qty)
    }

    const productRows = new Map()
    for (const [productId, qty] of [...quantities].sort(([a], [b]) => a - b)) {
      const { rows } = await client.query(
        `SELECT id, name, price, stock, sold, variants FROM products WHERE id=$1 FOR UPDATE`,
        [productId],
      )
      const product = rows[0]
      if (!product || product.stock < qty) {
        await client.query('ROLLBACK')
        return res.status(409).json({ error: `Stok produk ${product?.name || ''} tidak mencukupi.` })
      }
      productRows.set(productId, product)
    }

    const orderLines = []
    let subtotal = 0
    for (const line of lines) {
      const product = productRows.get(Number(line.productId))
      const variant = product.variants.find((item) => item.label === line.variant)
      if (!variant) {
        await client.query('ROLLBACK')
        return res.status(409).json({ error: `Varian produk ${product.name} sudah tidak tersedia.` })
      }
      const item = {
        productId: Number(product.id), name: product.name, variant: variant.label,
        price: Number(variant.price), qty: Number(line.qty),
      }
      subtotal += item.price * item.qty
      orderLines.push(item)
    }

    const id = `PSD-${randomBytes(4).toString('hex').toUpperCase()}`
    const shippingFee = shippingFees[form.courier]
    const items = orderLines.reduce((sum, line) => sum + line.qty, 0)
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
    let buyerId = null
    if (token) {
      try {
        const auth = jwt.verify(token, jwtSecret)
        if (auth.role === 'buyer') buyerId = auth.sub
      } catch {
        await client.query('ROLLBACK')
        return res.status(401).json({ error: 'Sesi tidak valid. Silakan masuk kembali.' })
      }
    }

    await client.query(
      `INSERT INTO orders
       (id, buyer_id, recipient_name, phone, address, items, payment, courier, shipping_fee, total)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        id, buyerId,
        form.name.trim(), form.phone.trim(), `${form.address.trim()}, ${form.village.trim()}`,
        items, form.payment, form.courier, shippingFee, subtotal + shippingFee,
      ],
    )
    for (const line of orderLines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, variant, price, quantity)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [id, line.productId, line.name, line.variant, line.price, line.qty],
      )
    }
    await client.query(
      `INSERT INTO order_status_history (order_id, status, note) VALUES ($1, 'Diterima', $2)`,
      [id, 'Pesanan berhasil dibuat dan menunggu diproses.'],
    )
    for (const [productId, qty] of quantities) {
      await client.query('UPDATE products SET stock=stock-$1, sold=sold+$1 WHERE id=$2', [qty, productId])
    }
    await client.query('COMMIT')
    res.status(201).json({ order: await loadOrder(id) })
  } catch (error) {
    await client.query('ROLLBACK')
    next(error)
  } finally {
    client.release()
  }
})

app.get('/api/orders/track/:id', async (req, res, next) => {
  try {
    const order = await loadOrder(req.params.id.replace(/^#/, '').trim().toUpperCase())
    if (!order) return res.status(404).json({ error: 'Resi tidak ditemukan.' })
    res.json({ order })
  } catch (error) {
    next(error)
  }
})

app.get('/api/orders/mine', authenticate, buyerOnly, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id FROM orders WHERE buyer_id=$1 ORDER BY created_at DESC',
      [req.auth.sub],
    )
    res.json({ orders: (await Promise.all(rows.map(({ id }) => loadOrder(id)))).filter(Boolean) })
  } catch (error) {
    next(error)
  }
})

app.get('/api/orders', authenticate, sellerOnly, async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id FROM orders ORDER BY created_at DESC')
    res.json({ orders: (await Promise.all(rows.map(({ id }) => loadOrder(id)))).filter(Boolean) })
  } catch (error) {
    next(error)
  }
})

app.post('/api/orders/:id/confirm-received', authenticate, buyerOnly, async (req, res, next) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      'SELECT status FROM orders WHERE id=$1 AND buyer_id=$2 FOR UPDATE',
      [req.params.id, req.auth.sub],
    )
    const order = rows[0]
    if (!order) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' })
    }
    if (order.status !== 'Dikirim') {
      await client.query('ROLLBACK')
      return res.status(409).json({ error: 'Pesanan hanya dapat dikonfirmasi setelah dikirim.' })
    }
    await client.query('UPDATE orders SET status=$1 WHERE id=$2', ['Selesai', req.params.id])
    await client.query(
      `INSERT INTO order_status_history (order_id, status, note)
       VALUES ($1, 'Selesai', 'Penerimaan paket dikonfirmasi oleh pembeli.')`,
      [req.params.id],
    )
    await client.query('COMMIT')
    res.json({ order: await loadOrder(req.params.id) })
  } catch (error) {
    await client.query('ROLLBACK')
    next(error)
  } finally {
    client.release()
  }
})

app.patch('/api/orders/:id', authenticate, sellerOnly, async (req, res, next) => {
  const client = await pool.connect()
  try {
    const { status, courierName } = req.body || {}
    if (!allowedStatuses.includes(status)) return res.status(400).json({ error: 'Status pesanan tidak valid.' })
    await client.query('BEGIN')
    const { rows: currentRows } = await client.query(
      'SELECT status, courier_name AS "courierName" FROM orders WHERE id=$1 FOR UPDATE',
      [req.params.id],
    )
    if (!currentRows[0]) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Pesanan tidak ditemukan.' })
    }
    const nextCourierName = typeof courierName === 'string' ? courierName.trim() : currentRows[0].courierName
    await client.query(
      'UPDATE orders SET status=$1, courier_name=$2 WHERE id=$3',
      [status, nextCourierName, req.params.id],
    )
    if (currentRows[0].status !== status) {
      const note = status === 'Dikirim' && nextCourierName
        ? `Paket diserahkan kepada kurir ${nextCourierName}.`
        : `Status pesanan diperbarui menjadi ${status}.`
      await client.query(
        'INSERT INTO order_status_history (order_id, status, note) VALUES ($1,$2,$3)',
        [req.params.id, status, note],
      )
    }
    await client.query('COMMIT')
    res.json({ order: await loadOrder(req.params.id) })
  } catch (error) {
    await client.query('ROLLBACK')
    next(error)
  } finally {
    client.release()
  }
})

app.delete('/api/orders/:id', authenticate, sellerOnly, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM orders WHERE id=$1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' })
    res.sendStatus(204)
  } catch (error) {
    next(error)
  }
})

app.post('/api/reviews', async (req, res, next) => {
  try {
    const { productId, name, rating, text } = req.body || {}
    if (!Number.isInteger(Number(productId)) || !name?.trim() ||
        !Number.isInteger(Number(rating)) || rating < 1 || rating > 5 || !text?.trim()) {
      return res.status(400).json({ error: 'Nama, rating 1-5, dan ulasan wajib diisi.' })
    }
    const date = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date())
    const { rows } = await pool.query(
      `INSERT INTO reviews (product_id, name, rating, date, text)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, product_id AS "productId", name, rating, date, text`,
      [Number(productId), name.trim(), Number(rating), date, text.trim()],
    )
    res.status(201).json({ review: rows[0] })
  } catch (error) {
    if (error.code === '23503') return res.status(404).json({ error: 'Produk tidak ditemukan.' })
    next(error)
  }
})

app.delete('/api/reviews/:id', authenticate, sellerOnly, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM reviews WHERE id=$1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ error: 'Ulasan tidak ditemukan.' })
    res.sendStatus(204)
  } catch (error) {
    next(error)
  }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' })
})

export default app

if (!process.env.VERCEL) {
  app.listen(port, () => console.log(`Desantara API berjalan di port ${port}.`))
}
