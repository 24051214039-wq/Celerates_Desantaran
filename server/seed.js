import bcrypt from 'bcryptjs'
import { SEED_PRODUCTS, SEED_REVIEWS, STORE } from '../src/data.js'
import { pool } from './db.js'

try {
  const sellerConfig = [
    process.env.SELLER_NAME,
    process.env.SELLER_EMAIL,
    process.env.SELLER_PASSWORD,
  ]
  if (sellerConfig.some(Boolean) &&
      (!process.env.SELLER_EMAIL || !process.env.SELLER_PASSWORD || process.env.SELLER_PASSWORD.length < 12)) {
    throw new Error('Isi SELLER_EMAIL dan SELLER_PASSWORD minimal 12 karakter untuk membuat akun penjual.')
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const product of SEED_PRODUCTS) {
      await client.query(
        `INSERT INTO products
          (id, name, store, category, type, unit, pirt, image, color, price, old_price,
           stock, featured, tag, rating, review_count, sold, description, variants)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         ON CONFLICT (id) DO NOTHING`,
        [
          product.id, product.name, product.store, product.category, product.type, product.unit,
          product.pirt, product.image, product.color, product.price, product.oldPrice || 0,
          product.stock, product.featured || false, product.tag || '', product.rating || 0,
          product.reviews || 0, product.sold || 0, product.desc || '',
          JSON.stringify(product.variants || []),
        ],
      )
    }

    for (const review of SEED_REVIEWS) {
      await client.query(
        `INSERT INTO reviews (id, product_id, name, rating, date, text)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [review.id, review.productId, review.name, review.rating, review.date, review.text],
      )
    }

    if (process.env.SELLER_EMAIL && process.env.SELLER_PASSWORD) {
      const passwordHash = await bcrypt.hash(process.env.SELLER_PASSWORD, 12)
      await client.query(
        `INSERT INTO users (name, email, password_hash, role, phone)
         VALUES ($1, LOWER($2), $3, 'seller', $4)
         ON CONFLICT (email) DO NOTHING`,
        [process.env.SELLER_NAME || STORE.owner, process.env.SELLER_EMAIL, passwordHash, STORE.wa],
      )
    }

    await client.query(
      `SELECT setval(pg_get_serial_sequence('products', 'id'),
        COALESCE((SELECT MAX(id) FROM products), 1), true)`,
    )
    await client.query(
      `SELECT setval(pg_get_serial_sequence('reviews', 'id'),
        COALESCE((SELECT MAX(id) FROM reviews), 1), true)`,
    )
    await client.query('COMMIT')
    console.log('Data awal berhasil dimasukkan.')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
} finally {
  await pool.end()
}
