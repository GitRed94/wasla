import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function DashboardRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (!profile) return null
  if (profile.role === 'prestataire') return <Navigate to="/mon-profil-presta?tab=dashboard" replace />
  return <Navigate to="/" replace />
}
