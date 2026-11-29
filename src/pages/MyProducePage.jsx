import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  PlusCircle,
  Edit3,
  Trash2,
  PauseCircle,
  PlayCircle,
  CheckCircle2,
  MessageSquare,
  MapPin,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { LISTING_STATUSES } from '../data/demoData'
import {
  fetchFarmerListings,
  updateProduceListing,
  deleteProduceListing,
} from '../services/marketplaceService'

export default function MyProducePage() {
  const { profile } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingQtyId, setEditingQtyId] = useState(null)
  const [qtyInput, setQtyInput] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    const { listings: rows } = await fetchFarmerListings(profile.id)
    setListings(rows)
    setLoading(false)
  }, [profile])

  useEffect(() => {
    load()
  }, [load])

  const handleStatusChange = async (item, nextStatus) => {
    const { error, isPreviewOnly } = await updateProduceListing(item.id, { status: nextStatus })
    if (!error) {
      setListings((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l))
      )
      setNotice(
        isPreviewOnly
          ? `Status updated to "${nextStatus.replace('_', ' ')}" in Local Preview Mode.`
          : `Listing status updated to "${nextStatus.replace('_', ' ')}".`
      )
    }
  }

  const handleSaveQty = async (item) => {
    if (!qtyInput || Number(qtyInput) < 0) return
    const nextQty = Number(qtyInput)
    const nextStatus = nextQty === 0 ? 'sold' : item.status
    const { error } = await updateProduceListing(item.id, {
      quantity: nextQty,
      status: nextStatus,
    })
    if (!error) {
      setListings((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, quantity: nextQty, status: nextStatus } : l))
      )
      setEditingQtyId(null)
      setNotice('Available quantity updated.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this produce listing?')) return
    const { error } = await deleteProduceListing(id)
    if (!error) {
      setListings((prev) => prev.filter((l) => l.id !== id))
      setNotice('Produce listing removed.')
    }
  }

  const getStatusBadge = (status) => {
    const found = LISTING_STATUSES.find((s) => s.value === status)
    return found || { label: status, color: 'bg-slate-100 text-slate-700' }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
            Farmer Inventory
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">My Produce Listings</h1>
        </div>
        <Link
          to="/farmer/publish"
          className="btn-primary px-5 py-3 text-sm inline-flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publish New Produce</span>
        </Link>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex justify-between items-center">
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

      {loading ? (
        <div className="card-surface h-48 animate-pulse bg-slate-100" />
      ) : listings.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#124B35]">No produce listings yet</h2>
          <p className="text-sm text-slate-600">
            Publish your harvest details so agricultural buyers can discover and contact you.
          </p>
          <Link to="/farmer/publish" className="btn-primary px-5 py-2.5 text-sm inline-block">
            Publish Produce
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings.map((item) => {
            const badge = getStatusBadge(item.status)
            const postedDate = item.created_at
              ? new Date(item.created_at).toLocaleDateString('en-IN')
              : 'Recent'

            return (
              <div key={item.id} className="card-surface overflow-hidden flex flex-col">
                <div className="flex flex-col sm:flex-row gap-4 p-5">
                  <img
                    src={item.image_urls?.[0] || './images/crop-tomatoes.jpg'}
                    alt={item.crop_name}
                    className="w-full sm:w-32 h-36 sm:h-32 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-lg text-[#124B35]">{item.crop_name}</h3>
                        {item.crop_variety && (
                          <p className="text-xs text-slate-500">{item.crop_variety}</p>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-[#176B45]">
                      ₹{Number(item.expected_price).toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        {item.price_unit || `per ${item.quantity_unit}`}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        Qty:{' '}
                        <strong>
                          {item.quantity} {item.quantity_unit}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#176B45]" />
                        {item.district}, {item.state}
                      </span>
                      <span>Published: {postedDate}</span>
                    </div>

                    {editingQtyId === item.id ? (
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="number"
                          min="0"
                          value={qtyInput}
                          onChange={(e) => setQtyInput(e.target.value)}
                          className="w-28 px-2.5 py-1 rounded-lg border border-[#176B45] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveQty(item)}
                          className="px-2.5 py-1 rounded-lg bg-[#176B45] text-white text-xs font-semibold cursor-pointer"
                        >
                          Save Qty
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingQtyId(null)}
                          className="text-xs text-slate-500 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQtyId(item.id)
                          setQtyInput(String(item.quantity))
                        }}
                        className="text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
                      >
                        Update Available Quantity
                      </button>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#FAF9F2] border-t border-[#E2E8E2] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/farmer/edit/${item.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#D4E2D4] text-xs font-semibold text-[#263238] hover:bg-slate-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>

                    <Link
                      to="/inbox"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#D4E2D4] text-xs font-semibold text-[#176B45] hover:bg-[#E8F5E9]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>View Enquiries</span>
                    </Link>

                    {item.status === 'paused' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item, 'published')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-700 cursor-pointer"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </button>
                    ) : item.status !== 'sold' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item, 'paused')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </button>
                    ) : null}

                    {item.status !== 'sold' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(item, 'sold')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Sold</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
