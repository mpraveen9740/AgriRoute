import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Sprout,
  Menu,
  X,
  MessageSquare,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { profile, isAuthenticated, isPreviewMode, signOut, exitPreviewMode } = useAuth()
  const navigate = useNavigate()

  const getDashboardPath = () => {
    if (!profile) return '/login'
    if (profile.role === 'farmer') return '/farmer/dashboard'
    if (profile.role === 'buyer') return '/buyer/dashboard'
    if (profile.role === 'admin') return '/admin'
    return '/logistics'
  }

  const handleLogout = async () => {
    if (isPreviewMode) {
      exitPreviewMode()
    } else {
      await signOut()
    }
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-[13px] font-medium transition-all ${
      isActive
        ? 'bg-[#E8F5E9] text-[#124B35] font-semibold shadow-xs'
        : 'text-[#263238]/85 hover:text-[#176B45] hover:bg-[#E8F5E9]/50'
    }`

  const publicLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/explore', label: 'Explore Produce' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/market', label: 'Market Prices' },
    { to: '/calculator', label: 'Net Return' },
    { to: '/logistics', label: 'Transport & Storage' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  const firstInitial = profile?.full_name?.charAt(0)?.toUpperCase() || 'U'

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E2E8E2]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#176B45] to-[#124B35] text-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="block font-bold text-[#124B35] text-base sm:text-lg tracking-tight">
                AgriRoute <span className="text-[#176B45] font-semibold">Intelligence</span>
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500 font-medium">
                Direct Farm-to-Buyer Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {publicLinks.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated || isPreviewMode ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F5E9] text-[#124B35] text-xs font-semibold hover:bg-[#d5ebd6] transition-colors"
                >
                  {profile?.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4" />
                  )}
                  <span>Dashboard</span>
                </Link>
                {(profile?.role === 'farmer' || profile?.role === 'buyer') && (
                  <Link
                    to="/inbox"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D4E2D4] text-xs font-semibold text-[#263238] hover:bg-[#FAF9F2] transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-[#176B45]" />
                    <span>Inbox</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-[#D4E2D4] bg-[#FAF9F2] text-xs font-semibold text-[#124B35] hover:border-[#176B45]/40 transition-colors"
                  title={profile?.full_name}
                >
                  <span className="w-6 h-6 rounded-full bg-[#176B45] text-white flex items-center justify-center text-[11px] font-bold">
                    {firstInitial}
                  </span>
                  <span className="max-w-[85px] truncate">{profile?.full_name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#124B35] hover:bg-[#E8F5E9]/70 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-4 py-2 text-sm inline-flex items-center"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden p-2 rounded-xl text-[#124B35] hover:bg-[#E8F5E9] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#E2E8E2] bg-white px-4 py-4 space-y-3 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `${navLinkClass({ isActive })} min-h-[44px] flex items-center`
                }
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E8E2] flex flex-wrap gap-2">
            {isAuthenticated || isPreviewMode ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary px-4 py-2.5 text-sm flex-1 text-center"
                >
                  Dashboard ({profile?.role?.replace('_', ' ')})
                </Link>
                {(profile?.role === 'farmer' || profile?.role === 'buyer') && (
                  <Link
                    to="/inbox"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold"
                  >
                    Inbox
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#D4E2D4] text-sm font-medium"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#176B45] text-[#176B45] font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center btn-primary px-4 py-2.5 text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
