import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import QuantityInput from '../components/QuantityInput'
import EmptyState from '../components/EmptyState'
import { useStore } from '../context/StoreContext'
import { formatCurrency } from '../utils/currency'

const CartPage = () => {
  const {
    cartItems,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    availableCoupons,
    activeCoupon,
    applyCoupon,
    removeCoupon,
    completeCheckout,
  } = useStore()
  const [feedback, setFeedback] = useState<string | null>(null)
  const navigate = useNavigate()

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        message="Add products to your cart and come back to finish the purchase."
        action={
          <Link to="/" className="btn btn-primary" style={{ color: '#fff' }}>
            Continue shopping
          </Link>
        }
      />
    )
  }

  const handleCheckout = async () => {
    const result = await completeCheckout()
    if (!result.ok || !result.summary) {
      setFeedback(result.message ?? 'Unable to place order right now.')
      return
    }
    navigate('/success', { state: result.summary })
  }

  const handleQuantityChange = async (productId: number, value: number) => {
    const result = await updateCartQuantity(productId, value)
    if (!result.ok && result.message) {
      setFeedback(result.message)
    } else {
      setFeedback(null)
    }
  }

  return (
    <div className="cart-page grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
      <section className="card" style={{ padding: '1.5rem' }}>
        <header style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ margin: 0 }}>Shopping cart</h2>
          <p className="text-muted">{cartItems.length} unique items</p>
        </header>
        <div className="grid" style={{ gap: '1.25rem' }}>
          {cartItems.map((item) => (
            <article
              key={item.product.id}
              style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}
            >
              <img
                src={item.product.img}
                alt={item.product.name}
                style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: '12px' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{item.product.name}</h3>
                    <small className="text-muted">Stock: {item.product.stock}</small>
                  </div>
                  <strong>{formatCurrency(item.product.price)}</strong>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '0.75rem' }}>
                  <QuantityInput
                    value={item.quantity}
                    min={1}
                    max={item.product.stock}
                    onChange={(value) => {
                      void handleQuantityChange(item.product.id, value)
                    }}
                    ariaLabel={`Quantity for ${item.product.name}`}
                  />
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => {
                      void removeFromCart(item.product.id)
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="grid" style={{ gap: '1.5rem' }}>
        {feedback && (
          <div className="card" style={{ padding: '1rem', borderLeft: '4px solid #dc2626', color: '#991b1b' }}>
            {feedback}
          </div>
        )}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>Reward coupons</h3>
          {activeCoupon ? (
            <div className="card" style={{ padding: '1rem', background: '#f0f9ff' }}>
              <p style={{ margin: 0 }}>
                Applied <strong>{activeCoupon.code}</strong>
              </p>
              <small className="text-muted">
                {activeCoupon.couponType === 'shipping' ? 'Free shipping' : `Value: ${activeCoupon.value}`}
              </small>
              <button type="button" className="btn-text" onClick={removeCoupon}>
                Remove coupon
              </button>
            </div>
          ) : availableCoupons.length > 0 ? (
            <div className="grid" style={{ gap: '0.75rem' }}>
              {availableCoupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="card"
                  style={{ padding: '0.75rem 1rem', border: '1px dashed #cbd5f5', background: '#f8fafc' }}
                >
                  <strong>{coupon.code}</strong>
                  <p className="text-muted" style={{ marginTop: '0.25rem', marginBottom: '0.5rem' }}>
                    {coupon.couponType === 'flat' && `₹${coupon.value} off`}
                    {coupon.couponType === 'percent' && `${coupon.value}% off`}
                    {coupon.couponType === 'shipping' && 'Free shipping'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const result = applyCoupon(coupon.id)
                      if (result.message) setFeedback(result.message)
                    }}
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">Redeem points on the rewards page to unlock coupons.</p>
          )}
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>Order summary</h3>
          <dl style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <dt>Subtotal</dt>
              <dd>{formatCurrency(cartTotals.subtotal)}</dd>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <dt>Shipping</dt>
              <dd>
                {cartTotals.shippingDiscount > 0 && (
                  <span style={{ textDecoration: 'line-through', marginRight: '0.5rem' }}>
                    {formatCurrency(cartTotals.shipping)}
                  </span>
                )}
                {formatCurrency(cartTotals.shipping - cartTotals.shippingDiscount)}
              </dd>
            </div>
            {cartTotals.productDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#10b981' }}>
                <dt>Reward discount</dt>
                <dd>-{formatCurrency(cartTotals.productDiscount)}</dd>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontWeight: 700 }}>
              <dt>Total</dt>
              <dd>{formatCurrency(cartTotals.total)}</dd>
            </div>
          </dl>
          <p className="text-muted" style={{ marginTop: '0.75rem' }}>
            Rewards this order: <strong>{cartTotals.rewardsEarned}</strong> points
          </p>
          <button type="button" className="btn btn-primary" style={{ width: '100%', color: '#fff' }} onClick={handleCheckout}>
            Purchase
          </button>
        </div>
      </aside>
    </div>
  )
}

export default CartPage

