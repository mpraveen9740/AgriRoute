import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sprout, Lock, Mail, AlertCircle, Eye } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { signIn, isSupabaseConfigured, enterPreviewRole } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.')
      return
    }
    setSubmitting(true)
    const { data, error: signInError } = await signIn({ email: email.trim(), password })
    setSubmitting(false)

    if (signInError) {
      setError(signInError.message || 'Login failed. Please check your credentials.')
      return
    }

    const role = data?.user?.user_metadata?.role
    if (role === 'buyer') navigate('/buyer/dashboard')
    else if (role === 'admin') navigate('/admin')
    else if (role === 'transport_provider' || role === 'storage_provider') navigate('/logistics')
    else navigate('/farmer/dashboard')
  }

  const handlePreview = (role, target) => {
    enterPreviewRole(role)
    navigate(target)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card-surface p-7 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#176B45] text-white flex items-center justify-center mx-auto">
            <Sprout className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#124B35]">Sign In to AgriRoute</h1>
          <p className="text-sm text-slate-600">
            Access your Farmer, Buyer, Service Provider, or Admin workspace.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#263238] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4E2D4] focus:outline-none focus:ring-2 focus:ring-[#176B45]/30 focus:border-[#176B45] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#263238] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4E2D4] focus:outline-none focus:ring-2 focus:ring-[#176B45]/30 focus:border-[#176B45] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3 text-sm disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="p-4 rounded-xl bg-[#FAF9F2] border border-[#F4C542]/70 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#124B35]">
              <Eye className="w-4 h-4 text-[#176B45]" />
              <span>UI Preview Mode (No Supabase Configured)</span>
            </div>
            <p className="text-xs text-slate-600">
              Preview the role dashboards locally in-memory without live authentication:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handlePreview('farmer', '/farmer/dashboard')}
                className="px-3 py-2 rounded-lg bg-[#176B45] text-white text-xs font-semibold hover:bg-[#124B35] cursor-pointer"
              >
                Farmer Preview
              </button>
              <button
                type="button"
                onClick={() => handlePreview('buyer', '/buyer/dashboard')}
                className="px-3 py-2 rounded-lg bg-white border border-[#176B45] text-[#176B45] text-xs font-semibold hover:bg-[#E8F5E9] cursor-pointer"
              >
                Buyer Preview
              </button>
              <button
                type="button"
                onClick={() => handlePreview('transport_provider', '/logistics')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Logistics Preview
              </button>
              <button
                type="button"
                onClick={() => handlePreview('admin', '/admin')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Admin Preview
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-sm text-slate-600">
          New to AgriRoute?{' '}
          <Link to="/register" className="font-semibold text-[#176B45] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
