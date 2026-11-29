import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, RotateCcw, Sprout } from 'lucide-react'
import {
  CROP_CATEGORIES,
  INDIAN_STATES,
  QUALITY_GRADES,
  SAMPLE_DISTRICTS,
} from '../data/demoData'
import {
  fetchPublishedListings,
  fetchSavedListingIds,
  toggleSavedListing,
} from '../services/marketplaceService'
import { useAuth } from '../context/AuthContext'
import ProduceCard from '../components/ProduceCard'

const INITIAL_FILTERS = {
  search: '',
  category: '',
  district: '',
  state: '',
  quality: '',
  minQty: '',
  minPrice: '',
  maxPrice: '',
  availableBefore: '',
  sortBy: 'recent',
}

export default function ExploreProducePage() {
  const { profile } = useAuth()
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const [filters, setFilters] = useState({ ...INITIAL_FILTERS, category: initialCategory })
  const [listings, setListings] = useState([])
  const [isDemoFallback, setIsDemoFallback] = useState(false)
  const [savedIds, setSavedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [feedback, setFeedback] = useState('')

  const activeFilterCount = [
    filters.category,
    filters.district,
    filters.state,
    filters.quality,
    filters.minQty,
    filters.minPrice,
    filters.maxPrice,
    filters.availableBefore,
  ].filter(Boolean).length

  const loadListings = useCallback(async () => {
    setLoading(true)
    const { listings: rows, isDemoFallback: demo } = await fetchPublishedListings(filters)
    setListings(rows)
    setIsDemoFallback(demo)
    setLoading(false)
  }, [filters])

  useEffect(() => {
    loadListings()
  }, [loadListings])

  useEffect(() => {
    if (profile?.role === 'buyer') {
      fetchSavedListingIds(profile.id).then(({ ids }) => setSavedIds(ids))
    }
  }, [profile])

  const handleToggleSave = async (listingId) => {
    if (!profile || profile.role !== 'buyer') {
      setFeedback('Sign in as a Buyer (or use Buyer Preview) to save favourite listings.')
      return
    }
    const currentlySaved = savedIds.includes(listingId)
    const { saved, error } = await toggleSavedListing(profile.id, listingId, currentlySaved)
    if (!error) {
      setSavedIds((prev) =>
        saved ? [...prev, listingId] : prev.filter((id) => id !== listingId)
      )
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#176B45]">
            Direct Farmer-to-Buyer Marketplace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35] mt-1">
            Explore Available Agricultural Produce
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Search crops directly from farmers by district, grade, price range, and availability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              isDemoFallback
                ? 'bg-[#FFF8E1] text-[#7A5410] border border-[#F4C542]/70'
                : 'bg-[#E8F5E9] text-[#176B45] border border-[#176B45]/20'
            }`}
          >
            {isDemoFallback ? 'Showing Sample Demonstration Listings' : 'Live Database Listings'}
          </span>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex justify-between items-center">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search crop (Tomato, Onion, Mango), variety, village, or district..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4E2D4] text-sm focus:outline-none focus:ring-2 focus:ring-[#176B45]/30"
            />
          </div>

          <select
            value={filters.sortBy}
            onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
            className="px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white font-medium"
            aria-label="Sort produce listings"
          >
            <option value="recent">Sort: Recently Added</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="qty_desc">Quantity: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold hover:bg-[#E8F5E9] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{showFilters ? 'Hide Filters' : 'Filters'}</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#176B45] text-white text-[11px] font-bold leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Quick Category Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, category: '' }))}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              filters.category === ''
                ? 'bg-[#176B45] text-white border-[#176B45]'
                : 'bg-[#FAF9F2] text-slate-700 border-[#D4E2D4] hover:bg-[#E8F5E9]'
            }`}
          >
            All Crops
          </button>
          {CROP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, category: f.category === cat ? '' : cat }))
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                filters.category === cat
                  ? 'bg-[#176B45] text-white border-[#176B45]'
                  : 'bg-[#FAF9F2] text-slate-700 border-[#D4E2D4] hover:bg-[#E8F5E9]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="pt-4 border-t border-[#E2E8E2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Crop Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm bg-white"
              >
                <option value="">All Categories</option>
                {CROP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
              <input
                list="explore-districts"
                value={filters.district}
                onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}
                placeholder="Any district"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <datalist id="explore-districts">
                {SAMPLE_DISTRICTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
              <select
                value={filters.state}
                onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm bg-white"
              >
                <option value="">All States</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Quality</label>
              <select
                value={filters.quality}
                onChange={(e) => setFilters((f) => ({ ...f, quality: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm bg-white"
              >
                <option value="">Any Quality</option>
                {QUALITY_GRADES.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Min Quantity
              </label>
              <input
                type="number"
                min="0"
                value={filters.minQty}
                onChange={(e) => setFilters((f) => ({ ...f, minQty: e.target.value }))}
                placeholder="e.g. 500"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Min Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                placeholder="e.g. 15"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Max Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                placeholder="e.g. 150"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Available By Date
              </label>
              <input
                type="date"
                value={filters.availableBefore}
                onChange={(e) => setFilters((f) => ({ ...f, availableBefore: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B45] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card-surface h-80 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <Sprout className="w-10 h-10 text-[#176B45] mx-auto" />
          <h3 className="text-lg font-bold text-[#124B35]">No matching produce listings found</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing some filters or adjusting your price/district criteria.
          </p>
          <button
            type="button"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="btn-primary px-5 py-2.5 text-sm cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-slate-500">
            Showing {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <ProduceCard
                key={item.id}
                listing={item}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
