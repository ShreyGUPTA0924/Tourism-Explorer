// Resolves the coordinates a query should search around.
//
// hyperDart's NLU engine resolves a named place (e.g. "Paris") into a
// LOCATION entity on searchData.entities, with the geo fix under
// entity.entityInfo.geo -- note the field is "long", not "lon".
// When no place is named in the query (an "attractions near me" style
// request), there's no LOCATION entity to read, so we fall back to the
// browser geolocation fix hyperDart attaches at searchData.userLocation.
export function resolveLocation(searchData) {
  const entities = searchData?.entities || []
  const locationEntity = entities.find((entity) => entity.entityType === 'LOCATION')
  const geo = locationEntity?.entityInfo?.geo

  if (geo && typeof geo.lat === 'number' && typeof geo.long === 'number') {
    return {
      lat: geo.lat,
      lon: geo.long,
      label: geo.city || geo.state || geo.country || locationEntity.word,
      source: 'entity',
    }
  }

  const coords = searchData?.userLocation?.position?.coords
  if (coords && typeof coords.latitude === 'number' && typeof coords.longitude === 'number') {
    return {
      lat: coords.latitude,
      lon: coords.longitude,
      label: 'your current location',
      source: 'userLocation',
    }
  }

  return null
}
