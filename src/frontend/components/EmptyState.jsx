import { Box, Typography } from '@mui/material'

function EmptyIllustration() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="46" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
      <path
        d="M48 20c-11 0-20 9-20 20 0 15 20 34 20 34s20-19 20-34c0-11-9-20-20-20z"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
      />
      <circle cx="48" cy="40" r="6" stroke="currentColor" strokeWidth="2.5" fill="none" />
      <line x1="30" y1="72" x2="66" y2="72" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="4 4" />
    </svg>
  )
}

export default function EmptyState() {
  return (
    <Box
      role="status"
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
      <EmptyIllustration />
      <Typography variant="h2" component="p" sx={{ mt: 2, color: 'text.primary' }}>
        No attractions found here
      </Typography>
      <Typography variant="body2" sx={{ mt: 1, maxWidth: 360 }}>
        We searched out to a 20km radius and came up empty. Try a nearby city or a broader category.
      </Typography>
    </Box>
  )
}
