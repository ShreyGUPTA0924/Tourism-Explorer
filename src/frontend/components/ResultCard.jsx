import { Card, CardContent, CardMedia, Typography, Chip, Box } from '@mui/material'
import { Link } from 'react-router-dom'
import { ruleIdForCategories } from '../lib/categoryMapping'
import { colorForRuleIds } from '../theme/palette'

function formatDistance(km) {
  if (typeof km !== 'number') return null
  return `${km.toFixed(1)} km away`
}

function formatCategoryLabel(category) {
  if (!category) return null
  return category.split('.').pop().replace(/_/g, ' ')
}

export default function ResultCard({ poi, index }) {
  const ruleId = ruleIdForCategories(poi.categories)
  const color = colorForRuleIds([ruleId])
  const distanceLabel = formatDistance(poi.distanceFromCenterKm)

  return (
    <Card
      component={Link}
      to={`/details/${poi.id}`}
      sx={{
        display: 'block',
        textDecoration: 'none',
        color: 'inherit',
        animation: 'te-fade-in-up 320ms ease both',
        animationDelay: `${Math.min(index, 12) * 45}ms`,
        '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 },
        '&:focus-visible': { outline: (t) => `2px solid ${t.palette.primary.main}`, outlineOffset: 2 },
      }}
    >
      {poi.thumbnail && (
        <CardMedia component="img" image={poi.thumbnail} alt={poi.name} sx={{ height: 140, objectFit: 'cover' }} />
      )}
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Typography variant="h3" component="h3" sx={{ fontSize: '1rem' }}>
            {poi.name}
          </Typography>
          {distanceLabel && <Chip label={distanceLabel} size="small" variant="outlined" sx={{ flexShrink: 0 }} />}
        </Box>

        {poi.category && (
          <Chip
            label={formatCategoryLabel(poi.category)}
            size="small"
            sx={{ mt: 0.5, mb: 1, bgcolor: color, color: '#fff', textTransform: 'capitalize' }}
          />
        )}

        {poi.address && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: poi.description ? 0.5 : 0 }}>
            {poi.address}
          </Typography>
        )}

        {poi.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {poi.description}
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}
