import { Card, CardContent, Skeleton } from '@mui/material'

// Shimmer placeholder matching ResultCard's shape (MUI's Skeleton already
// includes the shimmer animation), shown while a search is in flight.
export default function SkeletonCard() {
  return (
    <Card aria-hidden="true">
      <Skeleton variant="rectangular" height={140} />
      <CardContent>
        <Skeleton variant="text" width="70%" height={28} />
        <Skeleton variant="rounded" width={90} height={22} sx={{ my: 1 }} />
        <Skeleton variant="text" width="90%" />
        <Skeleton variant="text" width="60%" />
      </CardContent>
    </Card>
  )
}
