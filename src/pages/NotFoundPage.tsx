import { Button } from '@mui/material'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="not-found section-shell">
      <span className="eyebrow">A LITTLE OFF THE MAP</span>
      <h1>Not quite<br /><em>where you meant.</em></h1>
      <p>This page wandered off. Let’s get you back to the good things.</p>
      <Button component={Link} to="/" variant="contained">Back to Forma</Button>
    </section>
  )
}
