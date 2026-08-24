import { useParams, useNavigate, Link } from 'react-router-dom'
import { Box, Typography, Button, Chip } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { useResults } from './ResultsContext'
import MapView from './MapView'
import { ruleIdForCategories } from '../lib/categoryMapping'
import { colorForRuleIds } from '../theme/palette'

export default function DetailPage() {
  const { id } = useParams()
  const { pois } = useResults()
  const poi = pois.find((p) => p.id === id)

  if (!poi) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography sx={{ mb: 2 }}>We couldn't find that place in the current results.</Typography>
        <Button component={Link} to="/" startIcon={<ArrowBackIcon />}>
          Back to results
        </Button>
      </Box>
    )
  }

  const ruleId = ruleIdForCategories(poi.categories)
  const color = colorForRuleIds([ruleId])

  return (
    <Box sx={{ p: 2, maxWidth: '100%', overflowX: 'hidden' }}>
      <Button component={Link} to="/" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Back to results
      </Button>

      {poi.thumbnail && (
        <Box
          component="img"
          src={poi.thumbnail}
          alt={poi.name}
          sx={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: 2, mb: 2 }}
        />
      )}

      <Typography variant="h1" component="h1" sx={{ mb: 1 }}>
        {poi.name}
      </Typography>

      {poi.category && (
        <Chip
          label={poi.category.split('.').pop().replace(/_/g, ' ')}
          sx={{ bgcolor: color, color: '#fff', mb: 2, textTransform: 'capitalize' }}
        />
      )}

      {poi.address && (
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          {poi.address}
        </Typography>
      )}

      {poi.description && (
        <Typography variant="body1" sx={{ mb: 3 }}>
          {poi.description}
        </Typography>
      )}

      <Box sx={{ height: 320, mb: 2 }}>
        <MapView pois={[poi]} center={{ lat: poi.lat, lon: poi.lon }} zoom={16} />
      </Box>
    </Box>
  )
}
