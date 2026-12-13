/**
 * @license
 * Akhanei.Com — Unified Customer, Vendor & Advertiser Authentication Modal
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_ICON, handleMediaError } from '../../utils/media';
import { ResponsiveModal } from '../common/ResponsiveModal';
import { UserRole } from '../../types';
import { getActiveReferralCode } from '../../utils/referral';
import { BANGLADESH_GEO } from '../../data/bangladeshGeo';
import {
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  X
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    login,
    loginWithPhone,
    loginWithSocial,
    register,
    changePassword,
    language,
    t
  } = useApp();
  const isEn = language === 'en';

  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');
  const [phoneInput, setPhoneInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [phoneUserName, setPhoneUserName] = useState('');
  const [phoneDistrict, setPhoneDistrict] = useState('Dhaka');
  const [showPin, setShowPin] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');

  // Change password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verifyMethod, setVerifyMethod] = useState<'phone' | 'email'>('phone');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allDistrictOptions = React.useMemo(() => {
    const pairs: { division: string; district: string }[] = [];
    Object.entries(BANGLADESH_GEO).forEach(([div, distObj]) => {
      Object.keys(distObj).forEach(dist => pairs.push({ division: div, district: dist }));
    });
    return pairs;
  }, []);

  const handleClose = () => {
    setIsAuthModalOpen(false);
    if (
      typeof window !== 'undefined' &&
      ['#login', '#register', '#signup', '#reset-password', '#forgot-password'].includes(
        window.location.hash.toLowerCase()
      )
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handlePhoneLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const matchedGeo = allDistrictOptions.find(d => d.district === phoneDistrict);
    const res = await loginWithPhone({
      phone: phoneInput.trim(),
      pin: pinInput.trim(),
      name: phoneUserName.trim() || undefined,
      division: matchedGeo?.division || 'Dhaka',
      district: phoneDistrict || 'Dhaka',
      role: 'customer'
    });
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await login(identifier, password, false);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await register({
      name,
      phone,
      email,
      password,
      role: selectedRole
    });
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword !== confirmPassword) {
      setErrorMsg(
        isEn
          ? 'New password and confirmation password do not match.'
          : 'নতুন পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।'
      );
      return;
    }
    setIsSubmitting(true);
    const res = await changePassword(identifier, oldPassword, newPassword, verifyMethod);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setErrorMsg(res.error);
    }
  };

  return (
    <ResponsiveModal
      isOpen={isAuthModalOpen}
      onClose={handleClose}
      maxWidthClass="max-w-md"
      zIndexClass="z-[90]"
      bodyClassName="p-4 sm:p-5"
      title={
        authModalMode === 'login'
          ? t('auth.title_login')
          : authModalMode === 'register'
          ? t('auth.title_register')
          : t('auth.title_reset')
      }
      subtitle={
        authModalMode === 'login'
          ? t('auth.sub_login')
          : authModalMode === 'register'
          ? t('auth.sub_register')
          : t('auth.sub_reset')
      }
      footer={
        <button
          type="button"
          onClick={handleClose}
          className="w-full min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-4 w-4" />
          <span>{t('common.close')}</span>
        </button>
      }
    >
      {/* Modal Brand Logo */}
      <div className="flex justify-center mb-4">
        <img
          src={BRAND_LOGO_IMAGE}
          alt={isEn ? 'Akhanei.Com' : 'এখানেই (Akhanei.Com)'}
          width={160}
          height={56}
          onError={e => handleMediaError(e, BRAND_LOGO_ICON)}
          className="h-12 sm:h-16 w-auto max-w-[180px] rounded-xl object-contain shadow-sm"
        />
      </div>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-4 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <button
          type="button"
          onClick={() => {
            setAuthModalMode('login');
            setErrorMsg(null);
          }}
          className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
            authModalMode === 'login'
              ? 'bg-white shadow text-blue-700 dark:bg-slate-900 dark:text-blue-400'
              : 'hover:text-slate-900'
          }`}
        >
          <Phone className="h-4 w-4" /> {t('auth.tab_login')}
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthModalMode('register');
            setErrorMsg(null);
          }}
          className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
            authModalMode === 'register'
              ? 'bg-white shadow text-blue-700 dark:bg-slate-900 dark:text-blue-400'
              : 'hover:text-slate-900'
          }`}
        >
          <UserPlus className="h-4 w-4" /> {t('auth.tab_register')}
        </button>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* 1. LOGIN FORM: Primary Phone+PIN 1-Step Flow + Toggle to Email */}
      {authModalMode === 'login' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('phone');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors ${
                loginMethod === 'phone'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Phone className="h-3.5 w-3.5" /> {t('auth.method_phone')}
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('email');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors ${
                loginMethod === 'email'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Mail className="h-3.5 w-3.5" /> {t('auth.method_email')}
            </button>
          </div>

          {loginMethod === 'phone' ? (
            <form onSubmit={handlePhoneLoginSubmit} className="space-y-3.5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{t('auth.phone_tip')}</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t('auth.phone_label')}
                </label>
                <input
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t('auth.pin_label')}
                </label>
                <div className="relative">
                  <input
                    type={showPin ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder={t('auth.pin_placeholder')}
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin(prev => !prev)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                    aria-label="Toggle PIN visibility"
                  >
                    {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {t('auth.name_optional')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('auth.name_placeholder')}
                    value={phoneUserName}
                    onChange={e => setPhoneUserName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-blue-700" /> {t('auth.district_optional')}
                  </label>
                  <select
                    value={phoneDistrict}
                    onChange={e => setPhoneDistrict(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {allDistrictOptions.map(d => (
                      <option key={`${d.division}-${d.district}`} value={d.district}>
                        {d.district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-800 transition-colors disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>{isSubmitting ? t('auth.btn_phone_submitting') : t('auth.btn_phone_submit')}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t('auth.email_label')}
                </label>
                <input
                  type="email"
                  required
                  placeholder="user@akhanei.com"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {t('auth.password_label')}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalMode('change_password');
                      setErrorMsg(null);
                    }}
                    className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    {t('auth.forgot_password')}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder={t('auth.password_placeholder')}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                <span>{isSubmitting ? t('auth.btn_email_submitting') : t('auth.btn_email_submit')}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* 2. REGISTRATION FORM */}
      {authModalMode === 'register' && (
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          {getActiveReferralCode() && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200">
              {isEn ? 'Active referral code:' : 'আমন্ত্রণ / রেফারেল কোড সক্রিয় রয়েছে:'}{' '}
              <span className="font-mono font-bold">{getActiveReferralCode()}</span>
            </div>
          )}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('auth.full_name')}</label>
            <input
              type="text"
              required
              placeholder={t('auth.name_placeholder')}
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('auth.mobile_required')}</label>
              <input
                type="text"
                required
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('auth.email_required')}</label>
              <input
                type="email"
                required
                placeholder="user@akhanei.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('auth.role_label')}</label>
            <select
              value={selectedRole}
              onChange={e => setSelectedRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="customer">{t('auth.role_customer')}</option>
              <option value="guardian">{t('auth.role_guardian')}</option>
              <option value="tutor">{t('auth.role_tutor')}</option>
              <option value="student">{t('auth.role_student')}</option>
              <option value="approved_vendor">{t('auth.role_vendor')}</option>
              <option value="reseller">{t('auth.role_reseller')}</option>
              <option value="classified_seller">{t('auth.role_classified')}</option>
              <option value="advertiser">{t('auth.role_advertiser')}</option>
              <option value="affiliate_marketer">{t('auth.role_affiliate')}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{t('auth.set_password')}</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder={t('auth.set_password_ph')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-2 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isSubmitting ? t('auth.btn_register_submitting') : t('auth.btn_register_submit')}</span>
          </button>
        </form>
      )}

      {/* 3. CHANGE / RESET PASSWORD OR PIN FORM */}
      {authModalMode === 'change_password' && (
        <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5">
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300">
            {verifyMethod === 'phone'
              ? isEn
                ? 'Signed-in mobile accounts can update their 4+ digit secret PIN below after verifying their current PIN.'
                : 'লগইন করা মোবাইল অ্যাকাউন্টধারীরা বর্তমান পিন যাচাই করে নিচের ফর্মে নতুন ৪+ সংখ্যার গোপন পিন সেট করতে পারবেন।'
              : isEn
              ? 'Enter your registered email address to receive an official password reset link.'
              : 'পাসওয়ার্ড রিসেট করতে আপনার নিবন্ধিত ইমেইল এড্রেস লিখুন — অফিশিয়াল রিসেট লিংক পাঠানো হবে।'}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isEn ? 'Select reset / update method *' : 'মাধ্যম নির্বাচন করুন *'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setVerifyMethod('phone');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold border ${
                  verifyMethod === 'phone'
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Phone className="h-3.5 w-3.5" /> {isEn ? 'Mobile PIN' : 'মোবাইল পিন'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifyMethod('email');
                  setErrorMsg(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold border ${
                  verifyMethod === 'email'
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Mail className="h-3.5 w-3.5" /> {isEn ? 'Email Reset' : 'ইমেইল রিসেট'}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {verifyMethod === 'phone'
                ? isEn
                  ? 'Registered Mobile Number *'
                  : 'আপনার নিবন্ধিত মোবাইল নম্বর *'
                : isEn
                ? 'Registered Email Address *'
                : 'আপনার নিবন্ধিত ইমেইল *'}
            </label>
            <input
              type={verifyMethod === 'phone' ? 'tel' : 'email'}
              required
              placeholder={verifyMethod === 'phone' ? '01XXXXXXXXX' : 'user@akhanei.com'}
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {verifyMethod === 'phone' && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isEn ? 'Current Secret PIN *' : 'বর্তমান গোপন পিন *'}
                </label>
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder={isEn ? 'Enter current PIN' : 'বর্তমান পিন লিখুন'}
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isEn ? 'New Secret PIN *' : 'নতুন গোপন পিন *'}
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder={isEn ? 'Minimum 4 digits/characters' : 'কমপক্ষে ৪ সংখ্যার নতুন পিন'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 pr-10 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(prev => !prev)}
                    className="absolute right-3 top-2 text-slate-500 hover:text-slate-800 dark:text-slate-300"
                    aria-label={isEn ? 'Toggle PIN visibility' : 'পিন দেখুন বা লুকান'}
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isEn ? 'Confirm New PIN *' : 'নতুন পিন নিশ্চিত করুন *'}
                </label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={4}
                  placeholder={isEn ? 'Re-enter new PIN' : 'পুনরায় নতুন পিন লিখুন'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3 text-xs font-bold text-white shadow-md hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {isSubmitting
                ? isEn
                  ? 'Processing...'
                  : 'যাচাই করা হচ্ছে...'
                : verifyMethod === 'phone'
                ? isEn
                  ? 'Update Secret PIN'
                  : 'গোপন পিন পরিবর্তন করুন'
                : isEn
                ? 'Send Password Reset Link'
                : 'রিসেট লিংক পাঠান'}
            </span>
          </button>
        </form>
      )}

      {/* Real Google OAuth Sign-In */}
      {authModalMode !== 'change_password' && (
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-center text-xs font-semibold text-slate-500 mb-3">
            {t('auth.google_or')}
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={async () => {
              setErrorMsg(null);
              setIsSubmitting(true);
              const res = await loginWithSocial('google', selectedRole);
              setIsSubmitting(false);
              if (!res.success && res.error) setErrorMsg(res.error);
            }}
            className="w-full min-h-[42px] flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{t('auth.google_btn')}</span>
          </button>
        </div>
      )}
    </ResponsiveModal>
  );
};
