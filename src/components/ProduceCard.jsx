import { Link } from 'react-router-dom'
import { MapPin, Calendar, Heart, BadgeCheck, User, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function ProduceCard({ listing, isSaved = false, onToggleSave }) {
  const { profile } = useAuth()
  const isOwnListing = Boolean(profile?.id && listing.farmer_id === profile.id)
  const canUseBuyerActions = !profile || profile.role === 'buyer'
  const ctaLabel = isOwnListing
    ? 'Manage Listing'
    : canUseBuyerActions
      ? 'Contact Farmer'
      : 'View Details'
  const ctaLink = isOwnListing ? `/farmer/edit/${listing.id}` : `/produce/${listing.id}`

  const imageSrc = listing.image_urls?.[0] || './images/crop-tomatoes.jpg'
  const postedDate = listing.created_at
    ? new Date(listing.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Recent'

  return (
    <article className="card-interactive overflow-hidden flex flex-col group">
      <div className="relative h-52 bg-[#E8F5E9] overflow-hidden">
        <img
          src={imageSrc}
          alt={`${listing.crop_name} ${listing.crop_variety || ''}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-xs text-[#124B35] shadow-sm">
            {listing.crop_category}
          </span>
          {listing.isDemo && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F4C542] text-[#124B35] shadow-sm">
              Sample Listing
            </span>
          )}
        </div>

        {onToggleSave && canUseBuyerActions && (
          <button
            type="button"
            onClick={() => onToggleSave(listing.id)}
            aria-label={isSaved ? 'Remove from saved listings' : 'Save listing'}
            className={`absolute top-3.5 right-3.5 p-2 rounded-full shadow-sm transition-all cursor-pointer ${
              isSaved
                ? 'bg-rose-500 text-white scale-105'
                : 'bg-white/95 text-[#263238] hover:text-rose-600 hover:scale-105'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        )}

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-white/95 drop-shadow-xs truncate">
            <MapPin className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
            <span className="truncate">
              {listing.location || `${listing.district}, ${listing.state}`}
            </span>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#124B35]/90 backdrop-blur-xs text-white text-[11px] font-semibold shrink-0">
            {listing.quality}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#124B35] leading-snug group-hover:text-[#176B45] transition-colors">
                {listing.crop_name}
              </h3>
              {listing.crop_variety && (
                <p className="text-xs text-slate-500 font-medium mt-0.5">{listing.crop_variety}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-extrabold text-[#176B45] tabular-nums leading-none">
                ₹{Number(listing.expected_price).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {listing.price_unit || `per ${listing.quantity_unit}`} •{' '}
                <span className={listing.price_negotiable ? 'text-[#176B45] font-semibold' : ''}>
                  {listing.price_negotiable ? 'Negotiable' : 'Fixed Price'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-700">
            <div className="bg-[#FAF9F2] rounded-xl px-3 py-2 border border-[#E2E8E2]/80">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Available Qty
              </span>
              <span className="font-bold text-[#124B35] tabular-nums">
                {Number(listing.quantity).toLocaleString('en-IN')} {listing.quantity_unit}
              </span>
            </div>
            <div className="bg-[#FAF9F2] rounded-xl px-3 py-2 border border-[#E2E8E2]/80">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Available From
              </span>
              <span className="font-bold text-[#124B35] inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#176B45]" />
                {listing.available_from || listing.harvest_date || 'Ready Now'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#263238]">
              <span className="w-5 h-5 rounded-full bg-[#E8F5E9] text-[#176B45] flex items-center justify-center">
                <User className="w-3 h-3" />
              </span>
              <span className="truncate max-w-[140px]">{listing.farmer_name || 'Farmer'}</span>
              {listing.farmer_verified && (
                <BadgeCheck className="w-3.5 h-3.5 text-[#176B45]" title="Verified Account" />
              )}
            </span>
            <span className="text-[11px]">Listed {postedDate}</span>
          </div>
        </div>

        <Link
          to={ctaLink}
          className="btn-primary w-full py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </article>
  )
}
