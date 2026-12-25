import React from 'react';
import { Check, Printer, ShieldCheck } from 'lucide-react';
import { Language } from '../types/hub';
import { ETHICS_PRINCIPLES, PRE_SHOOT_CHECKS } from '../data/guides';
import { UI_COPY } from '../data/translations';

interface EthicsViewProps {
  language: Language;
  consentChecks: Set<string>;
  canEdit: boolean;
  onToggleConsentCheck: (id: string) => void;
}

export const EthicsView: React.FC<EthicsViewProps> = ({
  language,
  consentChecks,
  canEdit,
  onToggleConsentCheck,
}) => {
  const copy = UI_COPY[language];
  const allChecked = PRE_SHOOT_CHECKS.every((c) => consentChecks.has(c.id));

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-10 sm:py-12 space-y-14">
      {/* Header */}
      <section className="max-w-3xl space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#102B3F]">
          {copy.ethicsTitle}
        </h1>
        <p className="text-base text-[#536773] leading-relaxed">{copy.ethicsIntro}</p>
      </section>

      {/* Six Principles Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
        {ETHICS_PRINCIPLES.map((principle) => (
          <article
            key={principle.id}
            className="glass-card rounded-2xl p-6 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <p className="font-mono text-xs tabular-nums text-[#167D91]">
                {principle.number}
              </p>
              <h2 className="font-display text-xl font-semibold text-[#102B3F] leading-snug">
                {principle.title[language]}
              </h2>
              <p className="text-sm text-[#536773] leading-relaxed">
                {principle.body[language]}
              </p>
            </div>
            <p className="pt-3 border-t border-[#EAF1F2] text-xs text-[#18303D] leading-relaxed">
              {principle.practice[language]}
            </p>
          </article>
        ))}
      </section>

      {/* Interactive Pre-Shoot Consent Checklist */}
      <section className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#102B3F]">
              {copy.preShootTitle}
            </h2>
            <p className="text-sm text-[#536773]">{copy.preShootIntro}</p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => window.print()}
              className="glass-btn px-4 py-2 text-xs font-medium text-[#102B3F] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{copy.printGuide}</span>
            </button>
          )}
        </div>

        <ul className="divide-y divide-[#EAF1F2]">
          {PRE_SHOOT_CHECKS.map((item) => {
            const checked = consentChecks.has(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggleConsentCheck(item.id)}
                  aria-pressed={checked}
                  className="w-full py-3.5 text-left flex items-start gap-3 text-sm text-[#18303D] hover:text-[#167D91] transition-colors cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#167D91] border-[#167D91] text-white'
                        : 'bg-white border-[#B8CBD0]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                  <span className={checked ? 'line-through text-[#647782]' : ''}>
                    {item.text[language]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {allChecked && (
          <p className="text-sm font-medium text-[#167D91]">
            {language === 'en'
              ? 'All 5 pre-shoot consent checks confirmed. Ready to photograph respectfully.'
              : 'បានបញ្ជាក់ជំហានការយល់ព្រមទាំង ៥ រួចរាល់។ អាចថតរូបដោយការគោរពបាន។'}
          </p>
        )}
      </section>

      {/* AI Sample Reference Notice */}
      <section className="glass-panel bg-[#FDF8EC] border-[#EED7A3] rounded-2xl p-6 flex items-start gap-4">
        <ShieldCheck className="w-5 h-5 text-[#E6B85C] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#7D5609]">{copy.ethicsNoticeTitle}</h2>
          <p className="text-sm text-[#5E4514] leading-relaxed">{copy.ethicsNoticeBody}</p>
        </div>
      </section>
    </div>
  );
};
