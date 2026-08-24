import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { resolveLocation } from '../lib/parseLocation'
import { mapQueryToCategories, categoriesForRuleId, ALL_CATEGORY_RULES } from '../lib/categoryMapping'
import { fetchTourism, fetchEnrichment, ApiError } from '../lib/apiClient'
import { transformFeatures } from '../lib/transform'
import { sortWalkableRoute } from '../lib/distance'

const ResultsContext = createContext(null)

export function ResultsProvider({ searchData, children }) {
  const location = useMemo(() => resolveLocation(searchData), [searchData])
  const query = searchData?.query || ''

  const [categoryOverrideId, setCategoryOverrideId] = useState(null)
  const categoryInfo = useMemo(
    () => (categoryOverrideId ? categoriesForRuleId(categoryOverrideId) : mapQueryToCategories(query)),
    [categoryOverrideId, query]
  )

  const [status, setStatus] = useState('idle') // idle | loading | success | empty | error
  const [error, setError] = useState(null)
  const [pois, setPois] = useState([])
  const [radiusUsed, setRadiusUsed] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [sortBy, setSortBy] = useState('relevance') // relevance | distance
  const [filterCategory, setFilterCategory] = useState(null)
  const [retryToken, setRetryToken] = useState(0)
  const [generation, setGeneration] = useState(0)

  // Main fetch: resolve location -> map categories -> call the backend,
  // auto-expanding radius on empty results (handled inside fetchTourism).
  useEffect(() => {
    if (!location) {
      setStatus('error')
      setError(new ApiError('Could not determine a location for this search.', { code: 'no_location' }))
      return
    }

    const controller = new AbortController()
    setStatus('loading')
    setError(null)
    setFilterCategory(null)

    fetchTourism({
      lat: location.lat,
      lon: location.lon,
      categories: categoryInfo.categories,
      signal: controller.signal,
    })
      .then(({ features, radiusUsed: usedRadius, expanded: wasExpanded }) => {
        const transformed = transformFeatures(features)
        const routed = sortWalkableRoute(transformed, location)
        setPois(routed)
        setRadiusUsed(usedRadius)
        setExpanded(wasExpanded)
        setStatus(routed.length > 0 ? 'success' : 'empty')
        setGeneration((g) => g + 1)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setStatus('error')
        setError(err)
      })

    return () => controller.abort()
    // location is an object recomputed from searchData; compare by value via lat/lon.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.lat, location?.lon, categoryInfo.categories, retryToken])

  // Background enrichment (Part C.6): fires once per completed search,
  // never blocks the initial render, merges results in as they resolve.
  useEffect(() => {
    if (status !== 'success') return
    const controller = new AbortController()

    pois.forEach((poi) => {
      fetchEnrichment(poi.name, controller.signal).then(({ thumbnail, extract }) => {
        setPois((prev) =>
          prev.map((p) =>
            p.id === poi.id
              ? { ...p, thumbnail: thumbnail || p.thumbnail, description: p.description || extract || null }
              : p
          )
        )
      })
    })

    return () => controller.abort()
    // Deliberately keyed on generation (not `pois`, which this effect itself
    // mutates) so it runs exactly once per completed search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, generation])

  const availableCategoryFilters = useMemo(
    () => categoryInfo.categories.split(','),
    [categoryInfo.categories]
  )

  const visiblePois = useMemo(() => {
    let list = filterCategory ? pois.filter((p) => p.categories.includes(filterCategory)) : pois
    if (sortBy === 'distance') {
      list = [...list].sort((a, b) => a.distanceFromCenterKm - b.distanceFromCenterKm)
    }
    return list
  }, [pois, filterCategory, sortBy])

  const value = {
    query,
    location,
    status,
    error,
    pois,
    visiblePois,
    radiusUsed,
    expanded,
    categoryInfo,
    categoryOverrideId,
    setCategoryOverrideId,
    allCategoryRules: ALL_CATEGORY_RULES,
    sortBy,
    setSortBy,
    filterCategory,
    setFilterCategory,
    availableCategoryFilters,
    retry: () => setRetryToken((t) => t + 1),
  }

  return <ResultsContext.Provider value={value}>{children}</ResultsContext.Provider>
}

export function useResults() {
  const ctx = useContext(ResultsContext)
  if (!ctx) throw new Error('useResults must be used within ResultsProvider')
  return ctx
}
