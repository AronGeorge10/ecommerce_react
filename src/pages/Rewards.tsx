import { useState } from 'react'
import { useStore } from '../context/StoreContext'

const RewardsPage = () => {
  const { user, rewardOptions, redeemReward, transactions } = useStore()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  if (!user) return null

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card" style={{ padding: '1.75rem', display: 'grid', gap: '0.5rem' }}>
        <p className="badge">Rewards balance</p>
        <h1 style={{ fontSize: '3rem', margin: 0 }}>{user.rewardPoints}</h1>
        <p className="text-muted">Redeem points for coupons or free shipping.</p>
        <ul className="text-muted" style={{ paddingLeft: '1rem' }}>
          <li>Coupons can discount up to 50% of subtotal.</li>
          <li>Shipping coupons waive standard delivery fee.</li>
          <li>Points never expire once earned.</li>
        </ul>
      </section>

      {feedback && (
        <div
          className="card"
          style={{
            padding: '1rem',
            borderLeft: `4px solid ${feedback.type === 'success' ? '#10b981' : '#dc2626'}`,
          }}
        >
          {feedback.message}
        </div>
      )}

      <section className="card" style={{ padding: '1.5rem' }}>
        <h2 style={{ marginTop: 0 }}>Redeem points</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {rewardOptions.map((option) => (
            <article key={option.id} className="card" style={{ padding: '1rem', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0 }}>{option.label}</h3>
              <p className="text-muted" style={{ minHeight: '48px' }}>
                {option.details}
              </p>
              <p style={{ fontWeight: 700 }}>{option.points} pts</p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', color: '#fff' }}
                disabled={user.rewardPoints < option.points}
                onClick={() => {
                  void (async () => {
                    const result = await redeemReward(option.id)
                    if (result.message) {
                      setFeedback({ type: result.ok ? 'success' : 'error', message: result.message })
                    }
                  })()
                }}
              >
                Redeem
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="card" style={{ padding: '1.5rem' }}>
        <h2 style={{ marginTop: 0 }}>Reward activity</h2>
        {transactions.length === 0 ? (
          <p className="text-muted">No reward transactions yet.</p>
        ) : (
          <div className="table-container">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Points</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((txn) => (
                  <tr key={txn.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td>{new Date(txn.date).toLocaleString()}</td>
                    <td style={{ color: txn.type === 'earn' ? '#10b981' : '#dc2626' }}>{txn.type}</td>
                    <td>{txn.type === 'earn' ? '+' : '-'}
                      {txn.points}
                    </td>
                    <td>{txn.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default RewardsPage

