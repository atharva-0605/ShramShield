import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { SupportedLanguage, WorkerProfileInput } from '../types/auth';
import {
  User,
  Globe,
  MapPin,
  Briefcase,
  Phone,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Save,
  ArrowRight,
} from 'lucide-react';

interface ProfileViewProps {
  onNavigate: (view: string) => void;
}

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Gujarat',
  'Haryana',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Other State / UT',
];

const COMMON_OCCUPATIONS = [
  'Construction Worker / Mason',
  'Daily Wage Labourer',
  'Domestic Worker / Housekeeper',
  'Factory / Manufacturing Worker',
  'Agricultural Labourer',
  'Driver / Logistics Delivery',
  'Street Vendor / Hawker',
  'Carpenter / Painter / Plumber',
  'Electrician / Welder',
  'Security Guard',
  'Garment / Textile Worker',
  'Other Informal Trade',
];

export const ProfileView: React.FC<ProfileViewProps> = ({ onNavigate }) => {
  const { user, profile, updateProfile, isNewUser, isDemo } = useAuth();

  const [formData, setFormData] = useState<WorkerProfileInput>({
    fullName: '',
    preferredLanguage: 'hi',
    state: 'Maharashtra',
    district: '',
    occupation: 'Construction Worker / Mason',
    phone: '',
    emergencyContact: '',
    experienceYears: undefined,
  });

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Prepopulate form if profile already exists
  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        preferredLanguage: profile.preferredLanguage || 'hi',
        state: profile.state || 'Maharashtra',
        district: profile.district || '',
        occupation: profile.occupation || 'Construction Worker / Mason',
        phone: profile.phone || '',
        emergencyContact: profile.emergencyContact || '',
        experienceYears: profile.experienceYears,
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!formData.fullName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }

    if (!formData.district.trim()) {
      setErrorMessage('District is required.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile(formData);
      setSuccessMessage('Worker profile saved successfully to Firestore!');
      setTimeout(() => {
        if (isNewUser) {
          onNavigate('dashboard');
        }
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile. Please try again.';
      setErrorMessage(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 sm:p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white shrink-0">
                <User className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Worker Profile &amp; Preferences</h1>
                <p className="text-indigo-100 text-xs sm:text-sm mt-0.5">
                  Manage your preferred language, work location, and personal details for records and drafts.
                </p>
              </div>
            </div>
            {isDemo ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-100 text-xs font-semibold self-start sm:self-auto whitespace-nowrap shrink-0">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Demo Session</span>
              </div>
            ) : profile ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 text-xs font-medium self-start sm:self-auto whitespace-nowrap shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Profile Saved</span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Alerts */}
        <div className="p-6 sm:p-8 space-y-6">
          {isNewUser && (
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex items-start gap-3 text-indigo-900 text-sm">
              <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Welcome to ShramShield AI!</p>
                <p className="text-indigo-800 text-xs mt-0.5">
                  Please complete your worker profile below. This configures your preferred language, regional work context, and worker details for employment records and grievance drafts.
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

          {successMessage && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3 text-emerald-800 text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="font-medium">{successMessage}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Required Section */}
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-amber-600" />
                <span>Core Worker Information (Required)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Legal Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  />
                </div>

                {/* Email (Readonly) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between gap-2">
                    <span>Account Email</span>
                    {user?.emailVerified && !isDemo && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 normal-case tracking-normal">
                        <CheckCircle2 className="w-3 h-3" />
                        Email Verified
                      </span>
                    )}
                  </label>
                  <input
                    type="email"
                    disabled
                    value={isDemo ? 'Interactive Demo Sandbox (Fictional)' : user?.email || ''}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-600 cursor-not-allowed"
                  />
                </div>

                {/* Preferred Language */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                    <span>Preferred Language <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    value={formData.preferredLanguage}
                    onChange={(e) =>
                      setFormData({ ...formData, preferredLanguage: e.target.value as SupportedLanguage })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  >
                    <option value="en">English (Global / Official)</option>
                    <option value="hi">हिंदी (Hindi - राष्ट्रभाषा / संपर्क)</option>
                    <option value="mr">मराठी (Marathi - महाराष्ट्र)</option>
                  </select>
                </div>

                {/* Occupation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                    <span>Primary Occupation <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  >
                    {COMMON_OCCUPATIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {occ}
                      </option>
                    ))}
                  </select>
                </div>

                {/* State */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>State / Work Jurisdiction <span className="text-rose-500">*</span></span>
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* District */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>District / Work Location <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Pune / Mumbai Suburban / Patna"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Optional Section */}
            <div className="pt-2">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <span>Contact & Experience Details (Optional)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Contact Phone</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  />
                </div>

                {/* Emergency Contact */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={formData.emergencyContact || ''}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    placeholder="Family member / Union rep"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  />
                </div>

                {/* Experience in Years */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Years of Experience</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.experienceYears ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        experienceYears: e.target.value ? parseInt(e.target.value, 10) : undefined,
                      })
                    }
                    placeholder="e.g. 5"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <p className="text-xs text-slate-600">
                Saved privately to your account with per-worker access controls.
              </p>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {profile && (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    View Dashboard
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{profile ? 'Update Profile' : 'Save & Continue'}</span>
                      {isNewUser && <ArrowRight className="w-4 h-4" />}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
