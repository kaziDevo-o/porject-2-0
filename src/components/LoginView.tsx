import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Languages,
  Lock,
  Mail,
  Shield,
  Sprout,
} from 'lucide-react';
import farmPastureImg from '../assets/images/farm_pasture_cows_1796020511646.jpg';
import farmGoatsPoultryImg from '../assets/images/farm_goats_poultry_1796020512496.jpg';
import { api, saveAuthSession } from '../lib/api';
import { type AppLanguage, translations } from '../lib/i18n';
import type { User } from '../types/livestock';

interface LoginViewProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onLoginSuccess: (user: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  language,
  onChangeLanguage,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('owner@farm.local');
  const [password, setPassword] = useState('pass123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [bgImgFailed, setBgImgFailed] = useState(false);

  const t = translations[language];

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setErrorMessage(null);

    if (!loginEmail.trim() || !loginPass.trim()) {
      setErrorMessage(t.emptyCredentialsError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.login(loginEmail.trim(), loginPass);
      saveAuthSession(response.token, response.user);
      onLoginSuccess(response.user);
    } catch (err: any) {
      setErrorMessage(
        language === 'bn' ? t.authFailedError : err.message || t.authFailedError
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const quickLoginAs = async (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('pass123');
    await performLogin(roleEmail, 'pass123');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Context Panel with Softly Blended Dairy Pasture Photo */}
      <div className="relative lg:w-5/12 bg-slate-900 text-white p-8 lg:p-12 flex flex-col justify-between overflow-hidden">
        {!heroImgFailed && (
          <img
            src={farmPastureImg}
            alt="Dairy cows grazing in sunlit green pasture"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-emerald-950/80 to-slate-900/90"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              {t.brandName}
            </span>
          </div>

          <h1 className="font-display text-3xl lg:text-4xl font-bold tracking-tight mt-12 text-balance leading-tight">
            {t.loginHeroTitle}
          </h1>
          <p className="text-slate-200 mt-4 text-base leading-relaxed max-w-md">
            {t.loginHeroDesc}
          </p>
        </div>

        <div className="relative z-10 mt-12 pt-8 border-t border-white/15 space-y-4">
          <p className="text-xs font-medium text-emerald-200">{t.rbacHeading}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <p className="font-semibold text-white">{t.ownerTitle}</p>
              <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                {t.ownerDesc}
              </p>
            </div>
            <div>
              <p className="font-semibold text-white">{t.workerTitle}</p>
              <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                {t.workerDesc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form with Subtle Farmyard Background */}
      <div className="relative flex-1 flex items-center justify-center p-6 sm:p-12 overflow-hidden bg-slate-50">
        {!bgImgFailed && (
          <img
            src={farmGoatsPoultryImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.09] pointer-events-none select-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-slate-50/70 via-slate-50/80 to-slate-100/90 pointer-events-none"
        />

        <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-8">
          {/* Language Switcher Row */}
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Languages className="w-4 h-4 text-slate-400" />
              <span>{language === 'bn' ? 'ভাষা নির্বাচন' : 'Language'}</span>
            </div>

            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('bn')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'bn'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {t.signInHeading}
            </h2>
            <p className="text-sm text-slate-500 mt-1">{t.signInSubtitle}</p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {t.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isSubmitting ? t.signingInBtn : t.signInBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-3">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.quickDemoHeading}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => quickLoginAs('owner@farm.local')}
                className="px-3.5 py-2.5 text-left rounded-lg border border-slate-200 bg-white hover:border-emerald-600 hover:bg-emerald-50/50 transition-colors cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-900">{t.quickOwnerTitle}</div>
                <div className="text-xs text-slate-500 font-mono truncate mt-0.5">
                  owner@farm.local
                </div>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => quickLoginAs('worker@farm.local')}
                className="px-3.5 py-2.5 text-left rounded-lg border border-slate-200 bg-white hover:border-emerald-600 hover:bg-emerald-50/50 transition-colors cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-900">{t.quickWorkerTitle}</div>
                <div className="text-xs text-slate-500 font-mono truncate mt-0.5">
                  worker@farm.local
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
