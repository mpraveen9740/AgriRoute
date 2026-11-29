import { Link } from 'react-router-dom'
import { Sprout, ShieldAlert } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-[#124B35] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4C542] text-[#124B35] flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight">AgriRoute Intelligence</span>
            </div>
            <p className="text-sm text-emerald-100/90 max-w-md leading-relaxed">
              A direct farmer-to-buyer agricultural marketplace designed to improve market
              visibility, direct communication, and transparent price discovery across India.
            </p>
            <div className="flex items-start gap-2 bg-[#0d3828] border border-emerald-700/60 rounded-xl p-3 text-xs text-emerald-100/85 max-w-lg">
              <ShieldAlert className="w-4 h-4 text-[#F4C542] shrink-0 mt-0.5" />
              <p>
                <strong>Transparency Notice:</strong> AgriRoute Intelligence provides an additional
                direct selling and discovery channel. It does not guarantee buyer payments, final
                sale prices, or complete elimination of intermediaries. Reference market prices are
                demonstration figures unless connected to an external feed.
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-[#F4C542] text-sm mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-emerald-100">
              <li>
                <Link to="/explore" className="hover:text-white">
                  Explore Produce
                </Link>
              </li>
              <li>
                <Link to="/market" className="hover:text-white">
                  Market Price Intelligence
                </Link>
              </li>
              <li>
                <Link to="/calculator" className="hover:text-white">
                  Net Return Calculator
                </Link>
              </li>
              <li>
                <Link to="/logistics" className="hover:text-white">
                  Transport &amp; Storage
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[#F4C542] text-sm mb-3">Platform</h4>
            <ul className="space-y-2 text-sm text-emerald-100">
              <li>
                <Link to="/how-it-works" className="hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-emerald-800/80 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-emerald-200/80">
          <p>© {new Date().getFullYear()} AgriRoute Intelligence. Built for transparent farm commerce.</p>
          <p>Protected by Role-Based Security</p>
        </div>
      </div>
    </footer>
  )
}
