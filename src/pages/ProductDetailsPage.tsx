import { ArrowBack, ArrowForward, Check, Remove, Add, StarRounded } from '@mui/icons-material'
import { Alert, Button, IconButton } from '@mui/material'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState, LoadingState } from '../components/Feedback'
import { ProductGrid } from '../components/ProductGrid'
import { useApp } from '../context/AppContext'
import { useProduct } from '../hooks/useProduct'
import { useProducts } from '../hooks/useProducts'
import { formatPrice, titleCase } from '../utils/format'

export function ProductDetailsPage() {
  const { id } = useParams()
  const productId = Number(id)
  const validId = Number.isInteger(productId) && productId > 0
  const { product, loading, error, retry } = useProduct(productId)
  const { products } = useProducts()
  const { addToCart } = useApp()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const relatedProducts = products
    .filter((item) => item.category === product?.category && item.id !== product.id)
    .slice(0, 3)

  if (!validId) return <ErrorState message="That product address isn’t valid." />
  if (loading) return <LoadingState label="Getting the details…" />
  if (error || !product) return <ErrorState message={error ?? 'This product does not exist.'} onRetry={retry} />

  return (
    <section className="detail-page section-shell">
      <Link className="back-link" to="/products"><ArrowBack fontSize="small" /> Back to the collection</Link>
      <div className="detail-layout">
        <div className="detail-image-panel">
          <img src={product.image} alt={product.title} />
          <span className="detail-image-note">A GOOD THING, UP CLOSE</span>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{titleCase(product.category)} / NO. {String(product.id).padStart(2, '0')}</span>
          <h1>{product.title}</h1>
          <div className="detail-rating"><StarRounded /> <strong>{product.rating.rate.toFixed(1)}</strong><span>({product.rating.count} lovely reviews)</span></div>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.description}</p>
          <div className="detail-availability"><Check fontSize="small" /> In stock &amp; ready to find a home</div>
          <div className="purchase-controls">
            <div className="quantity-control" aria-label="Quantity">
              <IconButton aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Remove /></IconButton>
              <span aria-live="polite">{quantity}</span>
              <IconButton aria-label="Increase quantity" onClick={() => setQuantity((current) => current + 1)}><Add /></IconButton>
            </div>
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              onClick={() => { addToCart(product, quantity); setAdded(true) }}
            >
              Add to your bag · {formatPrice(product.price * quantity)}
            </Button>
          </div>
          {added && <Alert severity="success" sx={{ mt: 2 }}>Added to your bag. It looks good there.</Alert>}
          <div className="detail-promise"><span>01 — Thoughtful things, always</span><span>02 — Free shipping over $75</span><span>03 — Easy, happy returns</span></div>
        </div>
      </div>
      {relatedProducts.length > 0 && (
        <div className="related-section">
          <div className="section-heading">
            <div><span className="eyebrow">A FEW MORE GOOD THINGS</span><h2>In the same <em>company.</em></h2></div>
            <Link className="text-link" to={`/products?category=${encodeURIComponent(product.category)}`}>See more <ArrowForward fontSize="small" /></Link>
          </div>
          <ProductGrid products={relatedProducts} />
        </div>
      )}
    </section>
  )
}
