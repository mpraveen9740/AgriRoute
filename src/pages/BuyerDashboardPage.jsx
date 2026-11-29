import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Send,
  Clock,
  Handshake,
  CheckCircle2,
  Heart,
  Search,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  fetchEnquiriesForUser,
  fetchPublishedListings,
  fetchSavedListingIds,
  toggleSavedListing,
} from '../services/marketplaceService'
import ProduceCard from '../components/ProduceCard'

export default function BuyerDashboardPage() {
  const { profile } = useAuth()
  const [enquiries, setEnquiries] = useState([])
  const [savedListings, setSavedListings] = useState([])
  const [savedIds, setSavedIds] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profile) return
    Promise.all([
      fetchEnquiriesForUser(profile.id, 'buyer'),
      fetchSavedListingIds(profile.id),
      fetchPublishedListings(),
    ]).then(([enqRes, savedRes, listRes]) => {
      setEnquiries(enqRes.enquiries || [])
      const ids = savedRes.ids || []
      setSavedIds(ids)
      setSavedListings((listRes.listings || []).filter((l) => ids.includes(l.id)))
      setLoading(false)
    })
  }, [profile])

  const handleToggleSave = async (listingId) => {
    if (!profile) return
    const { saved, error } = await toggleSavedListing(profile.id, listingId, true)
    if (!error && !saved) {
      setSavedIds((prev) => prev.filter((id) => id !== listingId))
      setSavedListings((prev) => prev.filter((l) => l.id !== listingId))
    }
  }

  const pendingCount = enquiries.filter((e) =>
    ['enquiry_sent', 'awaiting_response'].includes(e.status)
  ).length
  const counterOffersCount = enquiries.filter((e) =>
    ['offer_received', 'counteroffer', 'negotiation'].includes(e.status)
  ).length
  const acceptedCount = enquiries.filter((e) =>
    ['accepted', 'sale_completed'].includes(e.status)
  ).length

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
            Buyer Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
            {profile?.business_name || profile?.full_name}
          </h1>
          <p className="text-sm text-slate-600">
            {profile?.buyer_type || 'Agricultural Buyer'} • {profile?.district}, {profile?.state}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="btn-primary px-5 py-3 text-sm inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Explore Produce</span>
          </Link>
          <Link
            to="/inbox"
            className="px-4 py-3 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold hover:bg-[#E8F5E9]"
          >
            Open Enquiry Inbox
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Enquiries Sent', value: enquiries.length, icon: Send },
          { label: 'Pending Responses', value: pendingCount, icon: Clock },
          { label: 'Offers / Counters', value: counterOffersCount, icon: Handshake },
          { label: 'Accepted Offers', value: acceptedCount, icon: CheckCircle2 },
          { label: 'Saved Produce', value: savedListings.length, icon: Heart },
        ].map((item) => (
          <div key={item.label} className="card-surface p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#176B45] flex items-center justify-center shrink-0">
              <item.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#124B35]">
                {loading ? '—' : item.value}
              </div>
              <div className="text-[11px] font-medium text-slate-600">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Enquiry Tracker */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#124B35]">Your Purchase Enquiries</h2>
          <Link
            to="/inbox"
            className="text-xs font-semibold text-[#176B45] hover:underline inline-flex items-center gap-1"
          >
            <span>Open Full Inbox &amp; Chat</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {enquiries.length === 0 ? (
          <div className="p-6 text-center bg-[#FAF9F2] rounded-xl space-y-2">
            <p className="text-sm text-slate-600">You haven’t sent any purchase enquiries yet.</p>
            <Link to="/explore" className="btn-primary px-4 py-2 text-xs inline-block">
              Browse Farmer Listings
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[560px] text-sm text-left">
              <thead>
                <tr className="border-b border-[#E2E8E2] text-xs text-slate-500 uppercase">
                  <th className="py-2.5 pr-4">Crop</th>
                  <th className="py-2.5 pr-4">Requested Qty</th>
                  <th className="py-2.5 pr-4">Proposed Price</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td className="py-3 pr-4 font-semibold text-[#124B35]">{enq.crop_name}</td>
                    <td className="py-3 pr-4">
                      {enq.requested_quantity} {enq.quantity_unit}
                    </td>
                    <td className="py-3 pr-4">
                      ₹{enq.proposed_price}
                      {enq.counter_price && (
                        <span className="ml-2 text-xs text-amber-700 font-semibold">
                          (Counter: ₹{enq.counter_price})
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#176B45] text-xs font-semibold capitalize">
                        {enq.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3">
                      <Link
                        to="/inbox"
                        className="text-xs font-semibold text-[#176B45] hover:underline"
                      >
                        Message / Track
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Saved Produce Listings */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#124B35]">Saved Produce Listings</h2>
        {savedListings.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-600">
            No saved listings yet. Click the heart icon on any crop in Explore Produce to bookmark it
            here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedListings.map((item) => (
              <ProduceCard
                key={item.id}
                listing={item}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
