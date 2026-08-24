import { useState } from 'react'
import { Box, Skeleton, useMediaQuery } from '@mui/material'
import { useResults } from './ResultsContext'
import ResultsToolbar from './ResultsToolbar'
import ResultCard from './ResultCard'
import SkeletonCard from './SkeletonCard'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'
import MapView from './MapView'

// Mainline (720px) shows list+map side by side; Sidebar (420px) stacks
// them behind a toggle. Driven by the component's own rendered width
// (it's an iframe, so this is equivalent to the outer format), not the
// UIOptions.format string, so it stays correct in any host width.
// Threshold sits well below 720: the sandbox chrome's own padding/scrollbar
// eats into the nominal mainline width, so the iframe's real rendered
// width measures ~696px in practice, not a clean 720.
const WIDE_BREAKPOINT = '(min-width:640px)'

export default function ResultsPage() {
  const { status, visiblePois, location, error, retry } = useResults()
  const isWide = useMediaQuery(WIDE_BREAKPOINT)
  const [view, setView] = useState('list')

  const showList = status === 'success' && (isWide || view === 'list')
  const showMap = status === 'success' && (isWide || view === 'map')

  return (
    <Box sx={{ p: 2, maxWidth: '100%', overflowX: 'hidden' }}>
      <ResultsToolbar showViewToggle={!isWide} view={view} onViewChange={setView} />

      {status === 'loading' && (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: isWide ? '1fr 1fr' : '1fr' }}>
          <Box sx={{ display: 'grid', gap: 2, alignContent: 'start' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </Box>
          {isWide && <Skeleton variant="rounded" height={480} />}
        </Box>
      )}

      {status === 'error' && <ErrorState error={error} onRetry={retry} />}

      {status === 'empty' && <EmptyState />}

      {status === 'success' && (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: isWide ? '1fr 1fr' : '1fr' }}>
          {showList && (
            <Box
              component="ul"
              sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2, alignContent: 'start' }}
            >
              {visiblePois.map((poi, i) => (
                <Box component="li" key={poi.id}>
                  <ResultCard poi={poi} index={i} />
                </Box>
              ))}
            </Box>
          )}
          {showMap && (
            <Box sx={{ height: isWide ? 560 : 420, position: isWide ? 'sticky' : 'static', top: 16 }}>
              <MapView pois={visiblePois} center={location} />
            </Box>
          )}
        </Box>
      )}
    </Box>
  )
}
