import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  MessageSquare,
  Truck,
  Warehouse,
  ShieldCheck,
  Sprout,
  Users,
  ChevronDown,
  Calculator,
  Search,
  Lock,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchPublishedListings } from '../services/marketplaceService'
import { SAMPLE_TESTIMONIALS, HOW_IT_WORKS_STEPS, CROP_CATEGORIES } from '../data/demoData'
import ProduceCard from '../components/ProduceCard'

const FAQS = [
  {
    q: 'Does AgriRoute Intelligence eliminate all intermediaries or guarantee higher income?',
    a: 'No platform can guarantee higher income or replace every market channel. AgriRoute Intelligence gives farmers an additional direct selling channel to showcase produce, receive buyer enquiries, compare offers, and negotiate directly.',
  },
  {
    q: 'Is my personal mobile number shared publicly on my crop listing?',
    a: 'No. Your phone number is kept private by default. Buyers contact you through the in-app purchase enquiry and messaging system unless you explicitly choose to share your phone number in your profile settings.',
  },
  {
    q: 'Who can register as an agricultural buyer?',
    a: 'Wholesalers, retailers, vegetable and fruit vendors, supermarkets, restaurants, food-processing companies, exporters, and agricultural traders can register and send direct enquiries.',
  },
  {
    q: 'Does sending an enquiry confirm a sale automatically?',
    a: 'No. Enquiries are starting points for discussion. Farmers can accept, reject, or propose a counteroffer. A sale is only marked completed when explicitly confirmed by the user.',
  },
]

