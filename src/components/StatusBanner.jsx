import { useNavigate } from 'react-router-dom'
import { Eye, X, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function StatusBanner() {
  const { isSupabaseConfigured, isPreviewMode, profile, enterPreviewRole, exitPreviewMode } =
    useAuth()
  const navigate = useNavigate()

  if (isSupabaseConfigured) return null

  const handlePreview = (role, path) => {
    enterPreviewRole(role)
    navigate(path)
  }

  return (
    <div className="bg-[#0F3D2B] text-emerald-50 border-b border-emerald-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 text-xs">
        <div className="flex items-start sm:items-center gap-2 text-emerald-100/90">
          <Info className="w-3.5 h-3.5 text-[#F4C542] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="text-white">Demo Preview Mode</strong> (Supabase unconfigured —
            sample data shown; live auth &amp; DB require{' '}
            <code className="bg-white/10 px-1.5 py-0.5 rounded text-[11px] text-[#F4C542]">
              VITE_SUPABASE_URL
            </code>{' '}
            &amp;{' '}
            <code className="bg-white/10 px-1.5 py-0.5 rounded text-[11px] text-[#F4C542]">
              VITE_SUPABASE_ANON_KEY
            </code>
            )
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {isPreviewMode ? (
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur px-3 py-1 rounded-full border border-white/15">
              <Eye className="w-3.5 h-3.5 text-[#F4C542]" />
              <span className="font-semibold text-white capitalize">
                Preview: {profile?.role?.replace('_', ' ')} (Local Only)
              </span>
              <button
                type="button"
                onClick={exitPreviewMode}
                className="text-[#F4C542] hover:text-white inline-flex items-center gap-0.5 font-semibold cursor-pointer ml-1"
              >
                <X className="w-3.5 h-3.5" />
                Exit
              </button>
            </div>
          ) : (
            <>
              <span className="text-[11px] font-medium text-emerald-200/80 mr-1">
                Preview Role:
              </span>
              <button
                type="button"
                onClick={() => handlePreview('farmer', '/farmer/dashboard')}
                className="px-2.5 py-1 rounded-full bg-[#F4C542] text-[#124B35] text-[11px] font-bold hover:bg-[#eab72c] transition-colors cursor-pointer"
              >
                Farmer
              </button>
              <button
                type="button"
                onClick={() => handlePreview('buyer', '/buyer/dashboard')}
                className="px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-semibold hover:bg-white/25 transition-colors cursor-pointer"
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => handlePreview('admin', '/admin')}
                className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-100 text-[11px] font-semibold hover:bg-white/20 transition-colors cursor-pointer"
              >
                Admin
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
