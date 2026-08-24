const EARTH_RADIUS_KM = 6371

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

export function haversineDistanceKm(a, b) {
  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const lat1 = toRadians(a.lat)
  const lat2 = toRadians(b.lat)

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

// Greedy nearest-neighbor ordering starting from the city/search center.
// Not a real TSP solve -- just enough to make the list read like a
// sensible walking route instead of Geoapify's arbitrary result order.
// Each POI is annotated with distanceFromCenterKm (straight-line distance
// from the search center, used for the on-card badge and distance sort),
// which is independent of its position in the walking route.
export function sortWalkableRoute(pois, center) {
  const withDistance = pois.map((poi) => ({
    ...poi,
    distanceFromCenterKm: haversineDistanceKm(center, poi),
  }))

  const remaining = [...withDistance]
  const route = []
  let current = center

  while (remaining.length > 0) {
    let nearestIndex = 0
    let nearestDistance = Infinity

    remaining.forEach((poi, index) => {
      const d = haversineDistanceKm(current, poi)
      if (d < nearestDistance) {
        nearestDistance = d
        nearestIndex = index
      }
    })

    const [next] = remaining.splice(nearestIndex, 1)
    route.push(next)
    current = next
  }

  return route
}
