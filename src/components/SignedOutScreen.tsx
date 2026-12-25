import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Send,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Language } from '../types/hub';
import { ThemeMode } from '../utils/theme';
import {
  MAX_REQUEST_NOTE_LENGTH,
  validateEmailField,
  validateSignInForm,
} from '../utils/authValidation';
import { BrandMark } from './BrandMark';
import { LegalDocumentType, LegalModal } from './LegalModal';

export type AuthMode = 'signin' | 'reset';

export interface AccessRequestViewState {
  email: string;
  displayName: string;
  existingRequest: {
    note: string | null;
    requestedAtMs: number | null;
  } | null;
  isSubmitting: boolean;
  isChecking: boolean;
  onSubmit: (note: string) => Promise<void>;
  onCheckAgain: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export interface SignedOutScreenProps {
  language: Language;
  theme: ThemeMode;
  isSigningIn: boolean;
  notice: string | null;
  noticeTone?: 'warning' | 'success' | 'info';
  pendingVerificationEmail?: string | null;
  isResendingVerification?: boolean;
  accessRequest?: AccessRequestViewState | null;
  onGoogleSignIn: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<boolean>;
  onResendVerification?: () => Promise<void>;
  onClearNotice: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

const HERO_IMAGE_PATH = 'src/assets/images/aoc_wap_clean_water_1797770244879.jpg';

function resolveHeroImageUrl(): string {
  const baseUrl = import.meta.env?.BASE_URL ?? '/';
  return `${baseUrl}${HERO_IMAGE_PATH}`;
}

export const AuthLoadingScreen: React.FC<{ language: Language }> = ({ language }) => (
  <div className="min-h-[100dvh] w-full ambient-canvas flex items-center justify-center p-4 sm:p-6">
    <div className="glass-panel rounded-2xl px-8 py-7 flex flex-col items-center gap-3.5 text-center animate-fade-in-up">
      <BrandMark className="w-10 h-10" />
      <div className="flex items-center gap-2 text-sm text-[#5A5851]">
        <Loader2 className="w-4 h-4 text-[#0F5C5C] animate-spin" />
        <span>
          {language === 'km' ? 'កំពុងរៀបចំបទពិសោធន៍របស់អ្នក…' : 'Preparing your experience…'}
        </span>
      </div>
    </div>
  </div>
);

export const SignedOutScreen: React.FC<SignedOutScreenProps> = ({
  language,
  theme,
  isSigningIn,
  notice,
  noticeTone = 'warning',
  pendingVerificationEmail = null,
  isResendingVerification = false,
  accessRequest = null,
  onGoogleSignIn,
  onEmailSignIn,
  onResetPassword,
  onResendVerification,
  onClearNotice,
  onToggleLanguage,
  onToggleTheme,
}) => {
  const isKm = language === 'km';
  const [mode, setMode] = useState<AuthMode>('signin');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocumentType | null>(null);

  // Sign-in / reset form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  // Access request note state
  const [requestNote, setRequestNote] = useState(accessRequest?.existingRequest?.note ?? '');

  useEffect(() => {
    setRequestNote(accessRequest?.existingRequest?.note ?? '');
  }, [accessRequest?.email, accessRequest?.existingRequest?.note]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setLocalError(null);
    setResetSent(false);
    setShowPassword(false);
    onClearNotice();
  };

  const handleSubmitSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    onClearNotice();
    const check = validateSignInForm(email, password);
    if (!check.valid) {
      setLocalError(check.error ? check.error[language] : null);
      return;
    }
    await onEmailSignIn(email, password);
  };

  const handleSubmitReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    onClearNotice();
    const check = validateEmailField(email);
    if (!check.valid) {
      setLocalError(check.error ? check.error[language] : null);
      return;
    }
    const ok = await onResetPassword(email);
    if (ok) {
      setResetSent(true);
    }
  };

