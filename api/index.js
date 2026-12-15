import app from '../server/index.js'

export default function handler(req, res) {
  const route = req.query?.__api_path
  const routePath = Array.isArray(route) ? route.join('/') : route
  if (typeof routePath !== 'string' || !routePath) {
    return res.status(400).json({ error: 'Path API wajib diisi.' })
  }

  const requestUrl = new URL(req.url || '/', 'http://localhost')
  requestUrl.searchParams.delete('__api_path')
  const encodedRoute = routePath.split('/').filter(Boolean).map(encodeURIComponent).join('/')
  req.url = `/api/${encodedRoute}${requestUrl.search}`
  return app(req, res)
}
