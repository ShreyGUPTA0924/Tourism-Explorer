import express from 'express'
import cors from 'cors'
import { httpServerHandler } from 'cloudflare:node';
import { env } from 'cloudflare:workers';

const app = express();
app.use(express.json())

const devDomain = env.DEV_DOMAIN
const stagingDomain = env.STAGING_DOMAIN
const prodDomain = env.PROD_DOMAIN
const geoapifyApiKey = env.GEOAPIFY_API_KEY

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  devDomain,
  stagingDomain,
  prodDomain
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}))

app.get('/api/message', (req, res) => {
  res.json({ message: 'Hello from Express on Workers!' })
  console.log('')
})

// In-memory response cache, scoped to this worker isolate's lifetime.
// Not durable or shared across isolates/deployments -- it only exists to
// avoid burning Geoapify quota on repeated identical queries in one session.
const CACHE_TTL_MS = 10 * 60 * 1000
const tourismCache = new Map()
const enrichCache = new Map()

function getCached(cache, key) {
  const entry = cache.get(key)
  if (!entry) return undefined
  if (Date.now() - entry.time > CACHE_TTL_MS) {
    cache.delete(key)
    return undefined
  }
  return entry.data
}

function setCached(cache, key, data) {
  cache.set(key, { data, time: Date.now() })
}

function fetchWithTimeout(url, ms, headers) {
  return fetch(url, { signal: AbortSignal.timeout(ms), headers })
}

// Wikimedia's REST API returns 403 for requests with no User-Agent
// (https://w.wiki/4wJS) -- workerd's fetch sends none by default.
const WIKIMEDIA_USER_AGENT = 'TourismExplorer-HyperDart/1.0 (hackathon project; contact via hyperDart)'

// Route: Geoapify Places proxy. Keeps the API key server-side; frontend
// only ever talks to this route, never to Geoapify directly.
app.get('/api/tourism', async (req, res) => {
  const { lat, lon, categories, radius } = req.query

  if (!lat || !lon || !categories) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'Query params "lat", "lon", and "categories" are required.',
    })
  }

  const latNum = Number(lat)
  const lonNum = Number(lon)
  if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
    return res.status(400).json({
      error: 'invalid_request',
      message: '"lat" and "lon" must be valid numbers.',
    })
  }

  const radiusNum = Number(radius) || 5000
  const cacheKey = `${latNum}|${lonNum}|${categories}|${radiusNum}`

  const cached = getCached(tourismCache, cacheKey)
  if (cached) {
    return res.json(cached)
  }

  if (!geoapifyApiKey) {
    return res.status(500).json({
      error: 'missing_api_key',
      message: 'GEOAPIFY_API_KEY is not configured on the backend.',
    })
  }

  // filter=circle takes lon,lat (NOT lat,lon) -- easy to get backwards.
  const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(categories)}&filter=circle:${lonNum},${latNum},${radiusNum}&limit=20&apiKey=${geoapifyApiKey}`

  try {
    const upstream = await fetchWithTimeout(url, 8000)

    if (!upstream.ok) {
      const details = await upstream.text()
      return res.status(upstream.status).json({
        error: 'upstream_error',
        message: `Geoapify returned ${upstream.status}.`,
        details,
      })
    }

    const data = await upstream.json()
    setCached(tourismCache, cacheKey, data)
    return res.json(data)
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      return res.status(504).json({
        error: 'upstream_timeout',
        message: 'Geoapify did not respond in time.',
      })
    }
    return res.status(502).json({
      error: 'upstream_unreachable',
      message: err.message || 'Failed to reach Geoapify.',
    })
  }
})

// Route: best-effort Wikipedia summary for a place name, used to add a
// photo/description when Geoapify doesn't have one. Never throws -- a
// missing Wikipedia page is a normal outcome, not a failure.
app.get('/api/enrich', async (req, res) => {
  const { title } = req.query

  if (!title) {
    return res.status(400).json({
      error: 'invalid_request',
      message: 'Query param "title" is required.',
    })
  }

  const cached = getCached(enrichCache, title)
  if (cached) {
    return res.json(cached)
  }

  const empty = { thumbnail: null, extract: null }
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`

  try {
    const upstream = await fetchWithTimeout(url, 8000, { 'User-Agent': WIKIMEDIA_USER_AGENT })

    if (upstream.status === 404) {
      setCached(enrichCache, title, empty)
      return res.json(empty)
    }

    if (!upstream.ok) {
      // Not a "no page found" case -- a real upstream problem (blocked,
      // rate-limited, etc). Don't cache it as if it were a genuine miss.
      console.error(`Wikimedia enrich failed for "${title}": ${upstream.status} ${await upstream.text()}`)
      return res.json(empty)
    }

    const data = await upstream.json()
    const result = {
      thumbnail: data.thumbnail?.source || null,
      extract: data.extract || null,
    }
    setCached(enrichCache, title, result)
    return res.json(result)
  } catch (err) {
    setCached(enrichCache, title, empty)
    return res.json(empty)
  }
})

app.listen(3000)
export default httpServerHandler({ port: 3000 })
