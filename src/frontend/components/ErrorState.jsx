import { Box, Typography, Button } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'

function ErrorIllustration() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="46" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
      <path
        d="M30 58a12 12 0 0 1 2-23.8A16 16 0 0 1 62 30a11 11 0 0 1 4 21"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <line x1="24" y1="24" x2="72" y2="66" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

// Distinct, honest messaging per real failure mode -- never a generic
// "something broke" that papers over what actually happened.
function messageFor(error) {
  switch (error?.code) {
    case 'upstream_timeout':
      return 'Geoapify took too long to respond. It may be busy -- try again in a moment.'
    case 'missing_api_key':
      return 'The backend has no Geoapify API key configured, so it cannot fetch results.'
    case 'upstream_unreachable':
      return 'Could not reach Geoapify from the backend.'
    case 'network_error':
      return 'Could not reach the Tourism Explorer backend. Is it running?'
    case 'no_location':
      return "This query didn't resolve to a location we can search around."
    default:
      return error?.message || 'Something went wrong while fetching results.'
  }
}

export default function ErrorState({ error, onRetry }) {
  return (
    <Box
      role="alert"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        color: 'text.secondary',
        py: 8,
        px: 2,
      }}
    >
      <ErrorIllustration />
      <Typography variant="h2" component="p" sx={{ mt: 2, color: 'text.primary' }}>
        Something went wrong
      </Typography>
      <Typography variant="body2" sx={{ mt: 1, maxWidth: 380 }}>
        {messageFor(error)}
      </Typography>
      {onRetry && (
        <Button startIcon={<RefreshIcon />} onClick={onRetry} sx={{ mt: 2 }} variant="outlined">
          Try again
        </Button>
      )}
    </Box>
  )
}
