import { ArrowForward, LogoutOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/Feedback'
import { useApp } from '../context/AppContext'
import { formatDate, formatPrice } from '../utils/format'

export function OrdersPage() {
  const { customer, orders, logout } = useApp()
  const navigate = useNavigate()

  function handleLogout() {
    navigate('/login', { replace: true })
    logout()
  }

  return (
    <section className="section-shell orders-page">
      <div className="orders-heading">
        <div className="page-intro compact-intro"><span className="eyebrow">YOUR FORMA ACCOUNT</span><h1>Good to have<br /><em>you here.</em></h1><p>Welcome in, {customer?.name}.</p></div>
        <Button variant="outlined" startIcon={<LogoutOutlined />} onClick={handleLogout}>Sign out</Button>
      </div>
      <div className="orders-section-heading"><div><span className="eyebrow">THE PAPER TRAIL</span><h2>Your <em>orders.</em></h2></div><span>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
      {orders.length === 0 ? (
        <EmptyState title="Your first good find is still out there." message="Once you place an order, you’ll find all the details right here." />
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-main">
                <span className="order-number">{order.id}</span>
                <span className="order-date">{formatDate(order.createdAt)}</span>
                <span className={`order-status status-${order.status.toLowerCase()}`}>{order.status}</span>
                <strong>{formatPrice(order.total)}</strong>
                <span className="order-item-count">{order.items.reduce((total, item) => total + item.quantity, 0)} things</span>
                <Button component={Link} to={`/orders/${order.id}`} endIcon={<ArrowForward />}>Details</Button>
              </div>
              <div className="order-thumbnails">
                {order.items.slice(0, 4).map(({ product, quantity }) => (
                  <div className="order-thumb" key={product.id}><img src={product.image} alt={product.title} />{quantity > 1 && <span>×{quantity}</span>}</div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
