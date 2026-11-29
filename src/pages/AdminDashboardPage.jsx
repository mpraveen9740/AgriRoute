import { useState, useEffect } from 'react'
import {
  Users,
  Package,
  MessageSquare,
  Flag,
  BadgeCheck,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Ban,
} from 'lucide-react'
import {
  fetchAdminOverview,
  adminModerateListing,
  adminUpdateReport,
  adminReviewVerification,
  adminUpdateAccountStatus,
} from '../services/marketplaceService'

export default function AdminDashboardPage() {
  const [data, setData] = useState({
    users: [],
    listings: [],
    enquiries: [],
    reports: [],
    verifications: [],
  })
  const [tab, setTab] = useState('reports')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const res = await fetchAdminOverview()
    setData(res)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const farmersCount = data.users.filter((u) => u.role === 'farmer').length
  const buyersCount = data.users.filter((u) => u.role === 'buyer').length
  const activeListingsCount = data.listings.filter((l) =>
    ['published', 'receiving_enquiries', 'negotiation', 'partially_sold'].includes(l.status)
  ).length
  const openReportsCount = data.reports.filter((r) => r.status === 'open').length

  const handleReportAction = async (reportId, status) => {
    await adminUpdateReport(reportId, status)
    setNotice(`Report marked ${status}.`)
    load()
  }

  const handleListingAction = async (listingId, status) => {
    await adminModerateListing(listingId, status)
    setNotice(`Listing status updated to ${status}.`)
    load()
  }

  const handleVerificationDecision = async (req, decision) => {
    await adminReviewVerification(req.id, req.user_id, decision)
    setNotice(`Verification request ${decision}.`)
    load()
  }

  const handleToggleUserStatus = async (user) => {
    const nextStatus = user.account_status === 'suspended' ? 'active' : 'suspended'
    await adminUpdateAccountStatus(user.id, nextStatus)
    setNotice(`User account ${nextStatus}.`)
    load()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#176B45] inline-flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> Administrator Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
            Platform Moderation &amp; Governance
          </h1>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex justify-between">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Registered Farmers', value: farmersCount, icon: Users },
          { label: 'Registered Buyers', value: buyersCount, icon: Users },
          { label: 'Active Listings', value: activeListingsCount, icon: Package },
          { label: 'Total Enquiries', value: data.enquiries.length, icon: MessageSquare },
          { label: 'Open Reports', value: openReportsCount, icon: Flag },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#176B45] flex items-center justify-center shrink-0">
              <kpi.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#124B35]">
                {loading ? '—' : kpi.value}
              </div>
              <div className="text-[11px] font-medium text-slate-600">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'reports', label: `Reported Content (${data.reports.length})` },
          { id: 'verifications', label: `Verification Requests (${data.verifications.length})` },
          { id: 'listings', label: `Listing Moderation (${data.listings.length})` },
          { id: 'users', label: `User Management (${data.users.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
              tab === item.id
                ? 'bg-[#176B45] text-white'
                : 'bg-white border border-[#D4E2D4] text-slate-700 hover:bg-[#FAF9F2]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card-surface p-6 overflow-x-auto">
        {tab === 'reports' && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#124B35]">Reported Listings &amp; Users</h2>
            {data.reports.length === 0 ? (
              <p className="text-sm text-slate-600">No reports submitted.</p>
            ) : (
              <div className="space-y-3">
                {data.reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-xl border border-[#E2E8E2] bg-[#FAF9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#124B35]">{rep.reason}</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold capitalize">
                          {rep.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{rep.details}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      {rep.reported_listing_id && (
                        <button
                          type="button"
                          onClick={() => handleListingAction(rep.reported_listing_id, 'removed')}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Remove Listing
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReportAction(rep.id, 'resolved')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReportAction(rep.id, 'dismissed')}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'verifications' && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#124B35]">
              Buyer &amp; Provider Verification Queue
            </h2>
            {data.verifications.length === 0 ? (
              <p className="text-sm text-slate-600">No verification requests pending.</p>
            ) : (
              <div className="space-y-3">
                {data.verifications.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-[#E2E8E2] bg-[#FAF9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <BadgeCheck className="w-4 h-4 text-[#176B45]" />
                        <span className="font-bold text-sm text-[#124B35]">
                          {req.business_name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-semibold capitalize">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        Document Ref: <strong>{req.document_reference}</strong>
                      </p>
                    </div>
                    {req.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleVerificationDecision(req, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVerificationDecision(req, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'listings' && (
          <table className="w-full min-w-[640px] text-sm text-left">
            <thead>
              <tr className="border-b border-[#E2E8E2] text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Crop</th>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.listings.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4 font-semibold text-[#124B35]">
                    {l.crop_name} ({l.quantity} {l.quantity_unit})
                  </td>
                  <td className="py-3 pr-4">
                    {l.district}, {l.state}
                  </td>
                  <td className="py-3 pr-4">₹{l.expected_price}</td>
                  <td className="py-3 pr-4 capitalize">{l.status.replace('_', ' ')}</td>
                  <td className="py-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleListingAction(l.id, 'paused')}
                      className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer"
                    >
                      Pause
                    </button>
                    <button
                      type="button"
                      onClick={() => handleListingAction(l.id, 'published')}
                      className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer"
                    >
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => handleListingAction(l.id, 'removed')}
                      className="px-2.5 py-1 rounded bg-rose-100 text-rose-800 text-xs font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'users' && (
          <table className="w-full min-w-[640px] text-sm text-left">
            <thead>
              <tr className="border-b border-[#E2E8E2] text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Verification</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4 font-semibold text-[#124B35]">{u.full_name}</td>
                  <td className="py-3 pr-4 capitalize">{u.role?.replace('_', ' ')}</td>
                  <td className="py-3 pr-4">
                    {u.district}, {u.state}
                  </td>
                  <td className="py-3 pr-4 capitalize">{u.verification_status}</td>
                  <td className="py-3 pr-4 capitalize">{u.account_status}</td>
                  <td className="py-3">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                      >
                        <Ban className="w-3 h-3" />
                        <span>{u.account_status === 'suspended' ? 'Activate' : 'Suspend'}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
