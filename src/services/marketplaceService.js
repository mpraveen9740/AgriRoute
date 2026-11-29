import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js'
import {
  DEMO_PRODUCE_LISTINGS,
  DEMO_TRANSPORT_PROVIDERS,
  DEMO_STORAGE_FACILITIES,
} from '../data/demoData.js'

// In-memory sandbox store used ONLY when Supabase is unconfigured and user explicitly enters UI Preview Mode.
// Never reported as persisted to a database.
const previewStore = {
  listings: [...DEMO_PRODUCE_LISTINGS],
  enquiries: [
    {
      id: 'demo-enq-1',
      listing_id: 'demo-listing-1',
      farmer_id: 'preview-farmer',
      buyer_id: 'preview-buyer',
      buyer_name: 'Kiran Fresh Procurement (Sample)',
      buyer_type: 'Wholesaler',
      farmer_name: 'Raghavendra Patil (Preview)',
      crop_name: 'Tomato',
      quantity_unit: 'kg',
      requested_quantity: 1200,
      proposed_price: 23,
      counter_price: null,
      message: 'Can pick up 1,200 kg in 25 kg ventilated crates tomorrow morning. Please confirm availability.',
      contact_preference: 'in_app',
      status: 'offer_received',
      farmer_response: null,
      timeline: [
        {
          status: 'enquiry_sent',
          note: 'Purchase enquiry submitted for 1,200 kg @ ₹23/kg',
          at: '2026-11-25T10:15:00Z',
        },
      ],
      created_at: '2026-11-25T10:15:00Z',
      isDemo: true,
    },
  ],
  messages: [
    {
      id: 'demo-msg-1',
      enquiry_id: 'demo-enq-1',
      sender_id: 'preview-buyer',
      receiver_id: 'preview-farmer',
      message: 'Hello, we need firm red Grade A tomatoes packed in crates. Is ₹23/kg workable for 1.2 tons?',
      created_at: '2026-11-25T10:16:00Z',
      isDemo: true,
    },
  ],
  savedIds: ['demo-listing-2'],
  transportProviders: [...DEMO_TRANSPORT_PROVIDERS],
  transportEnquiries: [],
  storageFacilities: [...DEMO_STORAGE_FACILITIES],
  storageEnquiries: [],
  transactions: [],
  reports: [
    {
      id: 'demo-rep-1',
      reporter_id: 'preview-buyer',
      reported_listing_id: 'demo-listing-4',
      reason: 'Sample Moderation Case — Verify Moisture Test Certificate',
      details: 'Illustrative report entry for testing admin moderation queue in UI Preview Mode.',
      status: 'open',
      created_at: '2026-11-25T09:00:00Z',
      isDemo: true,
    },
  ],
  verifications: [
    {
      id: 'demo-ver-1',
      user_id: 'preview-buyer',
      business_name: 'Kiran Fresh Procurement (Sample)',
      document_reference: 'GSTIN / Mandi Trade License Ref (Sample)',
      notes: 'Illustrative verification request for admin review UI preview.',
      status: 'pending',
      created_at: '2026-11-25T08:00:00Z',
      isDemo: true,
    },
  ],
}

export function getListingFilterMatches(listings, filters = {}) {
  let result = [...listings]
  const {
    search = '',
    category = '',
    district = '',
    state = '',
    quality = '',
    minQty = '',
    minPrice = '',
    maxPrice = '',
    availableBefore = '',
    sortBy = 'recent',
  } = filters

  if (search.trim()) {
    const q = search.trim().toLowerCase()
    result = result.filter(
      (item) =>
        item.crop_name?.toLowerCase().includes(q) ||
        item.crop_variety?.toLowerCase().includes(q) ||
        item.district?.toLowerCase().includes(q) ||
        item.village?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    )
  }
  if (category) {
    result = result.filter((item) => item.crop_category === category)
  }
  if (district) {
    result = result.filter((item) =>
      item.district?.toLowerCase().includes(district.toLowerCase())
    )
  }
  if (state) {
    result = result.filter((item) => item.state === state)
  }
  if (quality) {
    result = result.filter((item) => item.quality === quality)
  }
  if (minQty !== '' && !Number.isNaN(Number(minQty))) {
    result = result.filter((item) => Number(item.quantity) >= Number(minQty))
  }
  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    result = result.filter((item) => Number(item.expected_price) >= Number(minPrice))
  }
  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    result = result.filter((item) => Number(item.expected_price) <= Number(maxPrice))
  }
  if (availableBefore) {
    result = result.filter(
      (item) => !item.available_from || item.available_from <= availableBefore
    )
  }

  if (sortBy === 'price_asc') {
    result.sort((a, b) => Number(a.expected_price) - Number(b.expected_price))
  } else if (sortBy === 'price_desc') {
    result.sort((a, b) => Number(b.expected_price) - Number(a.expected_price))
  } else if (sortBy === 'qty_desc') {
    result.sort((a, b) => Number(b.quantity) - Number(a.quantity))
  } else {
    result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }
  return result
}

