import { ArrowOutward } from '@mui/icons-material'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark" to="/">forma<span>.</span></Link>
          <p>Thoughtful things for the everyday.<br />Made to be lived in, loved, and kept.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link to="/products">Shop all</Link>
          <Link to="/products?category=womens-jewellery">Jewelry</Link>
          <Link to="/products?category=home-decoration">Objects &amp; home</Link>
        </div>
        <div className="footer-column">
          <h2>Here to help</h2>
          <Link to="/orders">Your orders</Link>
          <Link to="/login">Your account</Link>
          <a href="mailto:hello@forma.example">Contact us <ArrowOutward fontSize="inherit" /></a>
        </div>
        <div className="footer-note">
          <span className="eyebrow">A slower kind of shopping</span>
          <p>Good design should feel good, too. We choose pieces that make the ordinary a little more lovely.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Forma Studio. Made for everyday.</span>
        <span>Thoughtfully selected, always.</span>
      </div>
    </footer>
  )
}
