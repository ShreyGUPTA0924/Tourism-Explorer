// Converts a raw Geoapify Places Feature into the flat shape the UI works
// with. The backend forwards Geoapify's response untouched, so this is the
// one place that needs to know its structure.
export function transformFeature(feature) {
  const props = feature?.properties || {}
  const name = props.name

  // A POI with no name can't be shown or linked to sensibly -- skip it
  // rather than rendering a blank card.
  if (!name) return null

  const categories = Array.isArray(props.categories) ? props.categories : []
  const lat = typeof props.lat === 'number' ? props.lat : feature?.geometry?.coordinates?.[1]
  const lon = typeof props.lon === 'number' ? props.lon : feature?.geometry?.coordinates?.[0]

  if (typeof lat !== 'number' || typeof lon !== 'number') return null

  return {
    id: props.place_id || `${lat},${lon},${name}`,
    name,
    category: categories[0] || null,
    categories,
    lat,
    lon,
    description: props.description || null,
    address: props.formatted || null,
    thumbnail: null,
  }
}

export function transformFeatures(features) {
  return (features || []).map(transformFeature).filter(Boolean)
}
