import type { ReactNode } from 'react'

interface Props {
  title: string
  message: string
  action?: ReactNode
}

const EmptyState = ({ title, message, action }: Props) => {
  return (
    <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
      <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
      <p className="text-muted" style={{ marginBottom: '1rem' }}>
        {message}
      </p>
      {action}
    </div>
  )
}

export default EmptyState

