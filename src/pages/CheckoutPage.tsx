import { ArrowForward, LockOutlined } from '@mui/icons-material'
import { Alert, Button, TextField } from '@mui/material'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/Feedback'
import { useApp } from '../context/AppContext'
import type { NewOrder, Order } from '../types'
import { formatPrice } from '../utils/format'

export function CheckoutPage() {
  const { cart, subtotal, customer, placeOrder } = useApp()
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const shipping = subtotal >= 75 ? 0 : 6.95
  const tax = subtotal * 0.08

  if (!cart.length) {
    return <section className="section-shell checkout-page"><EmptyState title="Your bag is taking a little break." message="Add something you love before heading to checkout." /></section>
  }
  if (!customer) {
    return <section className="section-shell checkout-page"><EmptyState title="One tiny step first." message="Sign in before checking out so your order has a home." action="Sign in" to="/login" /></section>
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!customer) {
      setError('Sign in before placing an order.')
      return
    }
    const form = new FormData(event.currentTarget)
    const orderDetails: NewOrder = {
      items: cart,
      total: subtotal + shipping + tax,
      customer,
      address: {
        street: String(form.get('street') ?? '').trim(),
        city: String(form.get('city') ?? '').trim(),
        region: String(form.get('region') ?? '').trim(),
        postalCode: String(form.get('postalCode') ?? '').trim(),
        country: String(form.get('country') ?? '').trim(),
      },
    }
    const order: Order = {
      ...orderDetails,
      id: `FM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'Processing',
    }
    if (Object.values(order.address).some((value) => !value)) {
      setError('Please complete every address field so your order knows where to go.')
      return
    }
    placeOrder(order)
    navigate(`/orders/${order.id}/success`, { replace: true })
  }

  return (
    <section className="section-shell checkout-page">
      <div className="page-intro compact-intro"><span className="eyebrow">THE LAST LITTLE STEP</span><h1>Make it <em>yours.</em></h1><p>Just the essentials. Then these good things are on their way.</p></div>
      <div className="checkout-layout">
        <form className="store-form checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section-heading"><span>01</span><div><h2>Where should we send it?</h2><p>Shipping details</p></div></div>
          <TextField label="Full name" value={customer?.name ?? ''} InputProps={{ readOnly: true }} fullWidth />
          <TextField label="Email address" value={customer?.email ?? ''} type="email" InputProps={{ readOnly: true }} fullWidth />
          <TextField name="street" label="Street address" autoComplete="street-address" required fullWidth />
          <div className="form-row">
            <TextField name="city" label="City" autoComplete="address-level2" required fullWidth />
            <TextField name="region" label="State / region" autoComplete="address-level1" required fullWidth />
          </div>
          <div className="form-row">
            <TextField name="postalCode" label="Postal code" autoComplete="postal-code" required fullWidth />
            <TextField name="country" label="Country" autoComplete="country-name" required fullWidth />
          </div>
          <div className="checkout-section-heading payment-heading"><span>02</span><div><h2>Payment, the simple way.</h2><p>Demo checkout — no payment is collected</p></div></div>
          <Alert severity="info">This is a frontend demo. Placing the order saves it to this device; no charge is made.</Alert>
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" fullWidth endIcon={<ArrowForward />}>Place your order · {formatPrice(subtotal + shipping + tax)}</Button>
          <p className="secure-note"><LockOutlined fontSize="small" /> Your details stay on this device. This demo does not process payments.</p>
        </form>
        <aside className="checkout-summary order-summary">
          <span className="eyebrow">GOOD THINGS INSIDE</span>
          <h2>Your <em>order.</em></h2>
          <div className="checkout-lines">
            {cart.map(({ product, quantity }) => (
              <div className="checkout-line" key={product.id}>
                <div className="checkout-product-image"><img src={product.image} alt="" /><span>{quantity}</span></div>
                <span className="checkout-product-name">{product.title}</span>
                <strong>{formatPrice(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-divider" />
          <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-line"><span>Shipping</span><span>{shipping ? formatPrice(shipping) : 'On us'}</span></div>
          <div className="summary-line"><span>Estimated tax</span><span>{formatPrice(tax)}</span></div>
          <div className="summary-divider" />
          <div className="summary-line summary-total"><strong>Total</strong><strong>{formatPrice(subtotal + shipping + tax)}</strong></div>
          <Link className="back-link" to="/cart">Edit your bag</Link>
        </aside>
      </div>
    </section>
  )
}
