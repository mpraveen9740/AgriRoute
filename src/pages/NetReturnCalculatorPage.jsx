import { useState } from 'react'
import { Calculator, Plus, Trash2 } from 'lucide-react'
import { CROP_EXAMPLES } from '../data/demoData'

export default function NetReturnCalculatorPage() {
  const [crop, setCrop] = useState('Tomato')
  const [quantity, setQuantity] = useState('2000')
  const [sellingPrice, setSellingPrice] = useState('25')
  const [transportCost, setTransportCost] = useState('3500')
  const [loadingCost, setLoadingCost] = useState('1200')
  const [packagingCost, setPackagingCost] = useState('1800')
  const [otherCost, setOtherCost] = useState('500')

  const [offers, setOffers] = useState([
    { id: 1, buyerName: 'Buyer Offer A (Farm-Gate Pickup)', price: '23', transport: '0', other: '1200' },
    { id: 2, buyerName: 'Buyer Offer B (City Wholesale Delivery)', price: '26', transport: '4200', other: '1800' },
  ])

  const qty = Math.max(0, Number(quantity) || 0)
  const price = Math.max(0, Number(sellingPrice) || 0)
  const totalExpenses =
    (Number(transportCost) || 0) +
    (Number(loadingCost) || 0) +
    (Number(packagingCost) || 0) +
    (Number(otherCost) || 0)

  const grossRevenue = qty * price
  const netReturn = grossRevenue - totalExpenses
  const netPerKg = qty > 0 ? netReturn / qty : 0

  const addOffer = () => {
    setOffers((prev) => [
      ...prev,
      {
        id: Date.now(),
        buyerName: `Buyer Offer ${String.fromCharCode(65 + prev.length)}`,
        price: String(price),
        transport: '2000',
        other: '1000',
      },
    ])
  }

  const updateOffer = (id, field, val) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, [field]: val } : o)))
  }

  const removeOffer = (id) => {
    setOffers((prev) => prev.filter((o) => o.id !== id))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
          Farmer Financial Planning Tool
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
          Smart Net Return Calculator
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Estimate your actual take-home earnings after transport, loading, packaging, and other
          expenses—and compare multiple buyer offers side-by-side.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#124B35] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#176B45]" />
            <span>Harvest &amp; Expense Inputs</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Crop</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
              >
                {CROP_EXAMPLES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Produce Quantity (kg)</label>
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Expected Price (₹ / kg)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Transportation Expenses (₹)
              </label>
              <input
                type="number"
                min="0"
                value={transportCost}
                onChange={(e) => setTransportCost(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Loading &amp; Unloading Expenses (₹)
              </label>
              <input
                type="number"
                min="0"
                value={loadingCost}
                onChange={(e) => setLoadingCost(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Packaging Expenses (₹)</label>
              <input
                type="number"
                min="0"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Other Expenses (₹)</label>
              <input
                type="number"
                min="0"
                value={otherCost}
                onChange={(e) => setOtherCost(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
              />
            </div>
          </div>
        </div>

        {/* Live Summary */}
        <div className="lg:col-span-5 card-surface p-6 bg-gradient-to-br from-[#176B45] to-[#124B35] text-white space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F4C542]">
              Live Calculation ({crop})
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white/10">
                <span className="block text-xs text-emerald-100">Gross Revenue</span>
                <span className="text-xl font-extrabold">
                  ₹{grossRevenue.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white/10">
                <span className="block text-xs text-emerald-100">Total Expenses</span>
                <span className="text-xl font-extrabold text-[#F4C542]">
                  − ₹{totalExpenses.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white text-[#124B35] space-y-1">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#176B45]">
                Estimated Net Return
              </span>
              <div className="text-3xl font-extrabold">
                ₹{netReturn.toLocaleString('en-IN')}
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Estimated Net Return per kg:{' '}
                <span className="text-[#176B45] font-bold">₹{netPerKg.toFixed(2)} / kg</span>
              </p>
            </div>
          </div>

          <p className="text-[11px] text-emerald-100/90">
            Formula: Gross Revenue (Quantity × Selling Price) − Total Expenses = Estimated Net
            Return.
          </p>
        </div>
      </div>

      {/* Buyer Offers Comparison */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#124B35]">
              Compare Different Buyer Offers ({qty.toLocaleString('en-IN')} kg)
            </h2>
            <p className="text-xs text-slate-600">
              A lower farm-gate offer with zero transport cost can sometimes yield a higher net
              return than a higher distant offer.
            </p>
          </div>
          <button
            type="button"
            onClick={addOffer}
            className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Buyer Offer</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers.map((offer) => {
            const offerGross = qty * (Number(offer.price) || 0)
            const offerExpenses = (Number(offer.transport) || 0) + (Number(offer.other) || 0)
            const offerNet = offerGross - offerExpenses
            const offerNetPerKg = qty > 0 ? offerNet / qty : 0

            return (
              <div
                key={offer.id}
                className="p-4 rounded-2xl border border-[#D4E2D4] bg-[#FAF9F2] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={offer.buyerName}
                    onChange={(e) => updateOffer(offer.id, 'buyerName', e.target.value)}
                    className="font-bold text-sm text-[#124B35] bg-transparent border-b border-transparent focus:border-[#176B45] focus:outline-none flex-1"
                  />
                  {offers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeOffer(offer.id)}
                      className="text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-500">Price (₹/kg)</label>
                    <input
                      type="number"
                      min="0"
                      value={offer.price}
                      onChange={(e) => updateOffer(offer.id, 'price', e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#D4E2D4] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500">Transport (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={offer.transport}
                      onChange={(e) => updateOffer(offer.id, 'transport', e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#D4E2D4] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500">Other (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={offer.other}
                      onChange={(e) => updateOffer(offer.id, 'other', e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#D4E2D4] bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8E2] flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] text-slate-500">Est. Net Return</span>
                    <span className="font-extrabold text-base text-[#176B45]">
                      ₹{offerNet.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8F5E9] text-[#124B35]">
                    ₹{offerNetPerKg.toFixed(2)}/kg
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
