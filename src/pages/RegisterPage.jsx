import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Sprout, ShoppingBag, Truck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BUYER_TYPES, INDIAN_STATES, SAMPLE_DISTRICTS } from '../data/demoData'

export default function RegisterPage() {
  const [searchParams] = useSearchParams()
  const initialRole = searchParams.get('role') || 'farmer'
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [roleTab, setRoleTab] = useState(
    ['farmer', 'buyer', 'transport_provider', 'storage_provider'].includes(initialRole)
      ? initialRole
      : 'farmer'
  )

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    password: '',
    village: '',
    district: 'Kolar',
    state: 'Karnataka',
    preferred_language: 'en',
    business_name: '',
    buyer_type: 'Wholesaler',
    business_details: '',
  })

  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!form.full_name.trim() || !form.email.trim() || form.password.length < 6) {
      setError('Please enter your full name, valid email, and a password of at least 6 characters.')
      return
    }
    if (form.phone && form.phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    setSubmitting(true)
    const { data, error: signUpError } = await signUp({
      email: form.email.trim(),
      password: form.password,
      metadata: {
        role: roleTab,
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        village: form.village.trim(),
        district: form.district.trim(),
        state: form.state,
        preferred_language: form.preferred_language,
        business_name: form.business_name.trim(),
        buyer_type: roleTab === 'buyer' ? form.buyer_type : null,
        business_details: form.business_details.trim(),
      },
    })
    setSubmitting(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    if (data?.session) {
      if (roleTab === 'buyer') navigate('/buyer/dashboard')
      else if (roleTab === 'farmer') navigate('/farmer/dashboard')
      else navigate('/logistics')
    } else {
      setSuccessMsg(
        'Registration submitted! Please check your email inbox to confirm your account before signing in.'
      )
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
            Create Your AgriRoute Account
          </h1>
          <p className="text-sm text-slate-600">
            Choose your role to get started with direct agricultural trade.
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setRoleTab('farmer')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              roleTab === 'farmer'
                ? 'bg-[#E8F5E9] border-[#176B45] text-[#124B35]'
                : 'bg-white border-[#D4E2D4] text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Sprout className="w-5 h-5 text-[#176B45] mb-1" />
            <div className="font-bold text-sm">Farmer</div>
            <div className="text-xs text-slate-600">Sell harvest directly</div>
          </button>

          <button
            type="button"
            onClick={() => setRoleTab('buyer')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              roleTab === 'buyer'
                ? 'bg-[#E8F5E9] border-[#176B45] text-[#124B35]'
                : 'bg-white border-[#D4E2D4] text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="w-5 h-5 text-[#176B45] mb-1" />
            <div className="font-bold text-sm">Agricultural Buyer</div>
            <div className="text-xs text-slate-600">Source crops directly</div>
          </button>

          <button
            type="button"
            onClick={() =>
              setRoleTab(roleTab === 'storage_provider' ? 'storage_provider' : 'transport_provider')
            }
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              roleTab === 'transport_provider' || roleTab === 'storage_provider'
                ? 'bg-[#E8F5E9] border-[#176B45] text-[#124B35]'
                : 'bg-white border-[#D4E2D4] text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Truck className="w-5 h-5 text-[#176B45] mb-1" />
            <div className="font-bold text-sm">Service Provider</div>
            <div className="text-xs text-slate-600">Transport or storage</div>
          </button>
        </div>

        {(roleTab === 'transport_provider' || roleTab === 'storage_provider') && (
          <div className="flex gap-2 bg-[#FAF9F2] p-2 rounded-xl border border-[#E2E8E2]">
            <button
              type="button"
              onClick={() => setRoleTab('transport_provider')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                roleTab === 'transport_provider'
                  ? 'bg-[#176B45] text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              Transportation Provider
            </button>
            <button
              type="button"
              onClick={() => setRoleTab('storage_provider')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                roleTab === 'storage_provider'
                  ? 'bg-[#176B45] text-white'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              Storage Provider
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                placeholder="e.g. Basavaraj Gowda"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
          </div>

          {roleTab !== 'farmer' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  value={form.business_name}
                  onChange={(e) => handleChange('business_name', e.target.value)}
                  placeholder="e.g. Kaveri Agro Trading Co."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              {roleTab === 'buyer' && (
                <div>
                  <label className="block text-sm font-semibold mb-1">Buyer Type *</label>
                  <select
                    value={form.buyer_type}
                    onChange={(e) => handleChange('buyer_type', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
                  >
                    {BUYER_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">
                Password * (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Create a secure password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {roleTab === 'farmer' && (
              <div>
                <label className="block text-sm font-semibold mb-1">Village / Town</label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => handleChange('village', e.target.value)}
                  placeholder="e.g. Malur"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold mb-1">District *</label>
              <input
                list="district-suggestions"
                required
                value={form.district}
                onChange={(e) => handleChange('district', e.target.value)}
                placeholder="e.g. Kolar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <datalist id="district-suggestions">
                {SAMPLE_DISTRICTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">State *</label>
              <select
                value={form.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {roleTab !== 'farmer' && (
            <div>
              <label className="block text-sm font-semibold mb-1">Business Details</label>
              <textarea
                rows={3}
                value={form.business_details}
                onChange={(e) => handleChange('business_details', e.target.value)}
                placeholder="Describe crops you typically procure or transport/storage services offered..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3.5 text-base disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#176B45] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  )
}
