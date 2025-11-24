import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useStore } from '../context/StoreContext'

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user } = useStore()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

export default ProtectedRoute