// ============================================================================
// PRODUCE LISTINGS
// ============================================================================
export async function fetchPublishedListings(filters = {}) {
  if (!isSupabaseConfigured || !supabase) {
    const publicPreview = previewStore.listings.filter((l) =>
      ['published', 'receiving_enquiries', 'negotiation', 'partially_sold'].includes(l.status)
    )
    return {
      listings: getListingFilterMatches(publicPreview, filters),
      isDemoFallback: true,
      error: null,
    }
  }

  const { data, error } = await supabase
    .from('produce_listings')
    .select(
      `
      *,
      farmer:public_profiles!produce_listings_farmer_id_fkey (
        id, full_name, village, district, state, verification_status, public_phone, created_at
      )
    `
    )
    .in('status', ['published', 'receiving_enquiries', 'negotiation', 'partially_sold'])
    .order('created_at', { ascending: false })

  if (error) {
    // Fallback query without join if FK alias differs
    const simple = await supabase
      .from('produce_listings')
      .select('*')
      .in('status', ['published', 'receiving_enquiries', 'negotiation', 'partially_sold'])
      .order('created_at', { ascending: false })
    if (simple.error) {
      return { listings: [], isDemoFallback: false, error: simple.error }
    }
    return {
      listings: getListingFilterMatches(simple.data || [], filters),
      isDemoFallback: false,
      error: null,
    }
  }

  const normalized = (data || []).map((row) => ({
    ...row,
    farmer_name: row.farmer?.full_name || 'Registered Farmer',
    farmer_verified: row.farmer?.verification_status === 'verified',
    farmer_public_phone: row.farmer?.public_phone || null,
    farmer_member_since: row.farmer?.created_at
      ? new Date(row.farmer.created_at).getFullYear().toString()
      : '2026',
    isDemo: false,
  }))

  return {
    listings: getListingFilterMatches(normalized, filters),
    isDemoFallback: false,
    error: null,
  }
}

export async function fetchListingById(id) {
  if (!isSupabaseConfigured || !supabase || String(id).startsWith('demo-')) {
    const found = previewStore.listings.find((l) => l.id === id) || null
    return { listing: found, error: found ? null : new Error('Listing not found') }
  }

  const { data, error } = await supabase
    .from('produce_listings')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error || !data) {
    return { listing: null, error: error || new Error('Listing not found') }
  }

  const { data: farmerProfile } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('id', data.farmer_id)
    .maybeSingle()

  return {
    listing: {
      ...data,
      farmer_name: farmerProfile?.full_name || 'Registered Farmer',
      farmer_verified: farmerProfile?.verification_status === 'verified',
      farmer_public_phone: farmerProfile?.public_phone || null,
      farmer_member_since: farmerProfile?.created_at
        ? new Date(farmerProfile.created_at).getFullYear().toString()
        : '2026',
      isDemo: false,
    },
    error: null,
  }
}

export async function fetchFarmerListings(farmerId) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      listings: previewStore.listings.filter(
        (l) => l.farmer_id === farmerId || l.farmer_id === 'demo-farmer-1'
      ),
      error: null,
      isPreview: true,
    }
  }
  const { data, error } = await supabase
    .from('produce_listings')
    .select('*')
    .eq('farmer_id', farmerId)
    .order('created_at', { ascending: false })
  return { listings: data || [], error, isPreview: false }
}

