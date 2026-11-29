import React, { useEffect } from 'react';
import { ShieldCheck, FileText, X } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms';

interface LegalModalProps {
  activeDoc: LegalDocType | null;
  siteName: string;
  currentYear: number;
  onClose: () => void;
  onSwitchDoc: (doc: LegalDocType) => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  activeDoc,
  siteName,
  currentYear,
  onClose,
  onSwitchDoc,
}) => {
  useEffect(() => {
    if (!activeDoc) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  const isPrivacy = activeDoc === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070b14]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#dbe3ee] dark:border-[#1c273b] bg-white dark:bg-[#0c121e] p-6 sm:p-8 space-y-6 tech-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#dbe3ee] dark:border-[#1c273b]">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-mono text-[#2563eb] dark:text-[#38bdf8] font-semibold">
              {isPrivacy ? <ShieldCheck className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              <span>{siteName} Legal &amp; Compliance</span>
            </div>
            <h3
              id="legal-modal-title"
              className="font-display text-2xl font-bold text-[#0f172a] dark:text-white tracking-tight"
            >
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </h3>
            <div className="text-[12px] font-mono text-[#64748b] dark:text-[#94a3b8]">
              Effective Year: {currentYear}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal policy modal"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#dbe3ee] dark:border-[#1c273b] text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchDoc('privacy')}
            className={`px-3.5 py-2 rounded-lg text-[12.5px] font-semibold transition-colors cursor-pointer ${
              isPrivacy
                ? 'bg-[#2563eb] text-white'
                : 'border border-[#dbe3ee] dark:border-[#1c273b] text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onSwitchDoc('terms')}
            className={`px-3.5 py-2 rounded-lg text-[12.5px] font-semibold transition-colors cursor-pointer ${
              !isPrivacy
                ? 'bg-[#2563eb] text-white'
                : 'border border-[#dbe3ee] dark:border-[#1c273b] text-[#475569] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {isPrivacy ? (
          <div className="space-y-4 text-[13.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                1. Information Collected
              </h4>
              <p>
                When you submit the Contact Inquiry form, we collect only the name, email address, selected service topic, and message you voluntarily enter so we can respond to your technical or administrative inquiry.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                2. Storage, Retention &amp; Security
              </h4>
              <p>
                Inquiry submissions are validated on the server, protected by HTTPS transport and rate limiting, and stored privately on the server solely for communication follow-up. This hub never collects or stores user passwords or credit card information.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                3. Browser Preferences
              </h4>
              <p>
                Only your dark/light theme preference (<code className="font-mono text-[12px]">mrs_tech_theme_mode</code>) is stored locally in your browser. No tracking cookies or personal profile tokens are stored on your device.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                4. External Portals &amp; Partner Links
              </h4>
              <p>
                This hub displays curated affiliate banners and sponsored partner links (including Alibaba WW, AliExpress WW, and listed technology partners) as well as links to external M R S platforms. Third-party sites follow their own privacy policies when visited.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-4 text-[13.5px] text-[#475569] dark:text-[#94a3b8] leading-relaxed">
            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                1. Hub Purpose &amp; Scope
              </h4>
              <p>
                This platform serves as the official showcase, live website directory, and service overview hub for {siteName}. Formal service requests, deliverables, and scheduling take place through dedicated service intake channels or mutually agreed written scope.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                2. Service Requests &amp; Warranties
              </h4>
              <p>
                Listed turnaround windows, pricing estimates (USD/BDT), and revision allowances are governed by the agreed project scope confirmed prior to work commencement.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                3. Acceptable Use
              </h4>
              <p>
                Visitors agree not to submit automated spam, malicious payloads, or excessive requests against API endpoints. Automated abuse protections and rate limits are actively enforced on the server.
              </p>
            </section>

            <section className="space-y-1.5">
              <h4 className="text-[14px] font-semibold text-[#0f172a] dark:text-white">
                4. Contact &amp; Updates
              </h4>
              <p>
                Questions regarding these terms or data handling can be sent anytime through the Contact section on this page or via{' '}
                <a
                  href="https://mrs-services.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2563eb] dark:text-[#38bdf8] underline"
                >
                  mrs-services.ai.studio
                </a>
                .
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
