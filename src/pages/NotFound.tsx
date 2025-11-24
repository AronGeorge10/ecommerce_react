import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>404</h1>
      <p className="text-muted">The page you are looking for could not be found.</p>
      <Link to="/" className="btn btn-primary" style={{ color: '#fff' }}>
        Back to home
      </Link>
    </div>
  )
}

export default NotFoundPage

