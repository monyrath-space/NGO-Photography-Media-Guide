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
        <div className="px-5 sm:px-6 py-4 border-b border-[#E4E2DC] bg-[#FAFAF8]/70 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {isPrivacy ? (
              <ShieldCheck className="w-5 h-5 text-[#0F5C5C] shrink-0" />
            ) : (
              <FileText className="w-5 h-5 text-[#0F5C5C] shrink-0" />
            )}
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-semibold text-[#141413] truncate"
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
            className="p-2 rounded-lg text-[#5A5851] hover:bg-[#F2F1EC] hover:text-[#141413] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean segmented document switcher */}
        <div className="px-5 sm:px-6 pt-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2F1EC] rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeDoc === 'terms'}
              onClick={() => onSwitch('terms')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeDoc === 'terms'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5A5851] hover:text-[#141413]'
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
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#5A5851] hover:text-[#141413]'
              }`}
            >
              {isKm ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5 text-sm text-[#5A5851] leading-relaxed">
          {isPrivacy ? (
            <>
              <p className="text-xs text-[#5A5851]">
                {isKm ? 'ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ ខែធ្នូ ២០២៦' : 'Last updated: December 2026'}
              </p>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '១. ព័ត៌មានដែលយើងប្រមូល' : '1. Information We Collect'}
                </h3>
                <p>
                  {isKm
                    ? 'នៅពេលអ្នកចូលគណនី ឬបង្កើតគណនី យើងដំណើរការតែព័ត៌មានគណនីមូលដ្ឋាន (ឈ្មោះ អាសយដ្ឋានអ៊ីមែល និងស្ថានភាពផ្ទៀងផ្ទាត់អ៊ីមែល) រួមជាមួយសកម្មភាពប្រើប្រាស់មគ្គុទ្ទេសក៍ផ្ទៃក្នុង។'
                    : 'When you sign in or register, we process only essential account details—such as your name, email address, and verification status—along with basic usage activity needed to support secure access and improve this guide.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '២. ការរក្សាទុក និងការការពារទិន្នន័យ' : '2. How Your Data Is Protected'}
                </h3>
                <p>
                  {isKm
                    ? 'ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណត្រូវបានការពារតាមរយៈ Firebase Authentication។ លេខសម្ងាត់មិនត្រូវបានបង្ហាញជាអក្សរធម្មតាទេ ហើយសិទ្ធិចូលប្រើត្រូវបានគ្រប់គ្រងដោយច្បាប់សុវត្ថិភាពតឹងរ៉ឹង។ ថូខឹនភ្ជាប់ Google Drive (បើមាន) ត្រូវបានរក្សាទុកតែក្នុងអង្គចងចាំបណ្ដោះអាសន្នប៉ុណ្ណោះ។'
                    : 'Authentication is handled securely through Firebase Authentication. Passwords are never stored in plain text, access is enforced by strict security rules, and optional session tokens are kept strictly in memory rather than browser storage.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '៣. ការប្រើប្រាស់ទិន្នន័យក្នុងឧបករណ៍' : '3. Local Device Storage'}
                </h3>
                <p>
                  {isKm
                    ? 'ការកំណត់ភាសា បញ្ជីពិនិត្យ និងរូបភាពដែលចូលចិត្តត្រូវបានរក្សាទុកនៅលើឧបករណ៍របស់អ្នក ដើម្បីឱ្យកម្មវិធីដំណើរការលឿន និងអាចប្រើប្រាស់បានពេលអ៊ីនធឺណិតខ្សោយ។'
                    : 'Your language preference, saved favorites, checklists, and cached offline resources are stored locally on your device so the guide stays fast and resilient even with limited connectivity.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '៤. ការមិនលក់ ឬចែករំលែកព័ត៌មានផ្ទាល់ខ្លួន' : '4. No Sale of Personal Information'}
                </h3>
                <p>
                  {isKm
                    ? 'យើងមិនលក់ ឬជួលព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នកទៅឱ្យភាគីទីបីឡើយ។ ព័ត៌មានត្រូវបានប្រើសម្រាប់តែការផ្ដល់សេវា និងសុវត្ថិភាពនៃមគ្គុទ្ទេសក៍នេះប៉ុណ្ណោះ។'
                    : 'We never sell, rent, or trade your personal information to third parties. Data is used strictly to operate, personalize, and safeguard your experience on NGO Photography and Media Guide.'}
                </p>
              </section>
            </>
          ) : (
            <>
              <p className="text-xs text-[#5A5851]">
                {isKm ? 'ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ ខែធ្នូ ២០២៦' : 'Last updated: December 2026'}
              </p>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '១. ការប្រើប្រាស់ដោយទទួលខុសត្រូវ' : '1. Responsible Use of Resources'}
                </h3>
                <p>
                  {isKm
                    ? 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO ត្រូវបានបង្កើតឡើងសម្រាប់ការសិក្សា ការបណ្តុះបណ្តាល និងការរៀបចំប្លង់ថតរូបប្រកបដោយក្រមសីលធម៌។'
                    : 'NGO Photography and Media Guide provides visual references, framing guidance, and ethical documentation checklists intended for learning, planning, and responsible storytelling.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '២. សុវត្ថិភាពគណនី' : '2. Account Responsibility'}
                </h3>
                <p>
                  {isKm
                    ? 'អ្នកទទួលខុសត្រូវក្នុងការរក្សាពាក្យសម្ងាត់របស់អ្នកឱ្យមានសុវត្ថិភាព និងផ្ដល់អាសយដ្ឋានអ៊ីមែលត្រឹមត្រូវនៅពេលចុះឈ្មោះ។'
                    : 'You are responsible for keeping your sign-in credentials secure, verifying your email address when required, and using your own authorized account.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '៣. រូបភាពគំរូ និងក្រមសីលធម៌' : '3. Reference Photos & Safeguarding'}
                </h3>
                <p>
                  {isKm
                    ? 'រូបថតគំរូដែលបង្កើតដោយ AI និងគំនូរប្លង់ស៊ុមរូបថត គឺសម្រាប់ជាឯកសារណែនាំផ្ទៃក្នុងប៉ុណ្ណោះ។ សូមកុំផ្សព្វផ្សាយថាជាបុគ្គលិក អ្នកទទួលផល ឬសកម្មភាពពិតប្រាកដ។'
                    : 'Illustrative sample photographs and framing blueprints are internal training references only. Do not publish or present them as real project participants, staff, or community events. Always obtain informed consent when photographing real people.'}
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {isKm ? '៤. សិទ្ធិចូលប្រើផ្អែកលើតួនាទី' : '4. Access & Updates'}
                </h3>
                <p>
                  {isKm
                    ? 'សិទ្ធិចូលប្រើមាតិកា និងមុខងារត្រូវបានកំណត់ដោយស្វ័យប្រវត្តិទៅតាមគណនីរបស់អ្នក។ លក្ខខណ្ឌទាំងនេះអាចត្រូវបានកែសម្រួលដើម្បីរក្សាសុវត្ថិភាព និងភាពត្រឹមត្រូវ។'
                    : 'Access to content and features is assigned based on your verified account permissions. These terms may be updated periodically to reflect new resources or security improvements.'}
                </p>
              </section>
            </>
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-[#E4E2DC] bg-[#FAFAF8]/70 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="glass-btn-primary px-4 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-lg hover:bg-[#0A4646] cursor-pointer"
          >
            {isKm ? 'យល់ព្រម' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
