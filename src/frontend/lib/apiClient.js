const API_BASE_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  constructor(message, { code, status } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code || 'unknown_error'
    this.status = status
  }
}

const RADII = [5000, 10000, 20000]

// Fetches /api/tourism, automatically retrying with a wider radius when a
// narrower one comes back empty. Returns which radius actually produced
// results so the UI can tell the user their search was widened.
export async function fetchTourism({ lat, lon, categories, signal }) {
  let lastError = null

  for (let i = 0; i < RADII.length; i++) {
    const radius = RADII[i]
    const url = `${API_BASE_URL}/api/tourism?lat=${lat}&lon=${lon}&categories=${encodeURIComponent(categories)}&radius=${radius}`

    let res
    try {
      res = await fetch(url, { signal })
    } catch (err) {
      throw new ApiError('Could not reach the Tourism Explorer backend.', { code: 'network_error' })
    }

    const body = await res.json().catch(() => null)

    if (!res.ok) {
      lastError = new ApiError(body?.message || 'Failed to fetch tourism results.', {
        code: body?.error || 'upstream_error',
        status: res.status,
      })
      // Validation/config errors won't be fixed by widening the radius --
      // fail immediately instead of retrying three times for nothing.
      if (res.status === 400 || res.status === 500) throw lastError
      continue
    }

    const features = body?.features || []
    const isLastRadius = i === RADII.length - 1
    if (features.length > 0 || isLastRadius) {
      return { features, radiusUsed: radius, expanded: radius !== RADII[0] }
    }
  }

  if (lastError) throw lastError
  return { features: [], radiusUsed: RADII[RADII.length - 1], expanded: true }
}

// Best-effort Wikipedia enrichment for a single POI. Never throws --
// enrichment failing just means the card keeps whatever it already had.
export async function fetchEnrichment(title, signal) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/enrich?title=${encodeURIComponent(title)}`, { signal })
    if (!res.ok) return { thumbnail: null, extract: null }
    return await res.json()
  } catch {
    return { thumbnail: null, extract: null }
  }
}
