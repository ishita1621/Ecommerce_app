import { ArrowDownward, ArrowForward, ArrowOutward } from '@mui/icons-material'
import { Button } from '@mui/material'
import { Link } from 'react-router-dom'
import { ErrorState, LoadingState } from '../components/Feedback'
import { ProductGrid } from '../components/ProductGrid'
import { useProducts } from '../hooks/useProducts'
import { titleCase } from '../utils/format'

const categoryCopy: Record<string, string> = {
  'mens-shirts': 'The everyday edit',
  'womens-dresses': 'Made to move in',
  'womens-jewellery': 'Little things, kept close',
  'home-decoration': 'Useful, beautifully so',
}

export function HomePage() {
  const { products, loading, error, retry } = useProducts()
  const categories = ['womens-dresses', 'mens-shirts', 'womens-jewellery', 'home-decoration']
    .filter((category) => products.some((product) => product.category === category))
  const featured = [...products].sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 4)

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> THE THOUGHTFUL EVERYDAY</span>
          <h1>Find your<br />everyday <em>favorite.</em></h1>
          <p>A considered collection of things to wear, keep, and live with. Good design, no special occasion needed.</p>
          <div className="hero-actions">
            <Button component={Link} to="/products" variant="contained" endIcon={<ArrowForward />}>Shop the collection</Button>
            <a className="text-link" href="#featured">See what we love <ArrowDownward fontSize="small" /></a>
          </div>
          <div className="hero-note"><span className="hero-note-line" /> Thoughtfully picked. Made for real life.</div>
        </div>
        <div className="hero-art">
          <div className="hero-art-image">
            <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85" alt="Thoughtfully styled clothes in warm afternoon light" />
          </div>
          <div className="hero-stamp" aria-label="Everyday, considered">
            <span>EVERYDAY</span><strong>f.</strong><span>CONSIDERED</span>
          </div>
          <div className="hero-image-caption"><span>01 / 04</span><span>A softer kind of shopping</span></div>
          <div className="hero-side-note">GOOD THINGS, NO OCCASION NEEDED&nbsp; · &nbsp;GOOD THINGS, NO OCCASION NEEDED&nbsp; · &nbsp;</div>
        </div>
      </section>

      <section className="category-section section-shell">
        <div className="section-heading">
          <div><span className="eyebrow">A PLACE FOR EVERYTHING</span><h2>Meet your new <em>usual.</em></h2></div>
          <Link className="text-link" to="/products">Explore all <ArrowOutward fontSize="small" /></Link>
        </div>
        {loading ? (
          <LoadingState label="Setting out the collection…" />
        ) : error ? (
          <ErrorState message={error} onRetry={retry} />
        ) : (
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link
                className={`category-tile category-tile-${index + 1}`}
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
              >
                <span className="category-index">0{index + 1}</span>
                <span className="category-tile-copy">
                  <span>{titleCase(category)}</span>
                  <strong>{categoryCopy[category] ?? 'A little something lovely'}</strong>
                </span>
                <ArrowOutward className="category-arrow" />
                <span className="category-tile-image">
                  <img src={products.find((product) => product.category === category)?.image} alt="" loading="lazy" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="featured-section section-shell" id="featured">
        <div className="section-heading">
          <div><span className="eyebrow">THE ONES WE KEEP COMING BACK TO</span><h2>Good things, <em>lately.</em></h2></div>
          <Link className="text-link" to="/products">Shop everything <ArrowOutward fontSize="small" /></Link>
        </div>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={retry} /> : <ProductGrid products={featured} />}
      </section>

      <section className="manifesto">
        <div className="manifesto-mark">f.</div>
        <div>
          <span className="eyebrow">OUR KIND OF GOOD</span>
          <h2>Less, but a little<br /><em>more meaningful.</em></h2>
          <p>We think the best things don't need an occasion. Just a bit of thought, a lot of care, and a place in your everyday.</p>
          <Button component={Link} to="/products" variant="outlined" endIcon={<ArrowForward />}>Find your favorite</Button>
        </div>
        <div className="manifesto-quote">“THE LITTLE THINGS<br />ARE THE BIG THINGS.”<span>— A NOTE TO SELF</span></div>
      </section>
    </>
  )
}
