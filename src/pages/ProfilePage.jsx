import { useState } from 'react'
import { User, BadgeCheck, Lock, Bell, Upload, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { INDIAN_STATES } from '../data/demoData'
import { submitVerificationRequest } from '../services/marketplaceService'

export default function ProfilePage() {
  const { profile, updateProfile, changePassword, uploadAvatar } = useAuth()

  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    show_phone_to_buyers: Boolean(profile?.show_phone_to_buyers),
    village: profile?.village || '',
    district: profile?.district || '',
    state: profile?.state || 'Karnataka',
    preferred_language: profile?.preferred_language || 'en',
    business_name: profile?.business_name || '',
    business_details: profile?.business_details || '',
    notification_email: profile?.notification_email ?? true,
    notification_sms: profile?.notification_sms ?? true,
  })

  const [newPassword, setNewPassword] = useState('')
  const [verifForm, setVerifForm] = useState({
    business_name: profile?.business_name || '',
    document_reference: '',
    notes: '',
  })
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' })

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setStatusMsg({ type: '', text: '' })
    const { error, isPreviewOnly } = await updateProfile(form)
    if (error) {
      setStatusMsg({ type: 'error', text: error.message })
      return
    }
    setStatusMsg({
      type: 'success',
      text: isPreviewOnly
        ? 'Profile updated in Local Preview Mode (not saved to database).'
        : 'Profile settings saved successfully.',
    })
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      setStatusMsg({ type: 'error', text: 'New password must be at least 6 characters.' })
      return
    }
    const { error } = await changePassword(newPassword)
    if (error) {
      setStatusMsg({ type: 'error', text: error.message })
      return
    }
    setNewPassword('')
    setStatusMsg({ type: 'success', text: 'Password updated successfully.' })
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const { error } = await uploadAvatar(file)
    if (error) setStatusMsg({ type: 'error', text: error.message })
    else setStatusMsg({ type: 'success', text: 'Profile photograph updated.' })
  }

  const handleVerificationSubmit = async (e) => {
    e.preventDefault()
    const { error, isPreviewOnly } = await submitVerificationRequest(verifForm, profile)
    if (error) setStatusMsg({ type: 'error', text: error.message })
    else
      setStatusMsg({
        type: 'success',
        text: isPreviewOnly
          ? 'Verification request queued in Local Preview Mode.'
          : 'Verification request submitted for administrator review.',
      })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F5E9] text-[#176B45] flex items-center justify-center overflow-hidden border border-[#D4E2D4]">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#124B35]">{profile?.full_name}</h1>
            <div className="flex flex-wrap items-center gap-2 text-xs mt-1">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#176B45] font-semibold capitalize">
                {profile?.role?.replace('_', ' ')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 capitalize">
                <BadgeCheck className="w-3.5 h-3.5 text-[#176B45]" />
                Account: {profile?.verification_status || 'unverified'}
              </span>
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#176B45] text-[#176B45] text-xs font-semibold hover:bg-[#E8F5E9] cursor-pointer self-start">
          <Upload className="w-4 h-4" />
          <span>Upload Photo</span>
          <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
        </label>
      </div>

      {statusMsg.text && (
        <div
          className={`p-3.5 rounded-xl text-sm flex items-start gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleProfileSave} className="card-surface p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#124B35]">Profile &amp; Privacy Settings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Village / Town</label>
            <input
              type="text"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">District</label>
            <input
              type="text"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">State</label>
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

        <div className="p-4 rounded-xl bg-[#FAF9F2] border border-[#E2E8E2] space-y-2.5">
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.show_phone_to_buyers}
              onChange={(e) => setForm({ ...form, show_phone_to_buyers: e.target.checked })}
              className="mt-1 accent-[#176B45]"
            />
            <span>
              <strong>Consent to Share Phone Number:</strong> Allow signed-in users viewing my
              listings to see my phone number. (Off by default for privacy.)
            </span>
          </label>
          <div className="flex flex-wrap gap-5 pt-1 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notification_email}
                onChange={(e) => setForm({ ...form, notification_email: e.target.checked })}
                className="accent-[#176B45]"
              />
              <Bell className="w-4 h-4 text-[#176B45]" />
              <span>Email notifications</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notification_sms}
                onChange={(e) => setForm({ ...form, notification_sms: e.target.checked })}
                className="accent-[#176B45]"
              />
              <span>SMS enquiry alerts</span>
            </label>
          </div>
        </div>

        <button type="submit" className="btn-primary px-6 py-2.5 text-sm cursor-pointer">
          Save Profile Changes
        </button>
      </form>

      {/* Buyer / Provider Verification Request */}
      {profile?.role !== 'admin' && profile?.verification_status !== 'verified' && (
        <form onSubmit={handleVerificationSubmit} className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#124B35]">Request Account Verification</h2>
          <p className="text-xs text-slate-600">
            Accounts start unverified. Submit business or agricultural license details for admin
            review before receiving a Verified badge.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={verifForm.business_name}
              onChange={(e) => setVerifForm({ ...verifForm, business_name: e.target.value })}
              placeholder="Farm / Business Name"
              className="px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
            <input
              type="text"
              required
              value={verifForm.document_reference}
              onChange={(e) => setVerifForm({ ...verifForm, document_reference: e.target.value })}
              placeholder="GST / APMC License / FPO ID Reference"
              className="px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl border border-[#176B45] text-[#176B45] text-sm font-semibold hover:bg-[#E8F5E9] cursor-pointer"
          >
            Submit Verification Request
          </button>
        </form>
      )}

      {/* Password Update */}
      <form onSubmit={handlePasswordChange} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#124B35] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#176B45]" />
          <span>Change Password</span>
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4E2D4] text-sm"
          />
          <button type="submit" className="btn-primary px-5 py-2.5 text-sm cursor-pointer">
            Update Password
          </button>
        </div>
      </form>
    </div>
  )
}
