import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Info, TrendingUp } from 'lucide-react'
import { DEMO_MARKET_PRICES } from '../data/demoData'

export default function MarketIntelligencePage() {
  const [selectedCrop, setSelectedCrop] = useState(DEMO_MARKET_PRICES[0].crop)
  const [districtFilter, setDistrictFilter] = useState('')

  const cropData = useMemo(
    () => DEMO_MARKET_PRICES.find((c) => c.crop === selectedCrop) || DEMO_MARKET_PRICES[0],
    [selectedCrop]
  )

  const filteredMarkets = useMemo(() => {
    if (!districtFilter) return cropData.markets
    return cropData.markets.filter((m) =>
      m.district.toLowerCase().includes(districtFilter.toLowerCase())
    )
  }, [cropData, districtFilter])

  const seriesKeys = useMemo(() => {
    if (!cropData.history?.length) return []
    return Object.keys(cropData.history[0]).filter((k) => k !== 'day')
  }, [cropData])

  const colors = ['#176B45', '#F4C542', '#0284C7']

  const avgModal =
    filteredMarkets.length > 0
      ? Math.round(
          filteredMarkets.reduce((sum, m) => sum + m.modal, 0) / filteredMarkets.length
        )
      : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Mandatory Transparency Banner */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
          Price Transparency &amp; Market Intelligence
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
          Crop &amp; Market Reference Explorer
        </h1>

        <div className="p-4 rounded-2xl bg-[#FFF8E1] border border-[#F4C542]/70 flex items-start gap-3 text-xs sm:text-sm text-[#6D4C1D]">
          <Info className="w-5 h-5 shrink-0 mt-0.5 text-[#B7791F]" />
          <div className="space-y-1">
            <p>
              <strong>Demonstration Reference Data (Not Live Mandi Feed):</strong> Live external
              APMC/eNAM market feeds are not connected in this deployment. All prices below are
              labeled demonstration values for planning and comparison only.
            </p>
            <p className="text-xs">
              Source: {cropData.source} • Last Updated: {cropData.lastUpdated}. AgriRoute does not
              guarantee that any displayed price reflects live market rates or the highest selling
              price available.
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card-surface p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Select Crop</label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white font-semibold"
          >
            {DEMO_MARKET_PRICES.map((item) => (
              <option key={item.crop} value={item.crop}>
                {item.crop} ({item.unit})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Filter by District
          </label>
          <input
            type="text"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder="e.g. Kolar, Belagavi, Mysuru"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
          />
        </div>
      </div>

      {/* Reference Modal Summary */}
      <div className="card-surface p-5 flex items-center gap-3 bg-[#E8F5E9]/50">
        <div className="w-11 h-11 rounded-xl bg-[#176B45] text-white flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-600 font-semibold">
            Reference Modal Average ({selectedCrop} — Demonstration Data)
          </p>
          <p className="text-xl font-extrabold text-[#124B35]">₹{avgModal} / kg</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#124B35]">
              Reference Price Trend (Demonstration)
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              Demo Data
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cropData.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E2" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                {seriesKeys.map((key, idx) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={key.charAt(0).toUpperCase() + key.slice(1)}
                    stroke={colors[idx % colors.length]}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#124B35]">
              Market-Wise Price Comparison (₹/kg)
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              Demo Data
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredMarkets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E2" />
                <XAxis dataKey="district" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="min" name="Min ₹/kg" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="modal" name="Modal ₹/kg" fill="#176B45" radius={[4, 4, 0, 0]} />
                <Bar dataKey="max" name="Max ₹/kg" fill="#F4C542" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card-surface p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-[#E2E8E2] text-xs uppercase text-slate-500">
              <th className="py-2.5 pr-4">Market Reference</th>
              <th className="py-2.5 pr-4">District</th>
              <th className="py-2.5 pr-4">Min ({cropData.unit})</th>
              <th className="py-2.5 pr-4">Modal ({cropData.unit})</th>
              <th className="py-2.5">Max ({cropData.unit})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredMarkets.map((m) => (
              <tr key={m.market}>
                <td className="py-3 pr-4 font-semibold text-[#124B35]">{m.market}</td>
                <td className="py-3 pr-4">{m.district}</td>
                <td className="py-3 pr-4">₹{m.min}</td>
                <td className="py-3 pr-4 font-bold text-[#176B45]">₹{m.modal}</td>
                <td className="py-3">₹{m.max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
