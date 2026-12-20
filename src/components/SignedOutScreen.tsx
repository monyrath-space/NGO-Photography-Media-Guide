import React from 'react';
import { FolderSync, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Language } from '../types/hub';

interface SignedOutScreenProps {
  language: Language;
  isSigningIn: boolean;
  notice: string | null;
  onSignIn: () => void;
  onToggleLanguage: () => void;
}

export const AuthLoadingScreen: React.FC<{ language: Language }> = ({ language }) => (
  <div className="min-h-[100dvh] w-full bg-[#FAFAF8] text-[#141413] flex items-center justify-center p-4 sm:p-6 lg:p-10">
    <div className="flex flex-col items-center gap-3 text-center">
      <Loader2 className="w-6 h-6 text-[#0F5C5C] animate-spin" />
      <p className="text-sm text-[#5A5851]">
        {language === 'km' ? 'កំពុងពិនិត្យការចូលគណនី…' : 'Checking your sign-in status…'}
      </p>
    </div>
  </div>
);

export const SignedOutScreen: React.FC<SignedOutScreenProps> = ({
  language,
  isSigningIn,
  notice,
  onSignIn,
  onToggleLanguage,
}) => {
  const isKm = language === 'km';

  return (
    <div className="min-h-[100dvh] w-full bg-[#FAFAF8] text-[#141413] flex flex-col">
      {/* Quiet top bar with wordmark and language switcher */}
      <header className="border-b border-[#E4E2DC] bg-[#FAFAF8]">
        <div className="w-full px-4 sm:px-6 lg:px-10 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <span className="font-display text-lg font-semibold tracking-tight text-[#141413]">
            {isKm ? 'AOC រូបថត' : 'NGO Photography and Media Guide'}
          </span>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-4 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] transition-colors cursor-pointer"
          >
            {isKm ? 'EN' : 'ខ្មែរ'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full flex items-center justify-center px-4 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        <div className="w-full max-w-5xl min-w-0 bg-white border border-[#E4E2DC] rounded-2xl p-5 sm:p-8 lg:p-10 shadow-xs space-y-8">
          <div className="space-y-3 text-center">
            <p className="text-xs font-medium tracking-wide uppercase text-[#0F5C5C]">
              {isKm
                ? 'Asian Outreach Cambodia · បណ្ណាល័យបណ្តុះបណ្តាលផ្ទៃក្នុង'
                : 'Asian Outreach Cambodia · Visual Photography Hub'}
            </p>
            <h1 className="font-display break-words text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#141413] leading-tight">
              {isKm
                ? 'ចូលគណនីដើម្បីមើល និងរក្សាទុករូបភាពគំរូ'
                : 'Sign in to access the Photography Hub'}
            </h1>
            <p className="text-sm text-[#5A5851] leading-relaxed max-w-md mx-auto">
              {isKm
                ? 'ចូលដោយប្រើគណនី Google របស់អ្នក ដើម្បីចូលមើលវិចិត្រសាលទាំង ៦ និងភ្ជាប់ Google Drive សម្រាប់រៀបចំថតរូបភាពគំរូ។'
                : 'Sign in with Google to open all 6 project galleries (180 reference cards) and connect Google Drive to organize reference photos into project folders.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            <div className="bg-[#FAFAF8] border border-[#E4E2DC] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#0F5C5C]">
                <FolderSync className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold">
                  {isKm ? 'ភ្ជាប់ Google Drive' : 'Google Drive Folders'}
                </span>
              </div>
              <p className="text-xs text-[#5A5851] leading-relaxed">
                {isKm
                  ? 'រក្សាទុករូបភាពគំរូទាំងអស់ទៅក្នុងថត WAP, ACTS, FEP, THC, CLD និង Team ដោយស្វ័យប្រវត្តិ។'
                  : 'Saves reference photos into matching WAP, ACTS, FEP, THC, CLD, and Team folders created by this app.'}
              </p>
            </div>

            <div className="bg-[#FAFAF8] border border-[#E4E2DC] rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#0F5C5C]">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold">
                  {isKm ? 'សិទ្ធិមើល និងកែប្រែ' : 'Protected View-Only Sharing'}
                </span>
              </div>
              <p className="text-xs text-[#5A5851] leading-relaxed">
                {isKm
                  ? 'គណនីម្ចាស់អាចកែប្រែ និងចែករំលែកបានទាំងអស់។ អ្នកប្រើប្រាស់ផ្សេងទៀតអាចមើលតែប៉ុណ្ណោះ។'
                  : 'Only the hub owner can edit cards, upload photos, and manage sharing. Shared team members have view-only access.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="gsi-material-button"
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
                      style={{ display: 'block' }}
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
                  {isSigningIn
                    ? isKm
                      ? 'កំពុងចូល…'
                      : 'Signing in…'
                    : isKm
                      ? 'ចូលដោយប្រើ Google'
                      : 'Sign in with Google'}
                </span>
              </div>
            </button>

            {notice && (
              <div
                role="alert"
                className="w-full max-w-md bg-[#FBF6F0] border border-[#EADBC8] rounded-lg px-4 py-2.5 text-xs text-[#9C5918] text-center"
              >
                {notice}
              </div>
            )}

            <div className="flex items-start gap-2 text-xs text-[#5A5851] max-w-md pt-2 border-t border-[#E4E2DC]">
              <ShieldCheck className="w-4 h-4 text-[#0F5C5C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isKm
                  ? 'កម្មវិធីនេះចូលប្រើតែថត និងឯកសារ Google Drive ដែលបង្កើតដោយកម្មវិធីនេះផ្ទាល់ប៉ុណ្ណោះ ដោយមិនប៉ះពាល់ឯកសារផ្សេងៗរបស់អ្នកឡើយ។'
                  : 'This app only accesses the Google Drive folders and files it creates—your other Drive files remain untouched.'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
