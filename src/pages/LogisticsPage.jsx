import { useState, useEffect } from 'react'
import { Truck, Warehouse, MapPin, CheckCircle2, AlertCircle, Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  fetchTransportProviders,
  createTransportProvider,
  createTransportEnquiry,
  fetchStorageFacilities,
  createStorageFacility,
  createStorageEnquiry,
} from '../services/marketplaceService'

export default function LogisticsPage() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('transport')

  const [providers, setProviders] = useState([])
  const [facilities, setFacilities] = useState([])
  const [isDemoTr, setIsDemoTr] = useState(false)
  const [isDemoSt, setIsDemoSt] = useState(false)

  const [selectedProvider, setSelectedProvider] = useState(null)
  const [selectedFacility, setSelectedFacility] = useState(null)

  const [trEnquiry, setTrEnquiry] = useState({
    pickup_location: '',
    destination: '',
    produce_name: '',
    quantity: '',
    preferred_date: '',
    notes: '',
  })

  const [stEnquiry, setStEnquiry] = useState({
    produce_name: '',
    quantity: '',
    duration_days: '30',
    preferred_start_date: '',
    notes: '',
  })

  const [newTrForm, setNewTrForm] = useState({
    provider_name: profile?.business_name || '',
    vehicle_type: '',
    capacity: '',
    service_area: '',
    indicative_price: '',
  })

  const [newStForm, setNewStForm] = useState({
    facility_name: profile?.business_name || '',
    location: '',
    storage_type: '',
    capacity: '',
    suitable_crops: '',
    indicative_charges: '',
  })

  const [notice, setNotice] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchTransportProviders().then(({ providers: list, isDemoFallback }) => {
      setProviders(list)
      setIsDemoTr(isDemoFallback)
    })
    fetchStorageFacilities().then(({ facilities: list, isDemoFallback }) => {
      setFacilities(list)
      setIsDemoSt(isDemoFallback)
    })
  }, [])

  const handleTransportEnquiry = async (e) => {
    e.preventDefault()
    setNotice({ type: '', text: '' })
    const { error, isPreviewOnly } = await createTransportEnquiry(
      { ...trEnquiry, provider_record_id: selectedProvider?.id || null },
      profile
    )
    if (error) {
      setNotice({ type: 'error', text: error.message })
      return
    }
    setSelectedProvider(null)
    setTrEnquiry({
      pickup_location: '',
      destination: '',
      produce_name: '',
      quantity: '',
      preferred_date: '',
      notes: '',
    })
    setNotice({
      type: 'success',
      text: isPreviewOnly
        ? 'Transport enquiry saved in Local Preview Mode.'
        : 'Transportation enquiry sent successfully!',
    })
  }

  const handleStorageEnquiry = async (e) => {
    e.preventDefault()
    setNotice({ type: '', text: '' })
    const { error, isPreviewOnly } = await createStorageEnquiry(
      { ...stEnquiry, facility_id: selectedFacility?.id || null },
      profile
    )
    if (error) {
      setNotice({ type: 'error', text: error.message })
      return
    }
    setSelectedFacility(null)
    setStEnquiry({
      produce_name: '',
      quantity: '',
      duration_days: '30',
      preferred_start_date: '',
      notes: '',
    })
    setNotice({
      type: 'success',
      text: isPreviewOnly
        ? 'Storage enquiry saved in Local Preview Mode.'
        : 'Storage enquiry submitted successfully!',
    })
  }

  const handleCreateTransport = async (e) => {
    e.preventDefault()
    const { data, error } = await createTransportProvider(newTrForm, profile)
    if (error) setNotice({ type: 'error', text: error.message })
    else {
      setProviders((p) => [data, ...p])
      setNewTrForm({
        provider_name: '',
        vehicle_type: '',
        capacity: '',
        service_area: '',
        indicative_price: '',
      })
      setNotice({ type: 'success', text: 'Transportation service listed.' })
    }
  }

  const handleCreateStorage = async (e) => {
    e.preventDefault()
    const { data, error } = await createStorageFacility(newStForm, profile)
    if (error) setNotice({ type: 'error', text: error.message })
    else {
      setFacilities((f) => [data, ...f])
      setNewStForm({
        facility_name: '',
        location: '',
        storage_type: '',
        capacity: '',
        suitable_crops: '',
        indicative_charges: '',
      })
      setNotice({ type: 'success', text: 'Storage facility listed.' })
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
            Post-Harvest Logistics Discovery
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
            Transportation &amp; Storage Facilities
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Explore farm-to-market vehicle carriers and cold/dry storage options. Demonstration
            entries are clearly labeled separately from live provider records.
          </p>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-[#D4E2D4]">
          <button
            type="button"
            onClick={() => setTab('transport')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'transport' ? 'bg-[#176B45] text-white' : 'text-slate-700'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Transportation</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('storage')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'storage' ? 'bg-[#176B45] text-white' : 'text-slate-700'
            }`}
          >
            <Warehouse className="w-4 h-4" />
            <span>Storage</span>
          </button>
        </div>
      </div>

      {notice.text && (
        <div
          className={`p-3.5 rounded-xl text-sm flex items-start gap-2 ${
            notice.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {tab === 'transport' ? (
        <div className="space-y-6">
          {isDemoTr && (
            <div className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] inline-block">
              Showing Sample Demonstration Transport Directory Entries
            </div>
          )}

          {profile?.role === 'transport_provider' && (
            <form onSubmit={handleCreateTransport} className="card-surface p-6 space-y-4">
              <h2 className="text-base font-bold text-[#124B35] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#176B45]" />
                <span>Add Your Transportation Service</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={newTrForm.provider_name}
                  onChange={(e) => setNewTrForm({ ...newTrForm, provider_name: e.target.value })}
                  placeholder="Provider / Fleet Name"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newTrForm.vehicle_type}
                  onChange={(e) => setNewTrForm({ ...newTrForm, vehicle_type: e.target.value })}
                  placeholder="Vehicle Type (e.g. Bolero Pickup)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newTrForm.capacity}
                  onChange={(e) => setNewTrForm({ ...newTrForm, capacity: e.target.value })}
                  placeholder="Capacity (e.g. 2 Tons)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newTrForm.service_area}
                  onChange={(e) => setNewTrForm({ ...newTrForm, service_area: e.target.value })}
                  placeholder="Service Districts"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newTrForm.indicative_price}
                  onChange={(e) => setNewTrForm({ ...newTrForm, indicative_price: e.target.value })}
                  placeholder="Indicative Charge (e.g. ₹22/km)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <button type="submit" className="btn-primary px-4 py-2 text-sm cursor-pointer">
                  Publish Vehicle
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {providers.map((p) => (
              <div key={p.id} className="card-surface p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#124B35]">{p.provider_name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F5E9] text-[#176B45] capitalize">
                      {p.status}
                    </span>
                  </div>
                  {p.isDemo && (
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Demonstration Sample
                    </span>
                  )}
                  <p className="text-sm font-semibold text-[#176B45]">{p.vehicle_type}</p>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <strong>Capacity:</strong> {p.capacity}
                    </p>
                    <p className="inline-flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                      <span>{p.service_area}</span>
                    </p>
                    <p>
                      <strong>Indicative Charges:</strong> {p.indicative_price}
                    </p>
                    {p.notes && <p className="text-slate-500 pt-1">{p.notes}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProvider(p)}
                  className="btn-primary w-full py-2.5 text-xs cursor-pointer"
                >
                  Request Transport Enquiry
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {isDemoSt && (
            <div className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] inline-block">
              Showing Sample Demonstration Storage Facilities (Confirm Actual Availability via Enquiry)
            </div>
          )}

          {profile?.role === 'storage_provider' && (
            <form onSubmit={handleCreateStorage} className="card-surface p-6 space-y-4">
              <h2 className="text-base font-bold text-[#124B35] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#176B45]" />
                <span>Add Your Storage Facility</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={newStForm.facility_name}
                  onChange={(e) => setNewStForm({ ...newStForm, facility_name: e.target.value })}
                  placeholder="Facility Name"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newStForm.location}
                  onChange={(e) => setNewStForm({ ...newStForm, location: e.target.value })}
                  placeholder="Location / District"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newStForm.storage_type}
                  onChange={(e) => setNewStForm({ ...newStForm, storage_type: e.target.value })}
                  placeholder="Storage Type (Cold / Dry)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newStForm.capacity}
                  onChange={(e) => setNewStForm({ ...newStForm, capacity: e.target.value })}
                  placeholder="Capacity (e.g. 1,000 MT)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newStForm.suitable_crops}
                  onChange={(e) => setNewStForm({ ...newStForm, suitable_crops: e.target.value })}
                  placeholder="Suitable Crops"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={newStForm.indicative_charges}
                  onChange={(e) =>
                    setNewStForm({ ...newStForm, indicative_charges: e.target.value })
                  }
                  placeholder="Indicative Charges (₹/kg/month)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-5 py-2 text-sm cursor-pointer">
                Publish Storage Facility
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {facilities.map((f) => (
              <div key={f.id} className="card-surface p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#124B35]">{f.facility_name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F5E9] text-[#176B45] capitalize">
                      {f.status}
                    </span>
                  </div>
                  {f.isDemo && (
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      Demonstration Sample
                    </span>
                  )}
                  <p className="text-sm font-semibold text-[#176B45]">{f.storage_type}</p>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="inline-flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                      <span>{f.location}</span>
                    </p>
                    <p>
                      <strong>Capacity:</strong> {f.capacity}
                    </p>
                    <p>
                      <strong>Suitable Crops:</strong> {f.suitable_crops}
                    </p>
                    <p>
                      <strong>Indicative Charges:</strong> {f.indicative_charges}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFacility(f)}
                  className="btn-primary w-full py-2.5 text-xs cursor-pointer"
                >
                  Enquire About Storage
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transport Enquiry Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#124B35]">
              Transport Enquiry — {selectedProvider.provider_name}
            </h3>
            <form onSubmit={handleTransportEnquiry} className="space-y-3">
              <input
                required
                value={trEnquiry.pickup_location}
                onChange={(e) => setTrEnquiry({ ...trEnquiry, pickup_location: e.target.value })}
                placeholder="Pickup Location (Village / District) *"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <input
                required
                value={trEnquiry.destination}
                onChange={(e) => setTrEnquiry({ ...trEnquiry, destination: e.target.value })}
                placeholder="Destination City / Buyer Warehouse *"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={trEnquiry.produce_name}
                  onChange={(e) => setTrEnquiry({ ...trEnquiry, produce_name: e.target.value })}
                  placeholder="Produce (e.g. Tomato) *"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  required
                  value={trEnquiry.quantity}
                  onChange={(e) => setTrEnquiry({ ...trEnquiry, quantity: e.target.value })}
                  placeholder="Quantity (e.g. 2 Tons) *"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Pickup Date *</label>
                <input
                  type="date"
                  required
                  value={trEnquiry.preferred_date}
                  onChange={(e) => setTrEnquiry({ ...trEnquiry, preferred_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProvider(null)}
                  className="px-4 py-2 rounded-xl border text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-sm cursor-pointer">
                  Submit Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Storage Enquiry Modal */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#124B35]">
              Storage Enquiry — {selectedFacility.facility_name}
            </h3>
            <form onSubmit={handleStorageEnquiry} className="space-y-3">
              <input
                required
                value={stEnquiry.produce_name}
                onChange={(e) => setStEnquiry({ ...stEnquiry, produce_name: e.target.value })}
                placeholder="Produce to Store (e.g. Onion) *"
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={stEnquiry.quantity}
                  onChange={(e) => setStEnquiry({ ...stEnquiry, quantity: e.target.value })}
                  placeholder="Quantity (e.g. 50 Quintals) *"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
                <input
                  type="number"
                  min="1"
                  value={stEnquiry.duration_days}
                  onChange={(e) => setStEnquiry({ ...stEnquiry, duration_days: e.target.value })}
                  placeholder="Duration (Days)"
                  className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Start Date</label>
                <input
                  type="date"
                  value={stEnquiry.preferred_start_date}
                  onChange={(e) =>
                    setStEnquiry({ ...stEnquiry, preferred_start_date: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={stEnquiry.notes}
                onChange={(e) => setStEnquiry({ ...stEnquiry, notes: e.target.value })}
                placeholder="Packaging or temperature requirements..."
                className="w-full px-3 py-2 rounded-xl border border-[#D4E2D4] text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedFacility(null)}
                  className="px-4 py-2 rounded-xl border text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-sm cursor-pointer">
                  Submit Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
