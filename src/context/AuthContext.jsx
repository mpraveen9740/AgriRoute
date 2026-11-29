import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

const PREVIEW_USERS = {
  farmer: {
    id: 'preview-farmer',
    full_name: 'Raghavendra Patil (Preview)',
    role: 'farmer',
    phone: '+91 90000 00001',
    show_phone_to_buyers: false,
    email: 'farmer.preview@example.com',
    village: 'Malur',
    district: 'Kolar',
    state: 'Karnataka',
    preferred_language: 'en',
    verification_status: 'unverified',
    account_status: 'active',
    notification_email: true,
    notification_sms: true,
    isPreview: true,
  },
  buyer: {
    id: 'preview-buyer',
    full_name: 'Kiran Traders (Preview)',
    role: 'buyer',
    business_name: 'Kiran Fresh Procurement',
    buyer_type: 'Wholesaler',
    business_details: 'Direct farm-gate procurement across Karnataka',
    phone: '+91 90000 00002',
    show_phone_to_buyers: false,
    email: 'buyer.preview@example.com',
    village: '',
    district: 'Bengaluru',
    state: 'Karnataka',
    preferred_language: 'en',
    verification_status: 'unverified',
    account_status: 'active',
    notification_email: true,
    notification_sms: true,
    isPreview: true,
  },
  transport_provider: {
    id: 'preview-transport',
    full_name: 'Suresh Fleet (Preview)',
    role: 'transport_provider',
    business_name: 'Suresh Farm Transport',
    phone: '+91 90000 00003',
    email: 'transport.preview@example.com',
    district: 'Kolar',
    state: 'Karnataka',
    preferred_language: 'en',
    verification_status: 'unverified',
    account_status: 'active',
    isPreview: true,
  },
  storage_provider: {
    id: 'preview-storage',
    full_name: 'Prakash Cold Vault (Preview)',
    role: 'storage_provider',
    business_name: 'Prakash Agro Cold Storage',
    phone: '+91 90000 00004',
    email: 'storage.preview@example.com',
    district: 'Belagavi',
    state: 'Karnataka',
    preferred_language: 'en',
    verification_status: 'unverified',
    account_status: 'active',
    isPreview: true,
  },
  admin: {
    id: 'preview-admin',
    full_name: 'Platform Moderator (Preview)',
    role: 'admin',
    email: 'admin.preview@example.com',
    district: 'Bengaluru',
    state: 'Karnataka',
    preferred_language: 'en',
    verification_status: 'verified',
    account_status: 'active',
    isPreview: true,
  },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [previewProfile, setPreviewProfile] = useState(null)

  const loadProfile = useCallback(async (userId) => {
    if (!supabase || !userId) return null
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (!error && data) {
      setProfile(data)
      return data
    }
    return null
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      if (session?.user) {
        await loadProfile(session.user.id)
      }
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      if (session?.user) {
        await loadProfile(session.user.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [loadProfile])

  const signUp = async ({ email, password, metadata }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Live registration requires Supabase configuration (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY). Use UI Preview Mode to explore screens without a backend.'
        ),
      }
    }
    const safeRole = ['farmer', 'buyer', 'transport_provider', 'storage_provider'].includes(
      metadata?.role
    )
      ? metadata.role
      : 'farmer'

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          ...metadata,
          role: safeRole,
        },
      },
    })
    if (!error && data?.user && data?.session) {
      await loadProfile(data.user.id)
    }
    return { data, error }
  }

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Live login requires Supabase configuration (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).'
        ),
      }
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (!error && data?.user) {
      await loadProfile(data.user.id)
    }
    return { data, error }
  }

  const signOut = async () => {
    setPreviewProfile(null)
    if (!isSupabaseConfigured || !supabase) {
      return { error: null }
    }
    const { error } = await supabase.auth.signOut()
    if (!error) {
      setUser(null)
      setProfile(null)
    }
    return { error }
  }

  const updateProfile = async (updates) => {
    if (previewProfile && !isSupabaseConfigured) {
      const updated = { ...previewProfile, ...updates, updated_at: new Date().toISOString() }
      setPreviewProfile(updated)
      return { data: updated, error: null, isPreviewOnly: true }
    }

    if (!isSupabaseConfigured || !supabase || !user) {
      return { error: new Error('You must be signed in with Supabase configured to save profile updates.') }
    }

    // Never allow client-side updates to privileged fields
    const {
      role: _r,
      verification_status: _v,
      account_status: _a,
      id: _id,
      ...safeUpdates
    } = updates

    const { data, error } = await supabase
      .from('profiles')
      .update({ ...safeUpdates, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single()

    if (!error && data) {
      setProfile(data)
    }
    return { data, error }
  }

  const changePassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase || !user) {
      return { error: new Error('Password updates require an active Supabase authenticated session.') }
    }
    const { data, error } = await supabase.auth.updateUser({ password: newPassword })
    return { data, error }
  }

  const uploadAvatar = async (file) => {
    if (!isSupabaseConfigured || !supabase || !user) {
      return { error: new Error('Avatar upload requires Supabase Storage configuration.') }
    }
    const ext = file.name.split('.').pop()
    const path = `${user.id}/avatar-${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true })
    if (uploadError) return { error: uploadError }
    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)
    return updateProfile({ avatar_url: urlData.publicUrl })
  }

  const enterPreviewRole = (role) => {
    const template = PREVIEW_USERS[role]
    if (!template) return
    setPreviewProfile({ ...template })
  }

  const exitPreviewMode = () => {
    setPreviewProfile(null)
  }

  const activeProfile = profile || previewProfile
  const isAuthenticated = Boolean(user && profile)
  const isPreviewMode = Boolean(!user && previewProfile)

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: activeProfile,
        loading,
        isAuthenticated,
        isPreviewMode,
        isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        updateProfile,
        changePassword,
        uploadAvatar,
        refreshProfile: () => (user ? loadProfile(user.id) : null),
        enterPreviewRole,
        exitPreviewMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
