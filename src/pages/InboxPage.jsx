import { useState, useEffect, useCallback } from 'react'
import {
  Send,
  CheckCircle2,
  XCircle,
  Handshake,
  Clock,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ENQUIRY_STATUSES } from '../data/demoData'
import {
  fetchEnquiriesForUser,
  fetchMessagesForEnquiry,
  sendMessage,
  updateEnquiryStatus,
  confirmSaleExplicitly,
} from '../services/marketplaceService'

export default function InboxPage() {
  const { profile } = useAuth()
  const [enquiries, setEnquiries] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [msgText, setMsgText] = useState('')
  const [counterPrice, setCounterPrice] = useState('')
  const [responseNote, setResponseNote] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const role = profile?.role === 'farmer' ? 'farmer' : 'buyer'

  const loadEnquiries = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    const { enquiries: rows } = await fetchEnquiriesForUser(profile.id, role)
    setEnquiries(rows)
    if (rows.length > 0 && !selectedId) {
      setSelectedId(rows[0].id)
    }
    setLoading(false)
  }, [profile, role, selectedId])

  useEffect(() => {
    loadEnquiries()
  }, [loadEnquiries])

  useEffect(() => {
    if (!selectedId) {
      setMessages([])
      return
    }
    fetchMessagesForEnquiry(selectedId).then(({ messages: msgs }) => {
      setMessages(msgs)
    })
  }, [selectedId])

  const selectedEnquiry = enquiries.find((e) => e.id === selectedId) || null

  const getStatusInfo = (status) =>
    ENQUIRY_STATUSES.find((s) => s.value === status) || {
      label: status,
      color: 'bg-slate-100 text-slate-700',
    }

  const handleStatusUpdate = async (nextStatus, includeCounter = false) => {
    if (!selectedEnquiry) return
    if (includeCounter && (!counterPrice || Number(counterPrice) <= 0)) {
      setNotice('Enter a valid counteroffer price before submitting.')
      return
    }

    const { data, error, isPreviewOnly } = await updateEnquiryStatus(
      selectedEnquiry.id,
      nextStatus,
      {
        counterPrice: includeCounter ? counterPrice : undefined,
        responseNote: responseNote || undefined,
        existingTimeline: selectedEnquiry.timeline,
      }
    )

    if (error) {
      setNotice(error.message)
      return
    }

    setEnquiries((prev) => prev.map((e) => (e.id === selectedEnquiry.id ? { ...e, ...data } : e)))
    setCounterPrice('')
    setResponseNote('')
    setNotice(
      isPreviewOnly
        ? `Updated enquiry to "${nextStatus.replace('_', ' ')}" in Local Preview Mode.`
        : `Enquiry updated to "${nextStatus.replace('_', ' ')}".`
    )
  }

  const handleExplicitConfirmSale = async () => {
    if (!selectedEnquiry || !profile) return
    if (
      !window.confirm(
        'Confirm that both parties agreed on quantity, price, and delivery arrangements and mark this sale as completed?'
      )
    ) {
      return
    }
    const { error, isPreviewOnly } = await confirmSaleExplicitly(selectedEnquiry, profile)
    if (error) {
      setNotice(error.message)
      return
    }
    await loadEnquiries()
    setNotice(
      isPreviewOnly
        ? 'Sale marked completed in Local Preview Mode.'
        : 'Transaction recorded and sale marked completed.'
    )
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!msgText.trim() || !selectedEnquiry || !profile) return

    const receiverId =
      profile.id === selectedEnquiry.farmer_id
        ? selectedEnquiry.buyer_id
        : selectedEnquiry.farmer_id

    const { data, error } = await sendMessage({
      enquiry_id: selectedEnquiry.id,
      sender_id: profile.id,
      receiver_id: receiverId,
      message: msgText,
    })

    if (!error && data) {
      setMessages((prev) => [...prev, data])
      setMsgText('')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#176B45]">
          {role === 'farmer' ? 'Farmer Inbox & Negotiations' : 'Buyer Inbox & Tracking'}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#124B35]">
          Direct Enquiries &amp; Conversations
        </h1>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex justify-between items-center">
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
        <div className="card-surface h-64 animate-pulse bg-slate-100" />
      ) : enquiries.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-2">
          <MessageSquare className="w-10 h-10 text-[#176B45] mx-auto" />
          <h2 className="text-lg font-bold text-[#124B35]">No enquiries in your inbox yet</h2>
          <p className="text-sm text-slate-600">
            {role === 'farmer'
              ? 'When buyers send purchase enquiries on your produce listings, they appear here.'
              : 'Browse produce listings and send a direct purchase enquiry to start discussing.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Enquiry List */}
          <div className="lg:col-span-4 space-y-2.5">
            {enquiries.map((enq) => {
              const badge = getStatusInfo(enq.status)
              const active = enq.id === selectedId
              return (
                <button
                  key={enq.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(enq.id)
                    if (window.innerWidth < 1024) {
                      setTimeout(() => {
                        document.getElementById('inbox-thread')?.scrollIntoView({ behavior: 'smooth' })
                      }, 50)
                    }
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E8F5E9] border-[#176B45] shadow-sm'
                      : 'bg-white border-[#E2E8E2] hover:bg-[#FAF9F2]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-sm text-[#124B35]">
                      {role === 'farmer' ? enq.buyer_name : enq.farmer_name || 'Farmer'}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-700 mt-1">{enq.crop_name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {enq.requested_quantity} {enq.quantity_unit} • Proposed ₹{enq.proposed_price}
                    {enq.counter_price ? ` → Counter ₹${enq.counter_price}` : ''}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right: Detail + Actions + Timeline + Chat */}
          {selectedEnquiry && (
            <div id="inbox-thread" className="lg:col-span-8 space-y-5 scroll-mt-20">
              {/* Offer Summary & Status Actions */}
              <div className="card-surface p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#124B35]">
                      {selectedEnquiry.crop_name} —{' '}
                      {role === 'farmer'
                        ? selectedEnquiry.buyer_name
                        : selectedEnquiry.farmer_name || 'Farmer'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedEnquiry.buyer_type} • Submitted{' '}
                      {new Date(selectedEnquiry.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      getStatusInfo(selectedEnquiry.status).color
                    }`}
                  >
                    {getStatusInfo(selectedEnquiry.status).label}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                    <span className="block text-[11px] text-slate-500">Requested Qty</span>
                    <span className="font-bold text-[#124B35]">
                      {selectedEnquiry.requested_quantity} {selectedEnquiry.quantity_unit}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                    <span className="block text-[11px] text-slate-500">Proposed Price</span>
                    <span className="font-bold text-[#176B45]">
                      ₹{selectedEnquiry.proposed_price}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                    <span className="block text-[11px] text-slate-500">Counteroffer</span>
                    <span className="font-bold text-amber-700">
                      {selectedEnquiry.counter_price ? `₹${selectedEnquiry.counter_price}` : '—'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2]">
                    <span className="block text-[11px] text-slate-500">Est. Total</span>
                    <span className="font-bold text-[#124B35]">
                      ₹
                      {(
                        Number(selectedEnquiry.requested_quantity) *
                        Number(selectedEnquiry.counter_price || selectedEnquiry.proposed_price)
                      ).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Role-based Action Controls */}
                {selectedEnquiry.status !== 'sale_completed' &&
                  selectedEnquiry.status !== 'rejected' &&
                  selectedEnquiry.status !== 'cancelled' && (
                    <div className="pt-3 border-t border-[#E2E8E2] space-y-3">
                      {role === 'farmer' ? (
                        <>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate('accepted')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Accept Offer</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate('rejected')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Reject Offer</span>
                            </button>
                            {selectedEnquiry.status === 'accepted' && (
                              <button
                                type="button"
                                onClick={handleExplicitConfirmSale}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#124B35] text-white text-xs font-semibold cursor-pointer"
                              >
                                <ShieldCheck className="w-4 h-4" />
                                <span>Confirm Sale Completed</span>
                              </button>
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="number"
                              min="1"
                              step="0.5"
                              value={counterPrice}
                              onChange={(e) => setCounterPrice(e.target.value)}
                              placeholder="Counteroffer price (₹)"
                              className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-xs sm:w-44"
                            />
                            <input
                              type="text"
                              value={responseNote}
                              onChange={(e) => setResponseNote(e.target.value)}
                              placeholder="Optional response note..."
                              className="px-3 py-2 rounded-xl border border-[#D4E2D4] text-xs flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate('counteroffer', true)}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F4C542] text-[#124B35] text-xs font-bold cursor-pointer"
                            >
                              <Handshake className="w-4 h-4" />
                              <span>Send Counteroffer</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {selectedEnquiry.status === 'counteroffer' && (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate('accepted')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Accept Counteroffer</span>
                            </button>
                          )}
                          {selectedEnquiry.status === 'accepted' && (
                            <button
                              type="button"
                              onClick={handleExplicitConfirmSale}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#124B35] text-white text-xs font-semibold cursor-pointer"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>Confirm Sale Completed</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate('cancelled')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancel Enquiry
                          </button>
                        </div>
                      )}
                    </div>
                  )}
              </div>

              {/* Enquiry Timeline */}
              <div className="card-surface p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#124B35] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#176B45]" />
                  <span>Enquiry Status Timeline</span>
                </h3>
                <div className="space-y-2 border-l-2 border-[#E8F5E9] pl-4">
                  {(selectedEnquiry.timeline || []).map((ev, idx) => (
                    <div key={idx} className="text-xs">
                      <span className="font-bold text-[#124B35] capitalize">
                        {ev.status?.replace('_', ' ')}
                      </span>{' '}
                      <span className="text-slate-500">
                        • {ev.at ? new Date(ev.at).toLocaleString('en-IN') : ''}
                      </span>
                      <p className="text-slate-600">{ev.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Chat Thread */}
              <div className="card-surface p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#124B35]">Direct Messages</h3>
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Start a conversation below to discuss quality, pickup schedule, or packaging.
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.sender_id === profile?.id
                      return (
                        <div
                          key={m.id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                              isMine
                                ? 'bg-[#176B45] text-white rounded-br-none'
                                : 'bg-[#FAF9F2] border border-[#E2E8E2] text-[#263238] rounded-bl-none'
                            }`}
                          >
                            <p>{m.message}</p>
                            <span
                              className={`block text-[10px] mt-1 ${
                                isMine ? 'text-emerald-100' : 'text-slate-400'
                              }`}
                            >
                              {new Date(m.created_at).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-[#E2E8E2]">
                  <input
                    type="text"
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    placeholder="Type a direct message..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
