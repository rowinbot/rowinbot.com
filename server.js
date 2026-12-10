import { createRequestHandler } from '@react-router/express';
import compression from 'compression'
import express from 'express'
import morgan from 'morgan'

express.static.mime.define({ 'image/avif': ['avif'] })

const app = express()

app.use(compression())

// http://expressjs.com/en/advanced/best-practice-security.html#at-a-minimum-disable-x-powered-by-header
app.disable('x-powered-by')

// Everything else (like favicon.ico) is cached for an hour. You may want to be
// more aggressive with this caching.
app.use(express.static('build/client', { maxAge: '1h' }))

app.use(morgan('tiny'))

app.use(
  '/build/journal',
  express.static('content/journal', {
    maxAge: '1h',
  })
)
app.use('/og', express.static('content/build/og', { maxAge: '1h' }))

const viteDevServer =
  process.env.NODE_ENV === 'production'
    ? undefined
    : await import('vite').then((vite) =>
        vite.createServer({
          server: { middlewareMode: true },
        })
      )

// handle asset requests
if (viteDevServer) {
  app.use(viteDevServer.middlewares)
} else {
  // Vite fingerprints its assets so we can cache forever.
  app.use(
    '/assets',
    express.static('build/client/assets', { immutable: true, maxAge: '1y' })
  )
}

// handle SSR requests
app.all(
  '*',
  createRequestHandler({
    build: viteDevServer
      ? () => viteDevServer.ssrLoadModule('virtual:react-router/server-build')
      : await import('./build/server/index.js'),
  })
)

const port = process.env.PORT || 3000
const host = process.env.HOST
const server = app.listen(port, host, () =>
  console.log(`Express server listening at http://${host ?? 'localhost'}:${port}`)
)

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`${signal} received, closing server`)
    server.close(() => process.exit(0))
    server.closeIdleConnections()
    setTimeout(() => process.exit(1), 8000).unref()
  })
}
