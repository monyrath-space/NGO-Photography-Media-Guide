import React, { useEffect } from 'react';
import { FileText, ShieldCheck, X } from 'lucide-react';
import { Language } from '../types/hub';

export type LegalDocumentType = 'terms' | 'privacy';

interface LegalModalProps {
  document: LegalDocumentType;
  language: Language;
  onClose: () => void;
  onSwitch: (doc: LegalDocumentType) => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  document: activeDoc,
  language,
  onClose,
  onSwitch,
}) => {
  const isKm = language === 'km';

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isPrivacy = activeDoc === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="animate-modal-backdrop fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel glass-modal w-full max-w-2xl max-h-[88vh] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#D4E1E4] bg-[#F4F7F5]/75 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {isPrivacy ? (
              <ShieldCheck className="w-5 h-5 text-[#167D91] shrink-0" />
            ) : (
              <FileText className="w-5 h-5 text-[#167D91] shrink-0" />
            )}
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-semibold text-[#102B3F] truncate"
            >
              {isPrivacy
                ? isKm
                  ? 'គោលការណ៍ឯកជនភាព'
                  : 'Privacy Policy'
                : isKm
                  ? 'លក្ខខណ្ឌប្រើប្រាស់'
                  : 'Terms of Use'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isKm ? 'បិទ' : 'Close'}
            className="p-2 rounded-lg text-[#536773] hover:bg-[#EAF1F2] hover:text-[#102B3F] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean segmented document switcher */}
        <div className="px-5 sm:px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EAF1F2] rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeDoc === 'terms'}
              onClick={() => onSwitch('terms')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeDoc === 'terms'
                  ? 'bg-white text-[#102B3F] shadow-xs'
                  : 'text-[#536773] hover:text-[#102B3F]'
              }`}
            >
              {isKm ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Use'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeDoc === 'privacy'}
              onClick={() => onSwitch('privacy')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeDoc === 'privacy'
                  ? 'bg-white text-[#102B3F] shadow-xs'
                  : 'text-[#536773] hover:text-[#102B3F]'
              }`}
            >
              {isKm ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5 text-sm text-[#536773] leading-relaxed">
          {isPrivacy ? (
            <>
              <p className="text-xs text-[#647782]">
                {isKm ? 'ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ ខែធ្នូ ២០២៦' : 'Last updated: December 2026'}
              </p>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '១. ព័ត៌មានដែលយើងប្រើប្រាស់' : '1. Information We Process'}
                </h3>
                <p>
                  {isKm
                    ? 'នៅពេលអ្នកចូលគណនី ឬស្នើសុំសិទ្ធិប្រើប្រាស់ យើងប្រើតែព័ត៌មានគណនីមូលដ្ឋាន (ឈ្មោះ អាសយដ្ឋានអ៊ីមែល និងស្ថានភាពផ្ទៀងផ្ទាត់) រួមជាមួយកំណត់ត្រាសកម្មភាពប្រើប្រាស់ផ្ទៃក្នុង។'
                    : 'When you sign in or request access, we process essential account details—such as your name, email address, and verification status—together with internal activity records needed to manage secure access.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '២. ការរក្សាទុក និងការការពារទិន្នន័យ' : '2. How Your Data Is Protected'}
                </h3>
                <p>
                  {isKm
                    ? 'ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណត្រូវបានការពារតាមរយៈ Firebase Authentication។ លេខសម្ងាត់មិនត្រូវបានបង្ហាញជាអក្សរធម្មតាទេ ហើយសិទ្ធិចូលប្រើត្រូវបានគ្រប់គ្រងដោយច្បាប់សុវត្ថិភាពតឹងរ៉ឹង។ ថូខឹនភ្ជាប់ Google Drive (បើមាន) ត្រូវបានរក្សាទុកតែក្នុងអង្គចងចាំបណ្ដោះអាសន្នប៉ុណ្ណោះ។'
                    : 'Sign-in is secured through Firebase Authentication. Passwords are never stored in plain text, access is enforced by strict security rules, and optional Google Drive session tokens stay strictly in memory.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '៣. ការរក្សាទុកការកំណត់ក្នុងឧបករណ៍' : '3. Local Device Storage'}
                </h3>
                <p>
                  {isKm
                    ? 'ការកំណត់ភាសា បញ្ជីពិនិត្យ និងរូបភាពដែលចូលចិត្តត្រូវបានរក្សាទុកនៅលើឧបករណ៍របស់អ្នក ដើម្បីឱ្យកម្មវិធីដំណើរការលឿន និងងាយស្រួលប្រើប្រាស់ពេលអ៊ីនធឺណិតខ្សោយ។'
                    : 'Your language preference, theme, checklists, and saved favorites are stored locally on your device so the guide stays responsive even on low-bandwidth connections.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '៤. ការមិនលក់ ឬផ្សព្វផ្សាយព័ត៌មានផ្ទាល់ខ្លួន' : '4. No Sale of Personal Information'}
                </h3>
                <p>
                  {isKm
                    ? 'យើងមិនលក់ ឬជួលព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នកទៅឱ្យភាគីទីបីឡើយ។ ព័ត៌មានត្រូវបានប្រើសម្រាប់តែការផ្ដល់សេវា និងសុវត្ថិភាពនៃមគ្គុទ្ទេសក៍នេះប៉ុណ្ណោះ។'
                    : 'We never sell, rent, or trade your personal information to third parties. Data is used strictly to operate and safeguard access to this guide.'}
                </p>
              </section>
            </>
          ) : (
            <>
              <p className="text-xs text-[#647782]">
                {isKm ? 'ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ ខែធ្នូ ២០២៦' : 'Last updated: December 2026'}
              </p>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '១. ការប្រើប្រាស់ដោយទទួលខុសត្រូវ' : '1. Responsible Use of Resources'}
                </h3>
                <p>
                  {isKm
                    ? 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO ត្រូវបានបង្កើតឡើងសម្រាប់ការសិក្សា ការបណ្តុះបណ្តាល និងការរៀបចំប្លង់ថតរូបប្រកបដោយក្រមសីលធម៌។'
                    : 'NGO Photography and Media Guide provides visual references, framing blueprints, and ethical checklists intended for team training, shot planning, and respectful community documentation.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '២. សុវត្ថិភាពគណនី' : '2. Account Responsibility'}
                </h3>
                <p>
                  {isKm
                    ? 'អ្នកទទួលខុសត្រូវក្នុងការរក្សាពាក្យសម្ងាត់របស់អ្នកឱ្យមានសុវត្ថិភាព និងប្រើប្រាស់គណនីដែលត្រូវបានអនុញ្ញាតផ្ទាល់ខ្លួនប៉ុណ្ណោះ។'
                    : 'You are responsible for keeping your credentials secure and signing in with your own authorized account.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '៣. រូបភាពគំរូ និងក្រមសីលធម៌' : '3. Reference Photos & Safeguarding'}
                </h3>
                <p>
                  {isKm
                    ? 'រូបថតគំរូដែលបង្កើតដោយ AI និងគំនូរប្លង់ស៊ុមរូបថត គឺសម្រាប់ជាឯកសារណែនាំផ្ទៃក្នុងប៉ុណ្ណោះ។ សូមកុំផ្សព្វផ្សាយថាជាបុគ្គលិក អ្នកទទួលផល ឬសកម្មភាពពិតប្រាកដ។'
                    : 'Illustrative sample photographs and framing diagrams are internal planning references only. Never publish or represent them as real community members, staff, or project events. Always obtain informed consent before photographing real people.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#102B3F]">
                  {isKm ? '៤. សិទ្ធិចូលប្រើតាមតួនាទី' : '4. Role-Based Access & Updates'}
                </h3>
                <p>
                  {isKm
                    ? 'សិទ្ធិចូលប្រើមាតិកា និងមុខងារត្រូវបានកំណត់ទៅតាមគណនីដែលបានអនុញ្ញាតរបស់អ្នក។ លក្ខខណ្ឌទាំងនេះអាចត្រូវបានកែសម្រួលដើម្បីរក្សាសុវត្ថិភាព និងភាពត្រឹមត្រូវ។'
                    : 'Access to guide sections and editing tools is assigned by your verified account role. These terms may be updated as resources or security controls evolve.'}
                </p>
              </section>
            </>
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-[#D4E1E4] bg-[#F4F7F5]/75 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="glass-btn-primary px-4 py-2 text-xs font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] cursor-pointer"
          >
            {isKm ? 'យល់ព្រម' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
