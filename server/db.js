import { existsSync } from 'node:fs'
import { config } from 'dotenv'
import pg from 'pg'

if (existsSync('.env.local')) config({ path: '.env.local' })
if (existsSync('.env')) config({ path: '.env' })

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL wajib diatur.')
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
