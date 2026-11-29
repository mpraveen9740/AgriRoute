import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  BadgeCheck,
  ShieldAlert,
  Lock,
  Phone,
  Send,
  Flag,
  CheckCircle2,
  AlertCircle,
  Heart,
} from 'lucide-react'
import {
  fetchListingById,
  createBuyerEnquiry,
  fetchSavedListingIds,
  toggleSavedListing,
  submitReport,
} from '../services/marketplaceService'
import { useAuth } from '../context/AuthContext'
import { BUYER_TYPES } from '../data/demoData'

export default function ProduceDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profile, isAuthenticated, isPreviewMode } = useAuth()

  const [listing, setListing] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isSaved, setIsSaved] = useState(false)

  const [enquiry, setEnquiry] = useState({
    buyer_name: '',
    buyer_type: 'Wholesaler',
    requested_quantity: '',
    proposed_price: '',
    message: '',
    contact_preference: 'in_app',
  })

  const [enquiryStatus, setEnquiryStatus] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  const [showReportModal, setShowReportModal] = useState(false)
  const [reportReason, setReportReason] = useState('Misleading price or quantity')
  const [reportDetails, setReportDetails] = useState('')
  const [reportNotice, setReportNotice] = useState('')

  useEffect(() => {
    setLoading(true)
    fetchListingById(id).then(({ listing: item }) => {
      setListing(item)
      if (item) {
        setEnquiry((prev) => ({
          ...prev,
          proposed_price: String(item.expected_price || ''),
        }))
      }
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (profile) {
      setEnquiry((prev) => ({
        ...prev,
        buyer_name: profile.business_name || profile.full_name || prev.buyer_name,
        buyer_type: profile.buyer_type || prev.buyer_type,
      }))
      if (profile.role === 'buyer') {
        fetchSavedListingIds(profile.id).then(({ ids }) => setIsSaved(ids.includes(id)))
      }
    }
  }, [profile, id])

  const handleEnquirySubmit = async (e) => {
    e.preventDefault()
    setEnquiryStatus({ type: '', text: '' })

    if (!isAuthenticated && !isPreviewMode) {
      navigate('/login')
      return
    }

    if (!enquiry.requested_quantity || Number(enquiry.requested_quantity) <= 0) {
      setEnquiryStatus({ type: 'error', text: 'Enter a valid required quantity.' })
      return
    }

    setSubmitting(true)
    const { error, isPreviewOnly } = await createBuyerEnquiry(
      {
        listing_id: listing.id,
        farmer_id: listing.farmer_id,
        farmer_name: listing.farmer_name,
        crop_name: listing.crop_name,
        quantity_unit: listing.quantity_unit,
        ...enquiry,
      },
      profile
    )
    setSubmitting(false)

    if (error) {
      setEnquiryStatus({ type: 'error', text: error.message })
      return
    }

    setEnquiryStatus({
      type: 'success',
      text: isPreviewOnly
        ? 'Purchase enquiry recorded in Local Preview Mode (not saved to a live database). Open Inbox to test the conversation thread.'
        : 'Purchase enquiry sent directly to the farmer! Track status and chat in your Inbox.',
    })
    setEnquiry((prev) => ({ ...prev, requested_quantity: '', message: '' }))
  }

  const handleSaveToggle = async () => {
    if (!profile || profile.role !== 'buyer') {
      setEnquiryStatus({
        type: 'error',
        text: 'Sign in as a Buyer (or use Buyer Preview) to save listings.',
      })
      return
    }
    const { saved, error } = await toggleSavedListing(profile.id, listing.id, isSaved)
    if (!error) setIsSaved(saved)
  }

  const handleReportSubmit = async (e) => {
    e.preventDefault()
    if (!profile) {
      setReportNotice('Please sign in first to submit a moderation report.')
      return
    }
    const { error, isPreviewOnly } = await submitReport(
      {
        reported_listing_id: listing.id,
        reported_user_id: listing.farmer_id,
        reason: reportReason,
        details: reportDetails,
      },
      profile
    )
    if (error) {
      setReportNotice(error.message)
      return
    }
    setReportNotice(
      isPreviewOnly
        ? 'Report logged in Local Preview Mode for Admin moderation preview.'
        : 'Report submitted to platform moderators.'
    )
    setReportDetails('')
    setTimeout(() => setShowReportModal(false), 1200)
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="card-surface h-96 animate-pulse bg-slate-100" />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#124B35]">Produce Listing Not Found</h1>
        <Link to="/explore" className="btn-primary px-5 py-2.5 text-sm inline-block">
          Back to Explore Produce
        </Link>
      </div>
    )
  }

  const images = listing.image_urls?.length ? listing.image_urls : ['./images/crop-tomatoes.jpg']
  const isOwnListing = Boolean(profile?.id && listing.farmer_id === profile.id)
  const isBuyerOrGuest = !profile || profile.role === 'buyer'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B45] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore Produce</span>
        </Link>

        <div className="flex items-center gap-2">
          {isBuyerOrGuest && (
            <button
              type="button"
              onClick={handleSaveToggle}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                isSaved
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : 'bg-white border-[#D4E2D4] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save Listing'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Report Listing</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Photos + Full Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface overflow-hidden">
            <div className="h-72 sm:h-96 bg-[#E8F5E9] relative">
              <img
                src={images[selectedImage]}
                alt={listing.crop_name}
                className="w-full h-full object-cover"
              />
              {listing.isDemo && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F4C542] text-[#124B35] text-xs font-bold shadow">
                  Sample Demonstration Listing
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="p-3 flex gap-2 overflow-x-auto bg-[#FAF9F2]">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                      selectedImage === i ? 'border-[#176B45]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#176B45] text-xs font-semibold">
                    {listing.crop_category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    {listing.quality}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35] mt-2">
                  {listing.crop_name}{' '}
                  {listing.crop_variety && (
                    <span className="text-lg font-medium text-slate-600">
                      ({listing.crop_variety})
                    </span>
                  )}
                </h1>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#176B45]">
                  ₹{Number(listing.expected_price).toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-600 font-medium">
                  {listing.price_unit || `per ${listing.quantity_unit}`} •{' '}
                  {listing.price_negotiable ? 'Negotiable' : 'Fixed Expected Price'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                <span className="block text-[11px] text-slate-500">Quantity Available</span>
                <span className="font-bold text-[#124B35] text-sm">
                  {Number(listing.quantity).toLocaleString('en-IN')} {listing.quantity_unit}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                <span className="block text-[11px] text-slate-500">Harvest Date</span>
                <span className="font-bold text-[#124B35] text-sm inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#176B45]" />
                  {listing.harvest_date || 'Harvested'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                <span className="block text-[11px] text-slate-500">Available From</span>
                <span className="font-bold text-[#124B35] text-sm">
                  {listing.available_from || 'Immediately'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                <span className="block text-[11px] text-slate-500">Location</span>
                <span className="font-bold text-[#124B35] text-sm inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#176B45]" />
                  {listing.district}, {listing.state}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-base font-bold text-[#124B35]">Crop Details &amp; Notes</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {listing.description || 'No additional description provided by the farmer.'}
              </p>
            </div>

            {/* Farmer Profile Card (Privacy-Safe) */}
            <div className="p-4 rounded-2xl bg-[#E8F5E9]/50 border border-[#D4E2D4] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#124B35]">
                    Farmer: {listing.farmer_name || 'Registered Grower'}
                  </span>
                  {listing.farmer_verified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#176B45] text-white text-[11px] font-semibold">
                      <BadgeCheck className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 text-[11px] font-medium">
                      Standard Account
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500">
                  {listing.village ? `${listing.village}, ` : ''}
                  {listing.district}
                </span>
              </div>

              {listing.farmer_public_phone ? (
                <p className="text-xs text-[#176B45] font-semibold inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Direct Phone (Consented): {listing.farmer_public_phone}</span>
                </p>
              ) : (
                <p className="text-xs text-slate-600 inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#176B45]" />
                  <span>
                    Personal phone number is kept private. Use the direct purchase enquiry form to
                    connect with the farmer.
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Role-Aware Action Panel */}
        <div className="lg:col-span-5">
          {!isBuyerOrGuest ? (
            <div className="card-surface p-6 sm:p-7 sticky top-24 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
                {isOwnListing
                  ? 'Your Produce Listing'
                  : profile?.role === 'farmer'
                    ? 'Farmer Marketplace Reference'
                    : 'Role-Restricted Action'}
              </span>
              <h2 className="text-xl font-bold text-[#124B35]">
                {isOwnListing
                  ? 'Manage Your Listed Harvest'
                  : profile?.role === 'farmer'
                    ? 'Viewing Market Listing as a Farmer'
                    : 'Purchase Enquiries Are for Buyers'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isOwnListing
                  ? 'You published this produce listing. Edit details, update available quantity, or check buyer offers in your inbox.'
                  : profile?.role === 'farmer'
                    ? 'You are signed in as a Farmer, so buyer purchase-enquiry controls are hidden here. Use this page to check market pricing and crop specifications, or publish your own harvest.'
                    : 'Sending purchase enquiries is reserved for Agricultural Buyer accounts.'}
              </p>

              <div className="flex flex-col gap-2.5 pt-2">
                {isOwnListing ? (
                  <>
                    <Link
                      to={`/farmer/edit/${listing.id}`}
                      className="btn-primary w-full py-3 text-sm text-center"
                    >
                      Edit This Listing
                    </Link>
                    <Link
                      to="/inbox"
                      className="w-full py-3 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold text-center hover:bg-[#E8F5E9]"
                    >
                      View Buyer Enquiries in Inbox
                    </Link>
                  </>
                ) : profile?.role === 'farmer' ? (
                  <>
                    <Link
                      to="/farmer/publish"
                      className="btn-primary w-full py-3 text-sm text-center"
                    >
                      Publish Your Own Produce
                    </Link>
                    <Link
                      to="/farmer/dashboard"
                      className="w-full py-3 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold text-center hover:bg-[#E8F5E9]"
                    >
                      Go to Farmer Dashboard
                    </Link>
                  </>
                ) : (
                  <Link
                    to={profile?.role === 'admin' ? '/admin' : '/logistics'}
                    className="btn-primary w-full py-3 text-sm text-center"
                  >
                    Return to Your Dashboard
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="card-surface p-6 sm:p-7 sticky top-24 space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
                  Direct Farmer Contact
                </span>
                <h2 className="text-xl font-bold text-[#124B35] mt-0.5">Send Purchase Enquiry</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Submit your required quantity and proposed price directly to the farmer. Submitting
                  an enquiry does not finalize a sale until both parties agree.
                </p>
              </div>

            {enquiryStatus.text && (
              <div
                className={`p-3.5 rounded-xl text-sm flex items-start gap-2 ${
                  enquiryStatus.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border border-rose-200 text-rose-800'
                }`}
              >
                {enquiryStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1.5">
                  <p>{enquiryStatus.text}</p>
                  {enquiryStatus.type === 'success' && (
                    <Link
                      to="/inbox"
                      className="inline-block text-xs font-bold text-[#176B45] underline"
                    >
                      Go to Inbox &amp; Conversation →
                    </Link>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleEnquirySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Buyer Name / Business *
                </label>
                <input
                  type="text"
                  required
                  value={enquiry.buyer_name}
                  onChange={(e) => setEnquiry({ ...enquiry, buyer_name: e.target.value })}
                  placeholder="Your name or company"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Buyer Type *
                </label>
                <select
                  value={enquiry.buyer_type}
                  onChange={(e) => setEnquiry({ ...enquiry, buyer_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
                >
                  {BUYER_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Required Qty ({listing.quantity_unit}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={enquiry.requested_quantity}
                    onChange={(e) =>
                      setEnquiry({ ...enquiry, requested_quantity: e.target.value })
                    }
                    placeholder={`Max ${listing.quantity}`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Proposed Price (₹/{listing.quantity_unit}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={enquiry.proposed_price}
                    onChange={(e) => setEnquiry({ ...enquiry, proposed_price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                  />
                </div>
              </div>

              {Number(enquiry.requested_quantity) > 0 && Number(enquiry.proposed_price) > 0 && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#E8F5E9]/70 border border-[#176B45]/15 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#124B35]">Estimated Offer Total</span>
                  <span className="font-extrabold text-sm text-[#176B45] tabular-nums">
                    ₹
                    {(
                      Number(enquiry.requested_quantity) * Number(enquiry.proposed_price)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Preference
                </label>
                <select
                  value={enquiry.contact_preference}
                  onChange={(e) => setEnquiry({ ...enquiry, contact_preference: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
                >
                  <option value="in_app">In-App Direct Chat (Recommended)</option>
                  <option value="phone_after_accept">Phone Callback After Offer Review</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message to Farmer *
                </label>
                <textarea
                  rows={3}
                  required
                  value={enquiry.message}
                  onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                  placeholder="Share pickup date, packaging preference, or inspection questions..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {!isAuthenticated && !isPreviewMode
                    ? 'Sign In to Send Purchase Enquiry'
                    : submitting
                      ? 'Sending Enquiry...'
                      : 'Send Purchase Enquiry'}
                </span>
              </button>
            </form>

            <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2] flex items-start gap-2 text-[11px] text-slate-600">
              <ShieldAlert className="w-4 h-4 text-[#176B45] shrink-0 mt-0.5" />
              <span>
                AgriRoute facilitates direct communication. Always verify produce quality and payment
                terms directly before dispatch.
              </span>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-[#124B35]">Report Produce Listing</h3>
            {reportNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 text-xs">
                {reportNotice}
              </div>
            )}
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm bg-white"
                >
                  <option>Misleading price or quantity</option>
                  <option>Inappropriate or unrelated photos</option>
                  <option>Suspected spam or duplicate listing</option>
                  <option>Other safety concern</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Additional Details</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe what seems wrong..."
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-sm cursor-pointer">
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
