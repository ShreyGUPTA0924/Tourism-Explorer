// Plain-text itinerary export for the "Copy itinerary" button (Part E.7).
export function buildItineraryText(pois) {
  return pois
    .map((poi, index) => {
      const category = poi.category ? poi.category.split('.').pop().replace(/_/g, ' ') : 'place'
      const address = poi.address ? ` -- ${poi.address}` : ''
      return `${index + 1}. ${poi.name} (${category})${address}`
    })
    .join('\n')
}
