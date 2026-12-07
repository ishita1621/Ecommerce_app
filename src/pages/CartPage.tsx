import { ArrowBack, ArrowForward, DeleteOutline, Remove, Add } from '@mui/icons-material'
import { Button, IconButton } from '@mui/material'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/Feedback'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../utils/format'

export function CartPage() {
  const { cart, subtotal, setQuantity, removeFromCart } = useApp()
  const shipping = subtotal >= 75 ? 0 : 6.95
  const tax = subtotal * 0.08

  if (cart.length === 0) {
    return (
      <section className="section-shell cart-page">
        <div className="page-intro compact-intro"><span className="eyebrow">YOUR LITTLE CORNER</span><h1>Your bag, <em>for now.</em></h1></div>
        <EmptyState title="Nothing in here just yet." message="When something feels just right, it’ll be right here waiting." />
      </section>
    )
  }

  return (
    <section className="section-shell cart-page">
      <div className="page-intro compact-intro"><span className="eyebrow">YOUR LITTLE CORNER</span><h1>Your bag, <em>for now.</em></h1><p>{cart.length} good {cart.length === 1 ? 'thing' : 'things'} picked out for you.</p></div>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map(({ product, quantity }) => (
            <article className="cart-item" key={product.id}>
              <Link className="cart-item-image" to={`/products/${product.id}`}><img src={product.image} alt={product.title} /></Link>
              <div className="cart-item-info">
                <span className="product-category">{product.category}</span>
                <Link className="cart-item-title" to={`/products/${product.id}`}>{product.title}</Link>
                <span className="cart-item-price">{formatPrice(product.price)}</span>
                <div className="cart-item-controls">
                  <div className="quantity-control compact-quantity">
                    <IconButton aria-label={`Decrease ${product.title} quantity`} onClick={() => setQuantity(product.id, quantity - 1)}><Remove /></IconButton>
                    <span>{quantity}</span>
                    <IconButton aria-label={`Increase ${product.title} quantity`} onClick={() => setQuantity(product.id, quantity + 1)}><Add /></IconButton>
                  </div>
                  <button className="remove-button" onClick={() => removeFromCart(product.id)}><DeleteOutline fontSize="small" /> Remove</button>
                </div>
              </div>
              <strong className="cart-line-total">{formatPrice(product.price * quantity)}</strong>
            </article>
          ))}
          <Link className="back-link cart-continue" to="/products"><ArrowBack fontSize="small" /> Keep looking</Link>
        </div>
        <aside className="order-summary">
          <span className="eyebrow">THE NUMBERS</span>
          <h2>A quick <em>look.</em></h2>
          <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'On us' : formatPrice(shipping)}</span></div>
          <div className="summary-line"><span>Estimated tax</span><span>{formatPrice(tax)}</span></div>
          <div className="summary-divider" />
          <div className="summary-line summary-total"><strong>Total</strong><strong>{formatPrice(subtotal + shipping + tax)}</strong></div>
          {subtotal < 75 && <p className="shipping-nudge">You’re {formatPrice(75 - subtotal)} away from complimentary shipping.</p>}
          <Button component={Link} to="/checkout" variant="contained" fullWidth endIcon={<ArrowForward />}>Make it yours</Button>
          <p className="secure-note">A little note: checkout is secure and your details stay yours.</p>
        </aside>
      </div>
    </section>
  )
}
