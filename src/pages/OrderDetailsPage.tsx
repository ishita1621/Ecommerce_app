import { ArrowBack, CheckCircleOutline, LocalShippingOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { Link, useParams } from 'react-router-dom'
import { EmptyState } from '../components/Feedback'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../utils/format'
import { DateTime } from 'luxon'
import { formatDateInUserTimezone } from '../utils/dateUtils'

export function OrderDetailsPage({ success = false }: { success?: boolean }) {
  const { orderId } = useParams()
  const { orders } = useApp()
  const order = orders.find((item) => item.id === orderId)
 const deliveryDate = order
  ? DateTime.fromISO(order.createdAt).plus({ days: 3 })
  : null

const estimatedDelivery = deliveryDate?.isValid
  ? formatDateInUserTimezone(deliveryDate.toISO()!)
  : null
  if (!order) {
    return (
      <section className="section-shell order-detail-page">
        <EmptyState title="We couldn’t find that order." message="It may have been placed in another browser or on another device." action="Back to your orders" to="/orders" />
      </section>
    )
  }

  return (
    <section className="section-shell order-detail-page">
      {success ? (
        <div className="success-banner">
          <div className="success-icon"><CheckCircleOutline /></div>
          <span className="eyebrow">THAT’S THE GOOD STUFF</span>
          <h1>It’s official.<br /><em>It’s on its way.</em></h1>
          <p>Order <strong>{order.id}</strong> is now in good hands. We’ve saved every detail right here for you.</p>
          <Button component={Link} to="/orders" variant="contained">See all your orders</Button>
        </div>
      ) : (
        <Link className="back-link" to="/orders"><ArrowBack fontSize="small" /> Back to your orders</Link>
      )}
      <div className="order-detail-card">
        <div className="order-detail-heading">
          <div><span className="eyebrow">YOUR ORDER</span><h2>{order.id}</h2><p>Placed {formatDateInUserTimezone(order.createdAt)}</p></div>
          <span className={`order-status status-${order.status.toLowerCase()}`}><LocalShippingOutlined fontSize="small" /> {order.status}</span>
        </div>
        <div className="order-detail-items">
          {order.items.map(({ product, quantity }) => (
            <div className="order-detail-item" key={product.id}>
              <div className="order-detail-image"><img src={product.image} alt={product.title} /></div>
              <div><strong>{product.title}</strong><span>Qty {quantity} · {formatPrice(product.price)} each</span></div>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </div>
          ))}
        </div>
        <div className="order-detail-bottom">
          <div className="delivery-address"><span className="eyebrow">HEADING TO</span><p>{order.customer.name}<br />{order.address.street}<br />{order.address.city}, {order.address.region} {order.address.postalCode}<br />{order.address.country}</p></div>
          <div className="order-total-block">
            <span className="eyebrow">ALL IN</span>
            <strong>{formatPrice(order.total)}</strong>
            <span>Shipping &amp; estimated tax included</span>

            {estimatedDelivery && (
              <span>
                Estimated delivery: {estimatedDelivery}
              </span>
            )}
          </div>
        </div>
      </div>
      <p className="order-demo-note">Demo order · Order details live in this browser only. No payment has been collected.</p>
    </section>
  )
}
