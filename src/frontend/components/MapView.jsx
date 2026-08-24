import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { ruleIdForCategories } from '../lib/categoryMapping'
import { colorForRuleIds } from '../theme/palette'

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str ?? ''
  return div.innerHTML
}

function makePinIcon(color) {
  return L.divIcon({
    className: 'te-pin',
    html: `<div style="background:${color};width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.45);"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -28],
  })
}

// Renders POIs as a clustered marker layer. Uses leaflet.markercluster
// imperatively (via useMap) rather than a React wrapper package, since no
// React-19-compatible cluster wrapper was available at the time this was
// built -- see the final report for details.
function ClusterLayer({ pois }) {
  const map = useMap()
  const navigate = useNavigate()

  useEffect(() => {
    const clusterGroup = L.markerClusterGroup({ maxClusterRadius: 50 })

    pois.forEach((poi) => {
      const ruleId = ruleIdForCategories(poi.categories)
      const color = colorForRuleIds([ruleId])
      const marker = L.marker([poi.lat, poi.lon], {
        icon: makePinIcon(color),
        alt: poi.name,
        keyboard: true,
      })

      marker.bindPopup(
        `<div style="min-width:170px">
          <strong>${escapeHtml(poi.name)}</strong><br/>
          <span style="font-size:12px;color:#666">${escapeHtml(poi.category || '')}</span><br/>
          <button type="button" class="te-popup-details-btn" style="margin-top:6px;cursor:pointer">View details</button>
        </div>`
      )

      marker.on('popupopen', (e) => {
        const el = e.popup.getElement()
        const btn = el?.querySelector('.te-popup-details-btn')
        if (btn) btn.onclick = () => navigate(`/details/${poi.id}`)
      })

      clusterGroup.addLayer(marker)
    })

    map.addLayer(clusterGroup)
    return () => map.removeLayer(clusterGroup)
  }, [pois, map, navigate])

  return null
}

export default function MapView({ pois, center, zoom = 13, height = '100%' }) {
  const boundsCenter = useMemo(() => [center.lat, center.lon], [center.lat, center.lon])

  return (
    <MapContainer
      center={boundsCenter}
      zoom={zoom}
      style={{ height, width: '100%', borderRadius: 12 }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClusterLayer pois={pois} />
    </MapContainer>
  )
}
