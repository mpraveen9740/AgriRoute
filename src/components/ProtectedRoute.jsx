import { Link, Navigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allowedRoles, children }) {
  const { loading, isAuthenticated, isPreviewMode, profile } = useAuth()

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-[#176B45] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-600">Checking session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated && !isPreviewMode) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(profile?.role)) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4">
        <div className="card-surface p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-[#124B35]">Access Restricted</h2>
          <p className="text-sm text-slate-600">
            Your current role (<strong>{profile?.role?.replace('_', ' ') || 'Guest'}</strong>) does
            not have permission to open this page.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/" className="btn-primary px-5 py-2.5 text-sm">
              Return Home
            </Link>
            <Link
              to="/explore"
              className="px-5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm font-semibold text-[#176B45]"
            >
              Explore Produce
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return children
}
