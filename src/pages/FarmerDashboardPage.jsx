import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  PlusCircle,
  Package,
  MessageSquare,
  Handshake,
  CheckCircle2,
  Calculator,
  ArrowRight,
  MapPin,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchFarmerListings, fetchEnquiriesForUser } from '../services/marketplaceService'

export default function FarmerDashboardPage() {
  const { profile } = useAuth()
  const [listings, setListings] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    Promise.all([
      fetchFarmerListings(profile.id),
      fetchEnquiriesForUser(profile.id, 'farmer'),
    ]).then(([lRes, eRes]) => {
      setListings(lRes.listings || [])
      setEnquiries(eRes.enquiries || [])
      setLoading(false)
    })
  }, [profile])

  const activeListingsCount = listings.filter((l) =>
    ['published', 'receiving_enquiries', 'negotiation', 'partially_sold'].includes(l.status)
  ).length
  const totalEnquiriesCount = enquiries.length
  const offersReceivedCount = enquiries.filter((e) =>
    ['enquiry_sent', 'offer_received', 'counteroffer', 'negotiation'].includes(e.status)
  ).length
  const acceptedOffersCount = enquiries.filter((e) =>
    ['accepted', 'sale_completed'].includes(e.status)
  ).length

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
            Farmer Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
            Welcome, {profile?.full_name}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {profile?.village ? `${profile.village}, ` : ''}
            {profile?.district}, {profile?.state}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/farmer/publish"
            className="btn-primary px-5 py-3 text-sm inline-flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Publish New Produce</span>
          </Link>
          <Link
            to="/farmer/my-produce"
            className="px-4 py-3 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold hover:bg-[#E8F5E9]"
          >
            My Produce
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Active Listings',
            value: activeListingsCount,
            icon: Package,
            bg: 'bg-[#E8F5E9]',
            color: 'text-[#176B45]',
          },
          {
            label: 'Total Buyer Enquiries',
            value: totalEnquiriesCount,
            icon: MessageSquare,
            bg: 'bg-sky-50',
            color: 'text-sky-700',
          },
          {
            label: 'Offers Under Review',
            value: offersReceivedCount,
            icon: Handshake,
            bg: 'bg-amber-50',
            color: 'text-amber-700',
          },
          {
            label: 'Accepted Offers',
            value: acceptedOffersCount,
            icon: CheckCircle2,
            bg: 'bg-emerald-50',
            color: 'text-emerald-700',
          },
        ].map((stat) => (
          <div key={stat.label} className="card-surface p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[#124B35]">
                {loading ? '—' : stat.value}
              </div>
              <div className="text-xs font-medium text-slate-600">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recently Published Produce */}
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#124B35]">Recently Published Produce</h2>
            <Link
              to="/farmer/my-produce"
              className="text-xs font-semibold text-[#176B45] hover:underline inline-flex items-center gap-1"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="p-8 text-center bg-[#FAF9F2] rounded-xl border border-dashed border-[#D4E2D4] space-y-3">
              <p className="text-sm text-slate-600">You have not published any produce yet.</p>
              <Link to="/farmer/publish" className="btn-primary px-4 py-2 text-xs inline-block">
                Publish Your First Crop
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E2E8E2] bg-[#FAF9F2]/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image_urls?.[0] || './images/crop-tomatoes.jpg'}
                      alt={item.crop_name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#124B35] text-sm truncate">
                        {item.crop_name} {item.crop_variety ? `(${item.crop_variety})` : ''}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {item.quantity} {item.quantity_unit} • ₹{item.expected_price}{' '}
                        {item.price_unit}
                      </p>
                      <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {item.district}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#176B45] text-[11px] font-semibold capitalize">
                      {item.status.replace('_', ' ')}
                    </span>
                    <div>
                      <Link
                        to={`/farmer/edit/${item.id}`}
                        className="text-xs font-semibold text-[#176B45] hover:underline"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Buyer Activities */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#124B35]">Recent Buyer Activities</h2>
              <Link
                to="/inbox"
                className="text-xs font-semibold text-[#176B45] hover:underline"
              >
                Open Inbox →
              </Link>
            </div>

            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-600 bg-[#FAF9F2] p-4 rounded-xl">
                No buyer enquiries yet. Complete your crop descriptions and photos to attract direct
                buyer offers.
              </p>
            ) : (
              <div className="space-y-3">
                {enquiries.slice(0, 4).map((enq) => (
                  <Link
                    key={enq.id}
                    to="/inbox"
                    className="block p-3.5 rounded-xl border border-[#E2E8E2] hover:bg-[#FAF9F2] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#124B35]">{enq.buyer_name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold capitalize">
                        {enq.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {enq.crop_name} • Requested {enq.requested_quantity} {enq.quantity_unit} @ ₹
                      {enq.proposed_price}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6 bg-gradient-to-br from-[#176B45] to-[#124B35] text-white space-y-3">
            <div className="flex items-center gap-2 text-[#F4C542] font-bold text-sm">
              <Calculator className="w-4 h-4" />
              <span>Decision Support</span>
            </div>
            <h3 className="text-lg font-bold">Estimate Your Net Return Before Accepting</h3>
            <p className="text-xs text-emerald-100 leading-relaxed">
              Subtract transport, loading, and packaging costs from buyer offers using our Net
              Return Calculator.
            </p>
            <Link
              to="/calculator"
              className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <span>Open Net Return Calculator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