export default function LandingPage() {
  const { profile } = useAuth()
  const [featuredListings, setFeaturedListings] = useState([])
  const [openFaq, setOpenFaq] = useState(0)

  useEffect(() => {
    fetchPublishedListings().then(({ listings }) => {
      setFeaturedListings(listings.slice(0, 3))
    })
  }, [])

  const sellLink =
    profile?.role === 'farmer' ? '/farmer/publish' : '/register?role=farmer'

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_rgba(23,107,69,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(244,197,66,0.14),_transparent_55%)] bg-[#FAF9F2] border-b border-[#E2E8E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#176B45]/20 shadow-xs text-[#124B35] text-xs sm:text-sm font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#176B45]" />
                <span>Direct Farmer-to-Buyer Agricultural Marketplace</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#124B35] leading-[1.1] tracking-tight">
                Your Harvest. Your Buyers.{' '}
                <span className="text-[#176B45]">Your Better Opportunities.</span>
              </h1>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to={sellLink}
                  className="btn-primary px-8 py-4 text-base inline-flex items-center gap-2.5"
                >
                  <span>Sell Your Produce</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/explore"
                  className="btn-secondary px-8 py-4 text-base inline-flex items-center gap-2.5"
                >
                  <Search className="w-5 h-5" />
                  <span>Explore Available Crops</span>
                </Link>
              </div>

              {/* Trust & Capability Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#124B35] bg-white/75 px-3.5 py-2.5 rounded-xl border border-[#E2E8E2]">
                  <MessageSquare className="w-4 h-4 text-[#176B45] shrink-0" />
                  <span>Direct Buyer Enquiries</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#124B35] bg-white/75 px-3.5 py-2.5 rounded-xl border border-[#E2E8E2]">
                  <Lock className="w-4 h-4 text-[#176B45] shrink-0" />
                  <span>Phone Private by Default</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#124B35] bg-white/75 px-3.5 py-2.5 rounded-xl border border-[#E2E8E2]">
                  <Calculator className="w-4 h-4 text-[#176B45] shrink-0" />
                  <span>Net Return Estimator</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#176B45]/15 to-[#F4C542]/25 blur-lg pointer-events-none" />
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#E8F5E9]">
                  <img
                    src="./images/hero-farmer-harvest.jpg"
                    alt="Indian farmer holding freshly harvested produce crate in sunlit green field"
                    className="w-full h-[380px] sm:h-[460px] object-cover"
                  />
                  <div className="absolute inset-x-4 bottom-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-white shadow-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#176B45]">
                          Transparent Farm Commerce
                        </p>
                        <p className="text-sm font-bold text-[#124B35] mt-0.5">
                          Publish harvest • Compare offers • Negotiate directly
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#176B45] flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Crop Category Strip */}
          <div className="mt-12 pt-8 border-t border-[#E2E8E2]/80 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Browse by Category:
            </span>
            <div className="flex flex-wrap gap-2">
              {CROP_CATEGORIES.map((category) => (
                <Link
                  key={category}
                  to={`/explore?category=${encodeURIComponent(category)}`}
                  className="px-4 py-1.5 rounded-full bg-white border border-[#D4E2D4] text-xs font-semibold text-[#124B35] hover:bg-[#176B45] hover:text-white hover:border-[#176B45] transition-colors shadow-2xs"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM & SOLUTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] text-[#176B45] text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Why AgriRoute Intelligence Exists</span>
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#124B35]">
            Addressing Everyday Post-Harvest Selling Challenges
          </h2>
          <p className="text-slate-600 text-base">
            After months of hard cultivation work, finding trustworthy buyers and transparent prices
            should not depend solely on a single local broker.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Challenges */}
          <div className="card-surface overflow-hidden">
            <div className="px-7 py-5 bg-[#FFF8E1]/80 border-b border-[#F4C542]/40 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F4C542] text-[#124B35] flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#124B35]">Traditional Selling Challenges</h3>
                <p className="text-xs text-slate-600">Common post-harvest market bottlenecks</p>
              </div>
            </div>
            <ul className="p-7 space-y-4 text-sm sm:text-[15px] text-slate-700">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong className="text-[#124B35]">Difficulty Finding Buyers:</strong> Farmers
                  often struggle to reach wholesalers, retailers, supermarkets, and processors
                  outside their local network.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong className="text-[#124B35]">Limited Market Visibility:</strong> Knowing
                  what prices different buyers or nearby districts offer is hard without clear
                  reference tools.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong className="text-[#124B35]">Dependence on Intermediaries:</strong> Multiple
                  middle layers can widen the gap between farm-gate realization and final purchase
                  price.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  4
                </span>
                <span>
                  <strong className="text-[#124B35]">
                    Communication &amp; Logistics Friction:
                  </strong>{' '}
                  Arranging transport and cold/dry storage at harvest time adds urgency.
                </span>
              </li>
            </ul>
          </div>

          {/* Solution */}
          <div className="card-surface overflow-hidden">
            <div className="px-7 py-5 bg-[#E8F5E9] border-b border-[#176B45]/15 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#176B45] text-white flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#124B35]">How AgriRoute Helps</h3>
                <p className="text-xs text-[#176B45] font-medium">
                  An additional direct digital selling channel
                </p>
              </div>
            </div>
            <ul className="p-7 space-y-4 text-sm sm:text-[15px] text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#176B45] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#124B35]">Direct Produce Publishing:</strong> Showcase
                  harvest availability with photos, grade, and expected price so buyers discover you
                  directly.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#176B45] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#124B35]">Compare Purchase Enquiries:</strong> Review
                  quantity and price offers from multiple buyers, counteroffer, or message directly
                  in-app.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#176B45] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#124B35]">Net Return &amp; Market Tools:</strong>{' '}
                  Calculate realistic net returns after transport, loading, and packaging costs
                  before agreeing to an offer.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#176B45] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#124B35]">Transport &amp; Storage Discovery:</strong>{' '}
                  Explore available vehicle carriers and storage facilities when you need extra
                  harvest time.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white border-y border-[#E2E8E2] py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#176B45]">
              5 Simple Steps
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#124B35]">How AgriRoute Works</h2>
            <p className="text-slate-600">
              Simple, transparent steps designed for every farmer and agricultural buyer.
            </p>
          </div>

          <div className="relative">
            <div className="hidden lg:block absolute top-9 left-10 right-10 h-0.5 bg-[#D4E2D4]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 relative">
              {HOW_IT_WORKS_STEPS.map((step, idx) => (
                <div
                  key={step.title}
                  className="p-5 rounded-2xl bg-[#FAF9F2] border border-[#E2E8E2] flex flex-col gap-3 hover:border-[#176B45]/40 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#176B45] to-[#124B35] text-white font-bold flex items-center justify-center shadow-sm ring-4 ring-white">
                    {idx + 1}
                  </div>
                  <h3 className="font-bold text-[#124B35] text-base">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#176B45]">
              Marketplace Showcase
            </span>
            <h2 className="text-3xl font-bold text-[#124B35] mt-1">
              Featured Agricultural Produce
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F5E9] text-sm font-semibold text-[#124B35] hover:bg-[#d7ecd8] transition-colors self-start"
          >
            <span>Browse all produce listings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredListings.map((item) => (
            <ProduceCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {/* MAIN FEATURES & BENEFITS */}
      <section className="bg-[#E8F5E9]/55 border-y border-[#D4E2D4] py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-bold text-[#124B35]">
              Built-In Tools for Confident Trade Decisions
            </h2>
            <p className="text-sm text-slate-600">
              Everything farmers and buyers need to discover, evaluate, and coordinate directly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: MessageSquare,
                title: 'Direct Enquiry & Chat',
                desc: 'Buyers submit quantity and proposed price offers; farmers accept, reject, counteroffer, or message directly.',
              },
              {
                icon: Calculator,
                title: 'Smart Net Return Calculator',
                desc: 'Compare buyer offers side-by-side after subtracting transport, loading, and packaging costs.',
              },
              {
                icon: TrendingUp,
                title: 'Market Price Reference',
                desc: 'Explore crop-wise reference trends across districts with clear source and demonstration labels.',
              },
              {
                icon: Truck,
                title: 'Transport Discovery',
                desc: 'Find farm-to-market vehicle providers by capacity and route, and submit pickup enquiries.',
              },
              {
                icon: Warehouse,
                title: 'Storage Discovery',
                desc: 'Locate cold storage and dry warehouse facilities with indicative monthly storage charges.',
              },
              {
                icon: ShieldCheck,
                title: 'Trust & Privacy Controls',
                desc: 'Personal phone numbers stay hidden unless consented; report tools and admin moderation keep listings safe.',
              },
            ].map((feat) => (
              <div key={feat.title} className="card-interactive p-6 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-[#E8F5E9] text-[#176B45] flex items-center justify-center">
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#124B35]">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-surface p-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#176B45]">
                <Sprout className="w-4 h-4" />
                <span>Benefits for Farmers</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
                <li>Simple, mobile-friendly listing form designed for quick crop entry.</li>
                <li>Receive and compare multiple buyer offers in one clean inbox.</li>
                <li>Pause, edit, update remaining quantity, or mark produce as sold anytime.</li>
                <li>Estimate true take-home earnings with the Net Return Calculator.</li>
              </ul>
            </div>

            <div className="card-surface p-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#176B45]">
                <Users className="w-4 h-4" />
                <span>Benefits for Agricultural Buyers</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
                <li>Search fresh produce directly by crop, variety, district, grade, and date.</li>
                <li>Save favourite listings and track every enquiry timeline in one dashboard.</li>
                <li>Send transparent quantity and price proposals directly to farmers.</li>
                <li>Coordinate directly with growers on harvest readiness and pickup.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (EXPLICITLY LABELED AS SAMPLE CONTENT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF8E1] border border-[#F4C542]/60 text-[#7A5410] text-xs font-bold">
            Sample Content (Illustrative Stories)
          </span>
          <h2 className="text-3xl font-bold text-[#124B35]">
            Designed Around Real Farmer &amp; Buyer Workflows
          </h2>
          <p className="text-sm text-slate-600">
            Note: The stories below are sample illustrative scenarios demonstrating how farmers and
            buyers use the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <div key={item.name} className="card-surface p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-3xl font-serif text-[#176B45]/30 leading-none block">“</span>
                <p className="text-sm text-slate-700 italic leading-relaxed">{item.quote}</p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="font-bold text-[#124B35] text-sm">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-18">
        <h2 className="text-3xl font-bold text-[#124B35] text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={faq.q} className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-semibold text-[#124B35] cursor-pointer hover:bg-[#FAF9F2]/60 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#176B45] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
