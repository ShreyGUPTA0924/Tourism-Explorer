import { useState } from 'react'
import { Box, Typography, ToggleButtonGroup, ToggleButton, Chip, Stack, Button, Snackbar, Alert } from '@mui/material'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import MapIcon from '@mui/icons-material/Map'
import ViewListIcon from '@mui/icons-material/ViewList'
import { useResults } from './ResultsContext'
import CategoryChip from './CategoryChip'
import ThemeToggle from './ThemeToggle'
import { buildItineraryText } from '../lib/itinerary'

function formatCategoryChipLabel(categoryString) {
  return categoryString.split('.').pop().replace(/_/g, ' ')
}

export default function ResultsToolbar({ showViewToggle, view, onViewChange }) {
  const {
    visiblePois,
    status,
    location,
    radiusUsed,
    expanded,
    sortBy,
    setSortBy,
    filterCategory,
    setFilterCategory,
    availableCategoryFilters,
  } = useResults()
  const [toastOpen, setToastOpen] = useState(false)

  const handleCopy = async () => {
    const text = buildItineraryText(visiblePois)
    try {
      await navigator.clipboard.writeText(text)
      setToastOpen(true)
    } catch {
      // Clipboard permission denied/unavailable -- nothing meaningful to
      // recover to, so just skip the confirmation toast.
    }
  }

  const radiusKm = radiusUsed ? radiusUsed / 1000 : null
  const locationLabel = location?.label

  return (
    <Box component="header" sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
        <Typography component="p" sx={{ fontWeight: 600 }}>
          {status === 'success' &&
            `${visiblePois.length} attraction${visiblePois.length === 1 ? '' : 's'} found near ${locationLabel}` +
              (expanded && radiusKm ? ` within ${radiusKm}km` : '')}
          {status === 'loading' && 'Searching…'}
        </Typography>
        <ThemeToggle />
      </Box>

      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5, rowGap: 1 }}>
        <CategoryChip />

        {showViewToggle && status === 'success' && (
          <ToggleButtonGroup
            size="small"
            exclusive
            value={view}
            onChange={(e, v) => v && onViewChange(v)}
            aria-label="Switch between list and map view"
          >
            <ToggleButton value="list" aria-label="List view">
              <ViewListIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="map" aria-label="Map view">
              <MapIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </Stack>

      {status === 'success' && (
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ rowGap: 1 }}>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={sortBy}
            onChange={(e, v) => v && setSortBy(v)}
            aria-label="Sort results"
          >
            <ToggleButton value="relevance">Relevance</ToggleButton>
            <ToggleButton value="distance">Distance</ToggleButton>
          </ToggleButtonGroup>

          <Chip
            label="All"
            size="small"
            color={!filterCategory ? 'primary' : 'default'}
            onClick={() => setFilterCategory(null)}
          />
          {availableCategoryFilters.map((cat) => (
            <Chip
              key={cat}
              label={formatCategoryChipLabel(cat)}
              size="small"
              color={filterCategory === cat ? 'primary' : 'default'}
              onClick={() => setFilterCategory(cat)}
              sx={{ textTransform: 'capitalize' }}
            />
          ))}

          <Button
            size="small"
            startIcon={<ContentCopyIcon fontSize="small" />}
            onClick={handleCopy}
            sx={{ ml: 'auto' }}
          >
            Copy itinerary
          </Button>
        </Stack>
      )}

      <Snackbar
        open={toastOpen}
        autoHideDuration={2500}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToastOpen(false)}>
          Itinerary copied to clipboard
        </Alert>
      </Snackbar>
    </Box>
  )
}
