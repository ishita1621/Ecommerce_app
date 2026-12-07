import { Alert, Button, CircularProgress } from '@mui/material'
import { Link } from 'react-router-dom'

export function LoadingState({ label = 'Finding good things for you…' }: { label?: string }) {
  return (
    <div className="loading-state" role="status">
      <CircularProgress size={30} />
      <p>{label}</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="feedback-state">
      <Alert severity="error">We couldn’t load this just now. {message}</Alert>
      {onRetry && <Button variant="outlined" onClick={onRetry} sx={{ mt: 2 }}>Try again</Button>}
    </div>
  )
}

export function EmptyState({
  title,
  message,
  action = 'Explore the collection',
  to = '/products',
  onAction,
}: {
  title: string
  message: string
  action?: string
  to?: string
  onAction?: () => void
}) {
  return (
    <div className="empty-state">
      <span className="empty-state-mark" aria-hidden="true">f.</span>
      <h2>{title}</h2>
      <p>{message}</p>
      {onAction ? (
        <Button variant="contained" onClick={onAction}>{action}</Button>
      ) : (
        <Button component={Link} to={to} variant="contained">{action}</Button>
      )}
    </div>
  )
}
