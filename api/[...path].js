import app from '../server/index.js'

export default function handler(req, res) {
  const requestUrl = req.url || '/'
  if (!/^\/api(?:\/|$)/.test(requestUrl)) {
    req.url = `/api${requestUrl.startsWith('/') ? requestUrl : `/${requestUrl}`}`
  }
  return app(req, res)
}
