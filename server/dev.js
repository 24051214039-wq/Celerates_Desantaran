import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const children = new Set()
let shuttingDown = false

function shutdown(code) {
  if (shuttingDown) return
  shuttingDown = true
  process.exitCode = code
  for (const child of children) child.kill()
}

function runNode(script) {
  return new Promise((resolveExit) => {
    const child = spawn(process.execPath, [script], { cwd: root, stdio: 'inherit' })
    children.add(child)
    child.once('error', (error) => {
      console.error(`Gagal menjalankan ${script}:`, error)
      children.delete(child)
      resolveExit(1)
    })
    child.once('close', (code) => {
      children.delete(child)
      resolveExit(code ?? 1)
    })
  })
}

const apiStartup = runNode('server/index.js').then((code) => {
  if (code !== 0 && !shuttingDown) {
    console.error('API tidak berjalan. Periksa file .env, DATABASE_URL, dan JWT_SECRET.')
  }
})

const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
})
children.add(vite)
vite.once('error', (error) => {
  console.error('Gagal menjalankan Vite:', error)
  children.delete(vite)
  shutdown(1)
})
vite.once('close', (code) => {
  children.delete(vite)
  shutdown(code ?? 1)
})

process.once('SIGINT', () => shutdown(130))
process.once('SIGTERM', () => shutdown(143))
await Promise.all([apiStartup])