export async function uploadProduceImages(files, farmerId) {
  if (!files || files.length === 0) return { urls: [], error: null }
  if (!isSupabaseConfigured || !supabase) {
    // Local object URLs ONLY for in-memory preview
    const previewUrls = files.map((file) => URL.createObjectURL(file))
    return { urls: previewUrls, error: null, isPreview: true }
  }

  const urls = []
  for (const file of files) {
    const ext = file.name.split('.').pop() || 'jpg'
    const filePath = `${farmerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('produce-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false })
    if (uploadError) {
      return { urls, error: uploadError }
    }
    const { data: publicUrlData } = supabase.storage
      .from('produce-images')
      .getPublicUrl(filePath)
    urls.push(publicUrlData.publicUrl)
  }
  return { urls, error: null }
}

export async function createProduceListing(payload, imageFiles, farmerProfile) {
  if (!farmerProfile) {
    return { error: new Error('Please sign in as a farmer to publish produce.') }
  }

  const { urls, error: uploadError } = await uploadProduceImages(imageFiles, farmerProfile.id)
  if (uploadError) return { error: uploadError }

  const imageUrls =
    urls.length > 0
      ? urls
      : payload.existingImages?.length
        ? payload.existingImages
        : ['./images/crop-tomatoes.jpg']

  const locationStr = [payload.village, payload.district, payload.state]
    .filter(Boolean)
    .join(', ')

  const record = {
    farmer_id: farmerProfile.id,
    crop_name: payload.crop_name,
    crop_category: payload.crop_category,
    crop_variety: payload.crop_variety || '',
    quantity: Number(payload.quantity),
    quantity_unit: payload.quantity_unit || 'kg',
    quality: payload.quality,
    expected_price: Number(payload.expected_price),
    price_unit: `per ${payload.quantity_unit || 'kg'}`,
    price_negotiable: Boolean(payload.price_negotiable),
    harvest_date: payload.harvest_date || null,
    available_from: payload.available_from || null,
    village: payload.village || '',
    district: payload.district,
    state: payload.state || 'Karnataka',
    location: locationStr,
    description: payload.description || '',
    image_urls: imageUrls,
    status: payload.status || 'published',
  }

  if (!isSupabaseConfigured || !supabase) {
    if (!farmerProfile.isPreview) {
      return {
        error: new Error(
          'Supabase backend is not configured. Configure environment variables or enter UI Preview Mode.'
        ),
      }
    }
    const previewItem = {
      ...record,
      id: `preview-listing-${Date.now()}`,
      farmer_name: farmerProfile.full_name,
      farmer_verified: false,
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.listings.unshift(previewItem)
    return { data: previewItem, error: null, isPreviewOnly: true }
  }

  const { data, error } = await supabase
    .from('produce_listings')
    .insert(record)
    .select()
    .single()
  return { data, error, isPreviewOnly: false }
}

export async function updateProduceListing(id, updates, newImageFiles = [], farmerId) {
  let imageUrls = updates.image_urls
  if (newImageFiles.length > 0 && farmerId) {
    const { urls, error: uploadError } = await uploadProduceImages(newImageFiles, farmerId)
    if (uploadError) return { error: uploadError }
    imageUrls = [...(imageUrls || []), ...urls]
  }

  const nextUpdates = {
    ...updates,
    ...(imageUrls ? { image_urls: imageUrls } : {}),
    updated_at: new Date().toISOString(),
  }

  if (!isSupabaseConfigured || !supabase) {
    const idx = previewStore.listings.findIndex((l) => l.id === id)
    if (idx === -1) return { error: new Error('Listing not found in preview store') }
    previewStore.listings[idx] = { ...previewStore.listings[idx], ...nextUpdates }
    return { data: previewStore.listings[idx], error: null, isPreviewOnly: true }
  }

  const { data, error } = await supabase
    .from('produce_listings')
    .update(nextUpdates)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export async function deleteProduceListing(id) {
  if (!isSupabaseConfigured || !supabase) {
    previewStore.listings = previewStore.listings.filter((l) => l.id !== id)
    return { error: null, isPreviewOnly: true }
  }
  const { error } = await supabase.from('produce_listings').delete().eq('id', id)
  return { error }
}

// ============================================================================
// ENQUIRIES & MESSAGING
// ============================================================================
export async function createBuyerEnquiry(payload, buyerProfile) {
  if (!buyerProfile) {
    return { error: new Error('Please sign in to send a purchase enquiry.') }
  }
  const timelineEntry = {
    status: 'enquiry_sent',
    note: `Enquiry sent for ${payload.requested_quantity} ${payload.quantity_unit || 'kg'} @ ₹${payload.proposed_price}`,
    at: new Date().toISOString(),
  }

  const record = {
    listing_id: payload.listing_id,
    farmer_id: payload.farmer_id,
    buyer_id: buyerProfile.id,
    buyer_name: payload.buyer_name || buyerProfile.business_name || buyerProfile.full_name,
    buyer_type: payload.buyer_type || buyerProfile.buyer_type || 'Buyer',
    requested_quantity: Number(payload.requested_quantity),
    quantity_unit: payload.quantity_unit || 'kg',
    proposed_price: Number(payload.proposed_price),
    message: payload.message,
    contact_preference: payload.contact_preference || 'in_app',
    status: 'enquiry_sent',
    timeline: [timelineEntry],
  }

  if (!isSupabaseConfigured || !supabase) {
    if (!buyerProfile.isPreview) {
      return { error: new Error('Supabase backend is not configured.') }
    }
    const item = {
      ...record,
      id: `preview-enq-${Date.now()}`,
      crop_name: payload.crop_name,
      farmer_name: payload.farmer_name,
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.enquiries.unshift(item)
    if (payload.message) {
      previewStore.messages.push({
        id: `preview-msg-${Date.now()}`,
        enquiry_id: item.id,
        sender_id: buyerProfile.id,
        receiver_id: payload.farmer_id,
        message: payload.message,
        created_at: new Date().toISOString(),
      })
    }
    return { data: item, error: null, isPreviewOnly: true }
  }

  const { data, error } = await supabase
    .from('buyer_enquiries')
    .insert(record)
    .select()
    .single()

  if (!error && data && payload.message) {
    await supabase.from('messages').insert({
      enquiry_id: data.id,
      sender_id: buyerProfile.id,
      receiver_id: payload.farmer_id,
      message: payload.message,
    })
  }
  return { data, error }
}

export async function fetchEnquiriesForUser(userId, role) {
  if (!isSupabaseConfigured || !supabase) {
    const rows = previewStore.enquiries.filter((e) =>
      role === 'farmer'
        ? e.farmer_id === userId || e.farmer_id === 'preview-farmer'
        : e.buyer_id === userId || e.buyer_id === 'preview-buyer'
    )
    return { enquiries: rows, error: null, isPreview: true }
  }

  const column = role === 'farmer' ? 'farmer_id' : 'buyer_id'
  const { data, error } = await supabase
    .from('buyer_enquiries')
    .select(
      `
      *,
      listing:produce_listings(id, crop_name, crop_variety, quantity, quantity_unit, expected_price, district, state, image_urls, status)
    `
    )
    .eq(column, userId)
    .order('created_at', { ascending: false })

  if (error) return { enquiries: [], error }
  return {
    enquiries: (data || []).map((row) => ({
      ...row,
      crop_name: row.listing?.crop_name || 'Produce Listing',
      listing_expected_price: row.listing?.expected_price,
    })),
    error: null,
  }
}

export async function updateEnquiryStatus(enquiryId, nextStatus, { counterPrice, responseNote, existingTimeline = [] } = {}) {
  const newEntry = {
    status: nextStatus,
    note:
      responseNote ||
      (counterPrice ? `Counteroffer proposed at ₹${counterPrice}` : `Status updated to ${nextStatus}`),
    at: new Date().toISOString(),
  }
  const updatedTimeline = [...(existingTimeline || []), newEntry]

  const patch = {
    status: nextStatus,
    ...(counterPrice !== undefined && counterPrice !== null && counterPrice !== ''
      ? { counter_price: Number(counterPrice) }
      : {}),
    ...(responseNote ? { farmer_response: responseNote } : {}),
    timeline: updatedTimeline,
    updated_at: new Date().toISOString(),
  }

  if (!isSupabaseConfigured || !supabase) {
    const idx = previewStore.enquiries.findIndex((e) => e.id === enquiryId)
    if (idx === -1) return { error: new Error('Enquiry not found') }
    previewStore.enquiries[idx] = { ...previewStore.enquiries[idx], ...patch }
    return { data: previewStore.enquiries[idx], error: null, isPreviewOnly: true }
  }

  const { data, error } = await supabase
    .from('buyer_enquiries')
    .update(patch)
    .eq('id', enquiryId)
    .select()
    .single()
  return { data, error }
}

export async function fetchMessagesForEnquiry(enquiryId) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      messages: previewStore.messages.filter((m) => m.enquiry_id === enquiryId),
      error: null,
    }
  }
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('enquiry_id', enquiryId)
    .order('created_at', { ascending: true })
  return { messages: data || [], error }
}

export async function sendMessage({ enquiry_id, sender_id, receiver_id, message }) {
  if (!message?.trim()) return { error: new Error('Message cannot be empty') }

  if (!isSupabaseConfigured || !supabase) {
    const msg = {
      id: `preview-msg-${Date.now()}`,
      enquiry_id,
      sender_id,
      receiver_id,
      message: message.trim(),
      created_at: new Date().toISOString(),
    }
    previewStore.messages.push(msg)
    return { data: msg, error: null, isPreviewOnly: true }
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({ enquiry_id, sender_id, receiver_id, message: message.trim() })
    .select()
    .single()
  return { data, error }
}

export async function confirmSaleExplicitly(enquiry, actorProfile) {
  // Never mark a sale as completed automatically — requires explicit confirmation action
  if (!enquiry || !actorProfile) return { error: new Error('Missing enquiry or profile') }

  if (!isSupabaseConfigured || !supabase) {
    const tx = {
      id: `preview-tx-${Date.now()}`,
      enquiry_id: enquiry.id,
      listing_id: enquiry.listing_id,
      farmer_id: enquiry.farmer_id,
      buyer_id: enquiry.buyer_id,
      agreed_quantity: enquiry.requested_quantity,
      quantity_unit: enquiry.quantity_unit || 'kg',
      agreed_price: enquiry.counter_price || enquiry.proposed_price,
      farmer_confirmed: actorProfile.role === 'farmer',
      buyer_confirmed: actorProfile.role === 'buyer',
      status: 'completed',
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.transactions.unshift(tx)
    await updateEnquiryStatus(enquiry.id, 'sale_completed', {
      responseNote: `Sale explicitly marked completed by ${actorProfile.full_name}`,
      existingTimeline: enquiry.timeline,
    })
    return { data: tx, error: null, isPreviewOnly: true }
  }

  const { data: tx, error: txError } = await supabase
    .from('transactions')
    .insert({
      enquiry_id: enquiry.id,
      listing_id: enquiry.listing_id,
      farmer_id: enquiry.farmer_id,
      buyer_id: enquiry.buyer_id,
      agreed_quantity: enquiry.requested_quantity,
      quantity_unit: enquiry.quantity_unit || 'kg',
      agreed_price: enquiry.counter_price || enquiry.proposed_price,
      farmer_confirmed: actorProfile.role === 'farmer',
      buyer_confirmed: actorProfile.role === 'buyer',
      status: 'completed',
    })
    .select()
    .single()

  if (txError) return { error: txError }

  await updateEnquiryStatus(enquiry.id, 'sale_completed', {
    responseNote: `Sale explicitly marked completed by ${actorProfile.full_name}`,
    existingTimeline: enquiry.timeline,
  })
  return { data: tx, error: null }
}

// ============================================================================
// SAVED LISTINGS
// ============================================================================
export async function fetchSavedListingIds(buyerId) {
  if (!buyerId) return { ids: [], error: null }
  if (!isSupabaseConfigured || !supabase) {
    return { ids: previewStore.savedIds, error: null }
  }
  const { data, error } = await supabase
    .from('saved_listings')
    .select('listing_id')
    .eq('buyer_id', buyerId)
  return { ids: (data || []).map((r) => r.listing_id), error }
}

export async function toggleSavedListing(buyerId, listingId, currentlySaved) {
  if (!buyerId) return { error: new Error('Sign in as a buyer to save listings') }
  if (!isSupabaseConfigured || !supabase) {
    if (currentlySaved) {
      previewStore.savedIds = previewStore.savedIds.filter((id) => id !== listingId)
    } else if (!previewStore.savedIds.includes(listingId)) {
      previewStore.savedIds.push(listingId)
    }
    return { saved: !currentlySaved, error: null, isPreviewOnly: true }
  }

  if (currentlySaved) {
    const { error } = await supabase
      .from('saved_listings')
      .delete()
      .eq('buyer_id', buyerId)
      .eq('listing_id', listingId)
    return { saved: false, error }
  }
  const { error } = await supabase
    .from('saved_listings')
    .insert({ buyer_id: buyerId, listing_id: listingId })
  return { saved: true, error }
}

// ============================================================================
// TRANSPORT & STORAGE
// ============================================================================
export async function fetchTransportProviders() {
  if (!isSupabaseConfigured || !supabase) {
    return { providers: previewStore.transportProviders, isDemoFallback: true, error: null }
  }
  const { data, error } = await supabase
    .from('transport_providers')
    .select('*')
    .order('created_at', { ascending: false })
  return { providers: data || [], isDemoFallback: false, error }
}

export async function createTransportProvider(payload, profile) {
  if (!isSupabaseConfigured || !supabase) {
    const entry = {
      ...payload,
      id: `preview-tr-${Date.now()}`,
      provider_id: profile.id,
      created_at: new Date().toISOString(),
      isDemo: false,
      isPreviewOnly: true,
    }
    previewStore.transportProviders.unshift(entry)
    return { data: entry, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('transport_providers')
    .insert({ ...payload, provider_id: profile.id })
    .select()
    .single()
  return { data, error }
}

export async function createTransportEnquiry(payload, farmerProfile) {
  if (!farmerProfile) return { error: new Error('Please sign in to submit a transport enquiry.') }
  if (!isSupabaseConfigured || !supabase) {
    const entry = {
      ...payload,
      id: `preview-trenq-${Date.now()}`,
      farmer_id: farmerProfile.id,
      status: 'pending',
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.transportEnquiries.unshift(entry)
    return { data: entry, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('transport_enquiries')
    .insert({ ...payload, farmer_id: farmerProfile.id })
    .select()
    .single()
  return { data, error }
}

export async function fetchStorageFacilities() {
  if (!isSupabaseConfigured || !supabase) {
    return { facilities: previewStore.storageFacilities, isDemoFallback: true, error: null }
  }
  const { data, error } = await supabase
    .from('storage_facilities')
    .select('*')
    .order('created_at', { ascending: false })
  return { facilities: data || [], isDemoFallback: false, error }
}

export async function createStorageFacility(payload, profile) {
  if (!isSupabaseConfigured || !supabase) {
    const entry = {
      ...payload,
      id: `preview-st-${Date.now()}`,
      provider_id: profile.id,
      created_at: new Date().toISOString(),
      isDemo: false,
      isPreviewOnly: true,
    }
    previewStore.storageFacilities.unshift(entry)
    return { data: entry, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('storage_facilities')
    .insert({ ...payload, provider_id: profile.id })
    .select()
    .single()
  return { data, error }
}

export async function createStorageEnquiry(payload, farmerProfile) {
  if (!farmerProfile) return { error: new Error('Please sign in to submit a storage enquiry.') }
  if (!isSupabaseConfigured || !supabase) {
    const entry = {
      ...payload,
      id: `preview-stenq-${Date.now()}`,
      farmer_id: farmerProfile.id,
      status: 'pending',
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.storageEnquiries.unshift(entry)
    return { data: entry, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('storage_enquiries')
    .insert({ ...payload, farmer_id: farmerProfile.id })
    .select()
    .single()
  return { data, error }
}

// ============================================================================
// TRUST, SAFETY & ADMIN
// ============================================================================
export async function submitReport(payload, reporterProfile) {
  if (!reporterProfile) return { error: new Error('Please sign in to report a listing or user.') }
  if (!isSupabaseConfigured || !supabase) {
    const rep = {
      ...payload,
      id: `preview-rep-${Date.now()}`,
      reporter_id: reporterProfile.id,
      status: 'open',
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.reports.unshift(rep)
    return { data: rep, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('reports')
    .insert({ ...payload, reporter_id: reporterProfile.id })
    .select()
    .single()
  return { data, error }
}

export async function submitVerificationRequest(payload, userProfile) {
  if (!userProfile) return { error: new Error('Please sign in to request verification.') }
  if (!isSupabaseConfigured || !supabase) {
    const req = {
      ...payload,
      id: `preview-ver-${Date.now()}`,
      user_id: userProfile.id,
      status: 'pending',
      created_at: new Date().toISOString(),
      isPreviewOnly: true,
    }
    previewStore.verifications.unshift(req)
    return { data: req, error: null, isPreviewOnly: true }
  }
  const { data, error } = await supabase
    .from('verification_requests')
    .insert({ ...payload, user_id: userProfile.id })
    .select()
    .single()
  return { data, error }
}

export async function fetchAdminOverview() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      users: [
        {
          id: 'preview-farmer',
          full_name: 'Raghavendra Patil (Preview)',
          role: 'farmer',
          district: 'Kolar',
          state: 'Karnataka',
          verification_status: 'unverified',
          account_status: 'active',
        },
        {
          id: 'preview-buyer',
          full_name: 'Kiran Traders (Preview)',
          role: 'buyer',
          business_name: 'Kiran Fresh Procurement',
          district: 'Bengaluru',
          state: 'Karnataka',
          verification_status: 'unverified',
          account_status: 'active',
        },
      ],
      listings: previewStore.listings,
      enquiries: previewStore.enquiries,
      reports: previewStore.reports,
      verifications: previewStore.verifications,
      isPreview: true,
      error: null,
    }
  }

  const [usersRes, listingsRes, enquiriesRes, reportsRes, verificationsRes] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('produce_listings').select('*').order('created_at', { ascending: false }),
    supabase.from('buyer_enquiries').select('*').order('created_at', { ascending: false }),
    supabase.from('reports').select('*').order('created_at', { ascending: false }),
    supabase.from('verification_requests').select('*').order('created_at', { ascending: false }),
  ])

  return {
    users: usersRes.data || [],
    listings: listingsRes.data || [],
    enquiries: enquiriesRes.data || [],
    reports: reportsRes.data || [],
    verifications: verificationsRes.data || [],
    isPreview: false,
    error: usersRes.error || listingsRes.error || reportsRes.error,
  }
}

export async function adminModerateListing(listingId, status) {
  return updateProduceListing(listingId, { status })
}

export async function adminUpdateReport(reportId, status, adminNotes = '') {
  if (!isSupabaseConfigured || !supabase) {
    const idx = previewStore.reports.findIndex((r) => r.id === reportId)
    if (idx !== -1) {
      previewStore.reports[idx] = { ...previewStore.reports[idx], status, admin_notes: adminNotes }
    }
    return { error: null, isPreviewOnly: true }
  }
  const { error } = await supabase
    .from('reports')
    .update({ status, admin_notes: adminNotes })
    .eq('id', reportId)
  return { error }
}

export async function adminReviewVerification(requestId, userId, decision) {
  // decision: 'approved' | 'rejected'
  const verificationStatus = decision === 'approved' ? 'verified' : 'rejected'
  if (!isSupabaseConfigured || !supabase) {
    const idx = previewStore.verifications.findIndex((v) => v.id === requestId)
    if (idx !== -1) previewStore.verifications[idx].status = decision
    return { error: null, isPreviewOnly: true }
  }
  const { error: reqErr } = await supabase
    .from('verification_requests')
    .update({ status: decision })
    .eq('id', requestId)
  if (reqErr) return { error: reqErr }

  const { error: profErr } = await supabase
    .from('profiles')
    .update({ verification_status: verificationStatus })
    .eq('id', userId)
  return { error: profErr }
}

export async function adminUpdateAccountStatus(userId, accountStatus) {
  if (!isSupabaseConfigured || !supabase) return { error: null, isPreviewOnly: true }
  const { error } = await supabase
    .from('profiles')
    .update({ account_status: accountStatus })
    .eq('id', userId)
  return { error }
}
