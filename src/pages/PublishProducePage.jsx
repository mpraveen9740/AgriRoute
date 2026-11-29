import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Upload, Save, Send, AlertCircle, CheckCircle2, X } from 'lucide-react'
import {
  CROP_CATEGORIES,
  CROP_EXAMPLES,
  INDIAN_STATES,
  QUALITY_GRADES,
  QUANTITY_UNITS,
  SAMPLE_DISTRICTS,
} from '../data/demoData'
import { useAuth } from '../context/AuthContext'
import {
  createProduceListing,
  fetchListingById,
  updateProduceListing,
} from '../services/marketplaceService'

export default function PublishProducePage() {
  const { id } = useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const { profile } = useAuth()

  const [form, setForm] = useState({
    crop_name: '',
    crop_category: 'Vegetables',
    crop_variety: '',
    quantity: '',
    quantity_unit: 'kg',
    quality: 'Grade A (Fresh Market)',
    harvest_date: '',
    available_from: '',
    expected_price: '',
    price_negotiable: true,
    village: profile?.village || '',
    district: profile?.district || 'Kolar',
    state: profile?.state || 'Karnataka',
    description: '',
  })

  const [existingImages, setExistingImages] = useState([])
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (isEditing) {
      fetchListingById(id).then(({ listing }) => {
        if (listing) {
          setForm({
            crop_name: listing.crop_name || '',
            crop_category: listing.crop_category || 'Vegetables',
            crop_variety: listing.crop_variety || '',
            quantity: String(listing.quantity || ''),
            quantity_unit: listing.quantity_unit || 'kg',
            quality: listing.quality || 'Grade A (Fresh Market)',
            harvest_date: listing.harvest_date || '',
            available_from: listing.available_from || '',
            expected_price: String(listing.expected_price || ''),
            price_negotiable: Boolean(listing.price_negotiable),
            village: listing.village || '',
            district: listing.district || '',
            state: listing.state || 'Karnataka',
            description: listing.description || '',
          })
          setExistingImages(listing.image_urls || [])
        }
      })
    }
  }, [id, isEditing])

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    const previews = files.map((f) => URL.createObjectURL(f))
    setImageFiles((prev) => [...prev, ...files])
    setImagePreviews((prev) => [...prev, ...previews])
  }

  const removeNewImage = (index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
    setImagePreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index))
  }

  const submitForm = async (targetStatus) => {
    setError('')
    setSuccess('')

    if (!form.crop_name.trim() || !form.quantity || !form.expected_price || !form.district.trim()) {
      setError('Please fill in Crop Name, Quantity, Expected Price, and District.')
      return
    }
    if (Number(form.quantity) <= 0 || Number(form.expected_price) <= 0) {
      setError('Quantity and Expected Price must be greater than zero.')
      return
    }

    setSubmitting(true)
    if (isEditing) {
      const { error: updateErr, isPreviewOnly } = await updateProduceListing(
        id,
        {
          ...form,
          quantity: Number(form.quantity),
          expected_price: Number(form.expected_price),
          price_unit: `per ${form.quantity_unit}`,
          location: [form.village, form.district, form.state].filter(Boolean).join(', '),
          image_urls: existingImages,
          status: targetStatus,
        },
        imageFiles,
        profile?.id
      )
      setSubmitting(false)
      if (updateErr) {
        setError(updateErr.message)
        return
      }
      setSuccess(
        isPreviewOnly
          ? 'Listing updated in Local Preview Mode (not saved to a live database).'
          : 'Produce listing updated successfully!'
      )
      setTimeout(() => navigate('/farmer/my-produce'), 900)
      return
    }

    const { error: createErr, isPreviewOnly } = await createProduceListing(
      { ...form, status: targetStatus, existingImages },
      imageFiles,
      profile
    )
    setSubmitting(false)

    if (createErr) {
      setError(createErr.message)
      return
    }

    setSuccess(
      isPreviewOnly
        ? `Listing ${targetStatus === 'draft' ? 'saved as draft' : 'published'} in Local Preview Mode (not persisted to Supabase).`
        : `Listing ${targetStatus === 'draft' ? 'saved as draft' : 'published'} successfully!`
    )
    setTimeout(() => navigate('/farmer/my-produce'), 1000)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
          Farmer Listing Studio
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
          {isEditing ? 'Edit Agricultural Produce Listing' : 'Publish Agricultural Produce'}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Simple fields with quick crop selection so buyers can clearly understand your harvest.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitForm('published')
        }}
        className="card-surface p-6 sm:p-8 space-y-6"
      >
        {/* Quick Crop Chips */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#124B35]">
            1. Crop Name * (Tap a common crop or type below)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {CROP_EXAMPLES.map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    crop_name: crop === 'Other' ? '' : crop,
                  }))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  form.crop_name === crop
                    ? 'bg-[#176B45] text-white border-[#176B45]'
                    : 'bg-[#FAF9F2] text-slate-700 border-[#D4E2D4] hover:bg-[#E8F5E9]'
                }`}
              >
                {crop}
              </button>
            ))}
          </div>
          <input
            type="text"
            required
            value={form.crop_name}
            onChange={(e) => setForm({ ...form, crop_name: e.target.value })}
            placeholder="Enter crop name (e.g. Tomato, Onion, Turmeric)"
            className="w-full px-4 py-2.5 rounded-xl border border-[#D4E2D4] text-sm mt-2"
          />
        </div>

        {/* Category & Variety */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">2. Crop Category *</label>
            <select
              value={form.crop_category}
              onChange={(e) => setForm({ ...form, crop_category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
            >
              {CROP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">3. Crop Variety</label>
            <input
              type="text"
              value={form.crop_variety}
              onChange={(e) => setForm({ ...form, crop_variety: e.target.value })}
              placeholder="e.g. Nandi Hybrid, Byadgi Dabbi, Sona Masoori"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
        </div>

        {/* Quantity, Unit, Quality */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">4. Produce Quantity *</label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              placeholder="e.g. 2500"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">5. Quantity Unit *</label>
            <select
              value={form.quantity_unit}
              onChange={(e) => setForm({ ...form, quantity_unit: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
            >
              {QUANTITY_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">6. Crop Quality / Grade *</label>
            <select
              value={form.quality}
              onChange={(e) => setForm({ ...form, quality: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
            >
              {QUALITY_GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dates & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">7. Expected Harvest Date</label>
            <input
              type="date"
              value={form.harvest_date}
              onChange={(e) => setForm({ ...form, harvest_date: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">8. Available From Date</label>
            <input
              type="date"
              value={form.available_from}
              onChange={(e) => setForm({ ...form, available_from: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">
              9. Expected Price (₹/{form.quantity_unit}) *
            </label>
            <input
              type="number"
              min="1"
              step="0.5"
              required
              value={form.expected_price}
              onChange={(e) => setForm({ ...form, expected_price: e.target.value })}
              placeholder="e.g. 24"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">10. Price Negotiable?</label>
            <select
              value={form.price_negotiable ? 'yes' : 'no'}
              onChange={(e) => setForm({ ...form, price_negotiable: e.target.value === 'yes' })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
            >
              <option value="yes">Yes — Open to Offers</option>
              <option value="no">No — Fixed Expected Price</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">11. Village</label>
            <input
              type="text"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              placeholder="e.g. Malur"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">12. District *</label>
            <input
              list="publish-districts"
              required
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              placeholder="e.g. Kolar"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
            <datalist id="publish-districts">
              {SAMPLE_DISTRICTS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">13. State *</label>
            <select
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold mb-1">
            14. Description (Packaging, moisture, sorting, pickup details)
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe crop freshness, crate/bag packaging, and farm-gate pickup access..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
          />
        </div>

        {/* Crop Photographs */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold">15. Crop Photographs</label>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#176B45]/40 rounded-2xl p-6 bg-[#FAF9F2] hover:bg-[#E8F5E9]/40 transition-colors cursor-pointer">
            <Upload className="w-7 h-7 text-[#176B45] mb-2" />
            <span className="text-sm font-semibold text-[#124B35]">
              Click to upload clear crop photographs
            </span>
            <span className="text-xs text-slate-500 mt-0.5">
              JPG, PNG, or WEBP (uploaded securely to Supabase Storage when configured)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {(existingImages.length > 0 || imagePreviews.length > 0) && (
            <div className="flex flex-wrap gap-3">
              {existingImages.map((src, i) => (
                <div key={src + i} className="relative w-24 h-20 rounded-xl overflow-hidden border">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(i)}
                    className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {imagePreviews.map((src, i) => (
                <div key={src} className="relative w-24 h-20 rounded-xl overflow-hidden border">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#E2E8E2]">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitForm('draft')}
            className="px-5 py-3 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#E8F5E9] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save as Draft</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Saving...' : isEditing ? 'Update Listing' : 'Publish Produce'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
