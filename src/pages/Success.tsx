import { Link, useLocation } from 'react-router-dom'
import type { CheckoutSummary } from '../types'
import { formatCurrency } from '../utils/currency'

const SuccessPage = () => {
  const location = useLocation()
  const state = location.state as CheckoutSummary | undefined

  if (!state) {
    return (
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>No recent order</h2>
        <p className="text-muted">Complete a purchase to see the confirmation screen.</p>
        <Link to="/" className="btn btn-primary" style={{ color: '#fff' }}>
          Back to shop
        </Link>
      </div>
    )
  }

  return (
    <div className="card" style={{ padding: '2.5rem', maxWidth: '640px', marginInline: 'auto' }}>
      <p className="badge">Payment successful</p>
      <h1 style={{ marginTop: 0 }}>Thank you for your purchase!</h1>
      <p className="text-muted">An email receipt has been sent with your order details.</p>

      <dl style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <dt>Items</dt>
          <dd>{state.itemCount}</dd>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(state.subtotal)}</dd>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <dt>Shipping</dt>
          <dd>{formatCurrency(state.shipping - state.shippingDiscount)}</dd>
        </div>
        {state.productDiscount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#10b981' }}>
            <dt>Reward discount</dt>
            <dd>-{formatCurrency(state.productDiscount)}</dd>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontWeight: 700 }}>
          <dt>Total paid</dt>
          <dd>{formatCurrency(state.total)}</dd>
        </div>
      </dl>

      <div className="card" style={{ padding: '1rem', marginTop: '1.5rem', background: '#f0fdf4' }}>
        <p style={{ margin: 0 }}>
          Earned rewards: <strong>{state.rewardsEarned}</strong> pts
        </p>
        {state.couponCode && (
          <p style={{ margin: 0 }}>
            Coupon used: <strong>{state.couponCode}</strong>
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem' }}>
        <Link to="/" className="btn btn-primary" style={{ color: '#fff' }}>
          Continue shopping
        </Link>
        <Link to="/rewards" className="btn btn-outline">
          View rewards
        </Link>
      </div>
    </div>
  )
}

export default SuccessPage

