import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function ProtectedRoute() {
  const {
    customer,
    isSessionLoading,
  } = useApp()

  const location = useLocation()

  if (isSessionLoading) {
    return null
  }

  return customer ? (
    <Outlet />
  ) : (
    <Navigate
      to="/login"
      replace
      state={{ from: location }}
    />
  )
}