  const handleSubmitRequestAccess = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!accessRequest) return;
    setLocalError(null);
    onClearNotice();
    await accessRequest.onSubmit(requestNote);
  };

  const activeMessage = localError ?? notice;
  const activeTone = localError ? 'warning' : noticeTone;

  const alertStyles =
    activeTone === 'success'
      ? 'bg-[#EEF5F5] border-[#CFE0E0] text-[#0F5C5C]'
      : activeTone === 'info'
        ? 'bg-[#F2F1EC] border-[#E4E2DC] text-[#141413]'
        : 'bg-[#FBF6F0] border-[#EADBC8] text-[#9C5918]';

  const brandName = isKm
    ? 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO'
    : 'NGO Photography and Media Guide';

  return (
    <div className="min-h-[100dvh] w-full ambient-canvas flex flex-col transition-colors duration-200">
      {/* Frosted glass top bar with logo, theme toggle, and language toggle */}
      <header className="w-full glass-nav sticky top-0 z-30">
        <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 min-h-16 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#141413] truncate">
              {brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? isKm
                    ? 'ប្ដូរទៅផ្ទៃភ្លឺ'
                    : 'Switch to light mode'
                  : isKm
                    ? 'ប្ដូរទៅផ្ទៃងងឹត'
                    : 'Switch to dark mode'
              }
              aria-pressed={theme === 'dark'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="glass-btn w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#141413] cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#E5AD6A]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F5C5C]" />
              )}
            </button>

            <div
              className="inline-flex items-center gap-0.5 p-0.5 bg-[#F2F1EC] border border-[#E4E2DC] rounded-lg shrink-0"
              role="group"
              aria-label={isKm ? 'ជ្រើសរើសភាសា' : 'Language selector'}
            >
              <button
                type="button"
                onClick={() => {
                  if (language !== 'en') onToggleLanguage();
                }}
                aria-pressed={language === 'en'}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap min-h-[34px] ${
                  language === 'en'
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5A5851] hover:text-[#141413]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => {
                  if (language !== 'km') onToggleLanguage();
                }}
                aria-pressed={language === 'km'}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap min-h-[34px] ${
                  language === 'km'
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5A5851] hover:text-[#141413]'
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Editorial split-screen glassmorphism authentication experience */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-6 sm:py-10 lg:py-12 flex items-center justify-center">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch animate-fade-in-up">
          {/* Visual & Welcome Panel */}
          <section
            aria-label={isKm ? 'សារស្វាគមន៍' : 'Welcome'}
            data-protected-image="true"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className="lg:col-span-6 photo-frame relative rounded-2xl overflow-hidden bg-[#163434] text-white min-h-[260px] sm:min-h-[300px] lg:min-h-[600px] flex flex-col justify-between p-6 sm:p-8 lg:p-10 select-none"
          >
            {!heroImgFailed ? (
              <img
                src={resolveHeroImageUrl()}
                alt={
                  isKm
                    ? 'រូបភាពគំរូ៖ គ្រួសារជនបទកម្ពុជាដងទឹកស្អាត'
                    : 'Community storytelling documentary photograph'
                }
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#0F5C5C] via-[#134646] to-[#102A2A]"
              />
            )}

            {/* Measured contrast scrim for WCAG AA legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1E1E]/95 via-[#0B1E1E]/72 to-[#0B1E1E]/45"
            />

            <div className="relative z-10 flex flex-col justify-end flex-1 space-y-5 pt-16 lg:pt-0">
              <div className="space-y-2.5">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-white">
                  {isKm ? 'សូមស្វាគមន៍!' : 'Welcome!'}
                </h1>
                <p className="text-base sm:text-lg font-medium text-[#D6EAE8]">
                  {isKm
                    ? 'ស្វែងរក រុករក និងរក្សាការតភ្ជាប់។'
                    : 'Discover, explore, and stay connected.'}
                </p>
                <p className="text-sm sm:text-[15px] text-white/90 leading-relaxed max-w-md">
                  {isKm
                    ? 'ចូលគណនីដើម្បីស្វែងយល់ពីមាតិការបស់យើង ទទួលបានធនធានមានតម្លៃ និងរីករាយជាមួយបទពិសោធន៍រុករកប្រកបដោយសុវត្ថិភាព និងផ្ទាល់ខ្លួន។'
                    : 'Sign in to explore our content, access valuable resources, and enjoy a secure and personalized browsing experience.'}
                </p>
              </div>

              <div className="hidden sm:grid grid-cols-3 gap-4 pt-5 border-t border-white/20 text-xs text-white/90">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-medium text-white">
                    <Compass className="w-3.5 h-3.5 shrink-0 text-[#9AD0CB]" />
                    <span>{isKm ? 'ស្វែងរក' : 'Discover'}</span>
                  </div>
                  <p className="text-white/75 leading-relaxed">
                    {isKm ? 'មាតិកា និងគំនិតរៀបចំយ៉ាងច្បាស់' : 'Curated stories and visual guides.'}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-medium text-white">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#9AD0CB]" />
                    <span>{isKm ? 'ធនធាន' : 'Resources'}</span>
                  </div>
                  <p className="text-white/75 leading-relaxed">
                    {isKm ? 'ឧបករណ៍សិក្សា និងបញ្ជីពិនិត្យ' : 'Practical learning and field checklists.'}
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-medium text-white">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#9AD0CB]" />
                    <span>{isKm ? 'សុវត្ថិភាព' : 'Protected'}</span>
                  </div>
                  <p className="text-white/75 leading-relaxed">
                    {isKm ? 'ការពារឯកជនភាពគ្រប់ពេល' : 'Private and secure authentication.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Authentication / Request Access Card Column */}
          <section
            aria-label={
              accessRequest
                ? isKm
                  ? 'ស្នើសុំការចូលប្រើ'
                  : 'Request access'
                : mode === 'reset'
                  ? isKm
                    ? 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ'
                    : 'Reset password'
                  : isKm
                    ? 'ចូលគណនី'
                    : 'Sign in'
            }
            className="lg:col-span-6 glass-panel rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col justify-center"
          >
            <div className="w-full max-w-md mx-auto space-y-6 transition-opacity duration-200">
              {accessRequest ? (
                <>
                  <div className="space-y-1.5">
                    <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#141413]">
                      {accessRequest.existingRequest
                        ? isKm
                          ? 'បានផ្ញើសំណើសុំចូលប្រើ'
                          : 'Access request sent'
                        : isKm
                          ? 'ស្នើសុំការចូលប្រើ'
                          : 'Request access'}
                    </h2>
                    <p className="text-sm text-[#5A5851] leading-relaxed">
                      {accessRequest.existingRequest
                        ? isKm
                          ? 'គណនីរបស់អ្នកមិនទាន់ត្រូវបានចែករំលែកទេ។ សំណើរបស់អ្នកកំពុងរង់ចាំការពិនិត្យ។'
                          : 'Your account has not been shared yet. Your request is waiting for review.'
                        : isKm
                          ? 'គណនីរបស់អ្នកមិនទាន់ត្រូវបានចែករំលែកទេ។ សូមផ្ញើសំណើដើម្បីទទួលបានសិទ្ធិចូលប្រើ។'
                          : 'Your account does not have access yet. Send a quick request to ask for access.'}
                    </p>
                  </div>

                  {/* Signed-in account summary */}
                  <div className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-3.5 py-2.5 flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#0F5C5C] shrink-0" />
                    <div className="min-w-0 flex-1">
                      {accessRequest.displayName && (
                        <p className="text-xs font-semibold text-[#141413] truncate">
                          {accessRequest.displayName}
                        </p>
                      )}
                      <p className="text-xs text-[#5A5851] truncate">{accessRequest.email}</p>
                    </div>
                  </div>

                  {/* Feedback Banner */}
                  {activeMessage && (
                    <div
                      role={activeTone === 'success' ? 'status' : 'alert'}
                      className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2.5 ${alertStyles}`}
                    >
                      {activeTone === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <p className="flex-1">{activeMessage}</p>
                    </div>
                  )}

                  {accessRequest.existingRequest && !activeMessage && (
                    <div
                      role="status"
                      className="rounded-lg border border-[#CFE0E0] bg-[#EEF5F5] px-3.5 py-3 text-xs text-[#0F5C5C] flex items-start gap-2.5 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-medium">
                          {isKm
                            ? 'សំណើរបស់អ្នកត្រូវបានកត់ត្រារួចហើយ។'
                            : 'We received your request.'}
                        </p>
                        {accessRequest.existingRequest.requestedAtMs && (
                          <p className="text-[11px] opacity-85">
                            {new Date(accessRequest.existingRequest.requestedAtMs).toLocaleString(
                              isKm ? 'km-KH' : 'en-US',
                              { dateStyle: 'medium', timeStyle: 'short' }
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => void handleSubmitRequestAccess(e)}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="request-note"
                          className="block text-xs font-medium text-[#141413]"
                        >
                          {isKm ? 'សារខ្លី (ជាជម្រើស)' : 'Message (optional)'}
                        </label>
                        <span className="text-[11px] text-[#5A5851] tabular-nums">
                          {requestNote.length}/{MAX_REQUEST_NOTE_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id="request-note"
                        rows={3}
                        maxLength={MAX_REQUEST_NOTE_LENGTH}
                        value={requestNote}
                        onChange={(e) => setRequestNote(e.target.value)}
                        placeholder={
                          isKm
                            ? 'ឧ. ក្រុមការងារ ឬគម្រោងដែលអ្នកត្រូវការ…'
                            : 'Share your team or project so we can review quickly…'
                        }
                        className="glass-input w-full px-3 py-2.5 text-sm rounded-lg placeholder:text-[#86837A] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={accessRequest.isSubmitting || accessRequest.isChecking}
                      className="glass-btn-primary w-full min-h-[44px] px-4 py-2.5 text-sm font-medium bg-[#0F5C5C] text-white rounded-lg hover:bg-[#0A4646] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                    >
                      {accessRequest.isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>
                        {accessRequest.isSubmitting
                          ? isKm
                            ? 'កំពុងផ្ញើ…'
                            : 'Sending request…'
                          : accessRequest.existingRequest
                            ? isKm
                              ? 'ធ្វើបច្ចុប្បន្នភាពសំណើ'
                              : 'Update request'
                            : isKm
                              ? 'ស្នើសុំការចូលប្រើ'
                              : 'Request access'}
                      </span>
                    </button>
                  </form>

                  <div className="pt-4 border-t border-[#E4E2DC] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => void accessRequest.onCheckAgain()}
                      disabled={accessRequest.isChecking || accessRequest.isSubmitting}
                      className="px-3.5 py-2 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-lg hover:bg-[#E1EFEF] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${accessRequest.isChecking ? 'animate-spin' : ''}`}
                      />
                      <span>{isKm ? 'ពិនិត្យសិទ្ធិម្ដងទៀត' : 'Check access again'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void accessRequest.onSignOut()}
                      disabled={accessRequest.isChecking || accessRequest.isSubmitting}
                      className="px-3.5 py-2 text-xs font-medium text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isKm ? 'ចាកចេញ' : 'Sign out'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Card Heading (Sign in only / Password Reset) */}
                  {mode !== 'reset' ? (
                    <div className="space-y-1.5">
                      <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#141413]">
                        {isKm ? 'ចូលគណនីរបស់អ្នក' : 'Sign in to your account'}
                      </h2>
                      <p className="text-sm text-[#5A5851]">
                        {isKm
                          ? 'ជ្រើសរើស Google ឬអ៊ីមែលរបស់អ្នក។ ប្រសិនបើមិនទាន់ត្រូវបានចែករំលែក អ្នកអាចស្នើសុំការចូលប្រើបាន។'
                          : 'Sign in with Google or email. If your account is not shared yet, you can request access.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C5C] hover:text-[#0A4646] cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>{isKm ? 'ត្រឡប់ទៅការចូលគណនី' : 'Back to sign in'}</span>
                      </button>
                      <div className="space-y-1.5">
                        <h2 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#141413]">
                          {isKm ? 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ' : 'Reset your password'}
                        </h2>
                        <p className="text-sm text-[#5A5851]">
                          {isKm
                            ? 'បញ្ចូលអ៊ីមែលរបស់អ្នក ហើយយើងនឹងផ្ញើតំណដើម្បីបង្កើតពាក្យសម្ងាត់ថ្មី។'
                            : 'Enter your email address and we will send you a link to set a new password.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Feedback Banner */}
                  {activeMessage && (
                    <div
                      role={activeTone === 'success' ? 'status' : 'alert'}
                      className={`rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2.5 ${alertStyles}`}
                    >
                      {activeTone === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1.5 flex-1">
                        <p>{activeMessage}</p>
                        {pendingVerificationEmail && onResendVerification && (
                          <button
                            type="button"
                            onClick={() => void onResendVerification()}
                            disabled={isResendingVerification}
                            className="text-xs font-semibold underline underline-offset-2 text-[#0F5C5C] hover:text-[#0A4646] cursor-pointer disabled:opacity-50"
                          >
                            {isResendingVerification
                              ? isKm
                                ? 'កំពុងផ្ញើ…'
                                : 'Sending…'
                              : isKm
                                ? 'ផ្ញើអ៊ីមែលផ្ទៀងផ្ទាត់ម្ដងទៀត'
                                : 'Resend verification email'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Google Sign-In button */}
                  {mode !== 'reset' && (
                    <>
                      <button
                        type="button"
                        onClick={onGoogleSignIn}
                        disabled={isSigningIn}
                        className="gsi-material-button !max-w-none !w-full"
                      >
                        <div className="gsi-material-button-content-wrapper">
                          {isSigningIn ? (
                            <Loader2 className="w-4 h-4 text-[#0F5C5C] animate-spin" />
                          ) : (
                            <div className="gsi-material-button-icon" aria-hidden="true">
                              <svg
                                version="1.1"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 48 48"
                                className="block w-full h-full"
                              >
                                <path
                                  fill="#EA4335"
                                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                                />
                                <path
                                  fill="#4285F4"
                                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                                />
                                <path
                                  fill="#FBBC05"
                                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                                />
                                <path
                                  fill="#34A853"
                                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                                />
                                <path fill="none" d="M0 0h48v48H0z" />
                              </svg>
                            </div>
                          )}
                          <span className="gsi-material-button-contents">
                            {isKm ? 'ចូលដោយប្រើ Google' : 'Sign in with Google'}
                          </span>
                        </div>
                      </button>

                      <div className="relative flex items-center" aria-hidden="true">
                        <div className="flex-grow border-t border-[#E4E2DC]" />
                        <span className="px-3 text-xs text-[#5A5851] whitespace-nowrap">
                          {isKm ? 'ឬបន្តដោយប្រើអ៊ីមែល' : 'or continue with email'}
                        </span>
                        <div className="flex-grow border-t border-[#E4E2DC]" />
                      </div>
                    </>
                  )}

                  {/* Sign-In Form */}
                  {mode === 'signin' && (
                    <form onSubmit={(e) => void handleSubmitSignIn(e)} className="space-y-4" noValidate>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="auth-email"
                          className="block text-xs font-medium text-[#141413]"
                        >
                          {isKm ? 'អាសយដ្ឋានអ៊ីមែល' : 'Email address'}
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#5A5851] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="auth-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="glass-input w-full min-h-[44px] pl-9 pr-3 py-2.5 text-sm rounded-lg placeholder:text-[#86837A]"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="auth-password"
                            className="block text-xs font-medium text-[#141413]"
                          >
                            {isKm ? 'ពាក្យសម្ងាត់' : 'Password'}
                          </label>
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="text-xs font-medium text-[#0F5C5C] hover:text-[#0A4646] cursor-pointer whitespace-nowrap"
                          >
                            {isKm ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot password?'}
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-[#5A5851] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="auth-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isKm ? 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក' : 'Enter your password'}
                            className="glass-input w-full min-h-[44px] pl-9 pr-11 py-2.5 text-sm rounded-lg placeholder:text-[#86837A]"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? isKm
                                  ? 'លាក់ពាក្យសម្ងាត់'
                                  : 'Hide password'
                                : isKm
                                  ? 'បង្ហាញពាក្យសម្ងាត់'
                                  : 'Show password'
                            }
                            aria-pressed={showPassword}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-md text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSigningIn}
                        className="glass-btn-primary w-full min-h-[44px] px-4 py-2.5 text-sm font-medium bg-[#0F5C5C] text-white rounded-lg hover:bg-[#0A4646] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                      >
                        {isSigningIn && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>
                          {isSigningIn
                            ? isKm
                              ? 'កំពុងចូល…'
                              : 'Signing in…'
                            : isKm
                              ? 'ចូលគណនី'
                              : 'Sign in'}
                        </span>
                      </button>
                    </form>
                  )}

                  {/* Password Recovery Form */}
                  {mode === 'reset' && (
                    <form onSubmit={(e) => void handleSubmitReset(e)} className="space-y-4" noValidate>
                      {resetSent ? (
                        <div
                          role="status"
                          className="rounded-lg border border-[#CFE0E0] bg-[#EEF5F5] px-4 py-3.5 text-xs text-[#0F5C5C] space-y-2 leading-relaxed"
                        >
                          <div className="flex items-center gap-2 font-semibold">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{isKm ? 'សូមពិនិត្យអ៊ីមែលរបស់អ្នក' : 'Check your inbox'}</span>
                          </div>
                          <p>
                            {isKm
                              ? 'ប្រសិនបើមានគណនីភ្ជាប់ជាមួយអ៊ីមែលនេះ តំណកំណត់ពាក្យសម្ងាត់ឡើងវិញត្រូវបានផ្ញើទៅហើយ។'
                              : 'If an account exists for this email address, a password reset link has been sent.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => switchMode('signin')}
                            className="mt-1 inline-flex items-center gap-1.5 font-semibold underline underline-offset-2 cursor-pointer"
                          >
                            {isKm ? 'ត្រឡប់ទៅការចូលគណនី' : 'Return to sign in'}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            <label
                              htmlFor="reset-email"
                              className="block text-xs font-medium text-[#141413]"
                            >
                              {isKm ? 'អាសយដ្ឋានអ៊ីមែល' : 'Email address'}
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 text-[#5A5851] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reset-email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                className="glass-input w-full min-h-[44px] pl-9 pr-3 py-2.5 text-sm rounded-lg placeholder:text-[#86837A]"
                                required
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={isSigningIn}
                            className="glass-btn-primary w-full min-h-[44px] px-4 py-2.5 text-sm font-medium bg-[#0F5C5C] text-white rounded-lg hover:bg-[#0A4646] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                          >
                            {isSigningIn && <Loader2 className="w-4 h-4 animate-spin" />}
                            <span>
                              {isSigningIn
                                ? isKm
                                  ? 'កំពុងផ្ញើ…'
                                  : 'Sending link…'
                                : isKm
                                  ? 'ផ្ញើតំណកំណត់ឡើងវិញ'
                                  : 'Send reset link'}
                            </span>
                          </button>
                        </>
                      )}
                    </form>
                  )}

                  {/* Quiet security reassurance & legal notice (no admin hints or stats) */}
                  <div className="pt-4 border-t border-[#E4E2DC] space-y-2 text-xs text-[#5A5851]">
                    <div className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0F5C5C] shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        {isKm
                          ? 'ការផ្ទៀងផ្ទាត់មានសុវត្ថិភាព និងការការពារឯកជនភាព។ ដោយបន្ត អ្នកយល់ព្រមលើ '
                          : 'Protected sign-in and private browsing. By continuing, you agree to our '}
                        <button
                          type="button"
                          onClick={() => setLegalDoc('terms')}
                          className="font-medium text-[#141413] underline underline-offset-2 hover:text-[#0F5C5C] cursor-pointer"
                        >
                          {isKm ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Use'}
                        </button>
                        {isKm ? ' និង ' : ' and '}
                        <button
                          type="button"
                          onClick={() => setLegalDoc('privacy')}
                          className="font-medium text-[#141413] underline underline-offset-2 hover:text-[#0F5C5C] cursor-pointer"
                        >
                          {isKm ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
                        </button>
                        {isKm ? '។' : '.'}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Quiet minimal frosted footer */}
      <footer className="glass-nav border-b-0 border-t border-[#E4E2DC]">
        <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5A5851]">
          <p>{brandName}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="hover:text-[#0F5C5C] transition-colors cursor-pointer"
            >
              {isKm ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Use'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="hover:text-[#0F5C5C] transition-colors cursor-pointer"
            >
              {isKm ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
            </button>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <LegalModal
          document={legalDoc}
          language={language}
          onClose={() => setLegalDoc(null)}
          onSwitch={setLegalDoc}
        />
      )}
    </div>
  );
};
