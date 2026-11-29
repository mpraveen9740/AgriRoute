import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sprout, ShieldCheck, PhoneCall, Mail, MapPin, CheckCircle2 } from 'lucide-react'
import { HOW_IT_WORKS_STEPS } from '../data/demoData'

export function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#124B35]">How AgriRoute Works</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Simple, transparent steps designed for every farmer and agricultural buyer.
        </p>
      </div>

      <div className="space-y-4">
        {HOW_IT_WORKS_STEPS.map((step, i) => (
          <div key={step.title} className="card-surface p-6 flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-12 h-12 rounded-2xl bg-[#176B45] text-white font-bold text-lg flex items-center justify-center shrink-0">
              {i + 1}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#124B35]">{step.title}</h3>
              <p className="text-slate-600 text-sm mt-1 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card-surface p-8 bg-[#E8F5E9]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#124B35]">Ready to explore or publish produce?</h3>
          <p className="text-sm text-slate-600 mt-1">
            Farmers publish availability in minutes; buyers browse and enquire directly.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/register?role=farmer" className="btn-primary px-5 py-3 text-sm inline-flex items-center gap-1.5">
            <span>Sell Produce</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/explore" className="btn-secondary px-5 py-3 text-sm">
            Explore Crops
          </Link>
        </div>
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="card-surface p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#176B45] text-xs font-bold">
          <Sprout className="w-4 h-4" />
          <span>Our Mission</span>
        </div>
        <h1 className="text-3xl font-bold text-[#124B35]">About AgriRoute Intelligence</h1>
        <p className="text-slate-700 leading-relaxed">
          AgriRoute Intelligence is built to give Indian farmers an accessible digital direct-selling
          channel alongside traditional agricultural markets. When farmers can publish produce
          availability clearly and communicate directly with wholesalers, retailers, processors, and
          vendors, both parties gain clarity on quantity, quality, location, and pricing.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-surface p-6 space-y-3">
          <ShieldCheck className="w-7 h-7 text-[#176B45]" />
          <h2 className="text-xl font-bold text-[#124B35]">Honest &amp; Transparent Principles</h2>
          <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
            <li>We never falsely label unverified users as verified.</li>
            <li>We never expose personal phone numbers without explicit user consent.</li>
            <li>We distinguish confirmed transactions from open enquiries.</li>
            <li>We clearly label demonstration market prices as illustrative reference data.</li>
          </ul>
        </div>
        <div className="card-surface p-6 space-y-3">
          <Sprout className="w-7 h-7 text-[#176B45]" />
          <h2 className="text-xl font-bold text-[#124B35]">Supporting Decision-Making</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Beyond direct produce listings, AgriRoute includes a Net Return Calculator, Market Price
            Reference explorer, and Transportation &amp; Storage directories so farmers can evaluate
            offers realistically after logistics expenses.
          </p>
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState({ name: '', email: '', topic: 'General Support', body: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-5">
          <h1 className="text-3xl font-bold text-[#124B35]">Contact &amp; Support</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Need help publishing produce, verifying a buyer account, or reporting a listing issue?
            Reach out to the AgriRoute team.
          </p>
          <div className="card-surface p-5 space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#176B45]" />
              <span>support@agriroute-marketplace.example</span>
            </div>
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-[#176B45]" />
              <span>Farmer Helpdesk: Mon–Sat, 9 AM – 6 PM IST</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#176B45]" />
              <span>Bengaluru, Karnataka, India</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 card-surface p-7">
          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#176B45] mx-auto" />
              <h2 className="text-xl font-bold text-[#124B35]">Message Prepared</h2>
              <p className="text-sm text-slate-600">
                Thank you, {message.name}. Note: This static contact form does not send external
                emails unless connected to your backend mail endpoint. For listing issues, please
                use the in-app Report button while signed in.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="btn-primary px-5 py-2 text-sm cursor-pointer"
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-[#124B35]">Send a Support Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Your Name</label>
                  <input
                    required
                    value={message.name}
                    onChange={(e) => setMessage({ ...message, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={message.email}
                    onChange={(e) => setMessage({ ...message, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Topic</label>
                <select
                  value={message.topic}
                  onChange={(e) => setMessage({ ...message, topic: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm bg-white"
                >
                  <option>General Support</option>
                  <option>Farmer Onboarding Help</option>
                  <option>Buyer Verification Query</option>
                  <option>Report Misleading Listing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message.body}
                  onChange={(e) => setMessage({ ...message, body: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-6 py-3 text-sm cursor-pointer">
                Submit Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
