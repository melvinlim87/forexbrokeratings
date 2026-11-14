'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, Coins, FileCheck2, CheckCircle2, ArrowRight } from 'lucide-react';

type Topic = 'licence-correction' | 'scam-clone-report' | 'cashback-support' | 'promo-pricing-update';

export default function ContactDeskClient() {
  const [topic, setTopic] = useState<Topic>('licence-correction');
  const [firmName, setFirmName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firmName.trim() || !details.trim()) return;
    const ref = `FBR-${Date.now().toString(36).toUpperCase()}`;
    const entry = {
      ref,
      topic,
      firmName: firmName.trim(),
      sourceUrl: sourceUrl.trim(),
      email: email.trim(),
      details: details.trim(),
      createdAt: new Date().toISOString(),
    };
    try {
      const existing = JSON.parse(localStorage.getItem('fbr_editorial_reports_v1') || '[]');
      existing.unshift(entry);
      localStorage.setItem('fbr_editorial_reports_v1', JSON.stringify(existing.slice(0, 30)));
    } catch {
      /* storage unavailable */
    }
    fetch('/api/rebates-intake', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ eventType: 'contact_desk_submission', userEmail: email.trim() || 'guest', data: entry }),
    }).catch(() => {});
    setSubmittedRef(ref);
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <div className="atl-panel p-5">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-emerald-300">
            <FileCheck2 className="h-4 w-4" />
            Licence or Fee Correction
          </div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
            Spotted a new regulator register entry, lapsed licence, M&amp;A change, or updated spread schedule? Include a link to the official register or legal footer so we can verify and update the dossier.
          </p>
        </div>

        <div className="atl-panel p-5">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-rose-300">
            <ShieldAlert className="h-4 w-4" />
            Clone Website or Withdrawal Alert
          </div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
            Test suspicious URLs instantly in our{' '}
            <Link href="/check/" className="atl-link">
              Website &amp; Clone Checker
            </Link>{' '}
            or check{' '}
            <Link href="/watch/" className="atl-link">
              Broker Watch
            </Link>
            , then log new clone domains here with evidence.
          </p>
        </div>

        <div className="atl-panel p-5">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-atl-arc">
            <Coins className="h-4 w-4" />
            FX Cashback &amp; IB Tagging Help
          </div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
            Manage linked MT4/MT5/cTrader accounts and USDT/Wise payouts directly inside the{' '}
            <Link href="/rebates/" className="atl-link">
              FX Cashback Portal
            </Link>
            , or submit an IB transfer inquiry using the form.
          </p>
        </div>
      </div>

      <div className="atl-panel p-6 md:p-7 lg:col-span-7">
        {submittedRef ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400" />
            <h2 className="mt-3 font-display text-[24px] font-semibold text-atl-ice">
              Submission Logged ({submittedRef})
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-[#B8C7DA]">
              Your report for <strong className="text-atl-ice">{firmName}</strong> has been recorded for our next verification pass. Every change to a rating or licence requires a verifiable primary source.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setFirmName('');
                  setSourceUrl('');
                  setDetails('');
                }}
                className="rounded-xl border border-atl-line bg-white/[0.04] px-4 py-2.5 text-[13.5px] font-semibold text-atl-ice hover:border-atl-arc/50"
              >
                Submit Another Report
              </button>
              <Link
                href="/rebates/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-[13.5px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                Return to Cashback Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-[22px] font-semibold text-atl-ice">
              Submit a Verification Note or Rebate Inquiry
            </h2>

            <div>
              <label htmlFor="contact-topic" className="block text-[13.5px] font-medium text-[#C8D6E6]">
                Category
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as Topic)}
                className="mt-1.5 h-11 w-full rounded-xl border border-atl-line bg-[#0B1322] px-3.5 text-[14px] text-atl-ice focus:border-atl-arc focus:outline-none"
              >
                <option value="licence-correction">Licence / Regulator Register Correction</option>
                <option value="scam-clone-report">Clone Domain / Regulator Warning Tip</option>
                <option value="cashback-support">FX Cashback / IB Account Tagging</option>
                <option value="promo-pricing-update">Prop Firm Pricing or Promo Code Update</option>
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-firm" className="block text-[13.5px] font-medium text-[#C8D6E6]">
                  Broker or Prop Firm Name *
                </label>
                <input
                  id="contact-firm"
                  type="text"
                  required
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  placeholder="e.g. Pepperstone, IG, FTMO"
                  className="mt-1.5 h-11 w-full rounded-xl border border-atl-line bg-[#0B1322] px-3.5 text-[14px] text-atl-ice placeholder:text-[#7E93AC] focus:border-atl-arc focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-[13.5px] font-medium text-[#C8D6E6]">
                  Reply Email (optional)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-atl-line bg-[#0B1322] px-3.5 text-[14px] text-atl-ice placeholder:text-[#7E93AC] focus:border-atl-arc focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-source" className="block text-[13.5px] font-medium text-[#C8D6E6]">
                Primary Source URL (Regulator Register / Legal Page)
              </label>
              <input
                id="contact-source"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://register.fca.org.uk/..."
                className="mt-1.5 h-11 w-full rounded-xl border border-atl-line bg-[#0B1322] px-3.5 text-[14px] text-atl-ice placeholder:text-[#7E93AC] focus:border-atl-arc focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-details" className="block text-[13.5px] font-medium text-[#C8D6E6]">
                Details *
              </label>
              <textarea
                id="contact-details"
                required
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe the licence number, fee change, clone URL, or MT4/MT5 IB tagging request..."
                className="mt-1.5 w-full rounded-xl border border-atl-line bg-[#0B1322] p-3.5 text-[14px] text-atl-ice placeholder:text-[#7E93AC] focus:border-atl-arc focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-atl-arc/60 bg-atl-arc/20 px-5 py-3 text-[14.5px] font-semibold text-atl-ice transition-colors hover:bg-atl-arc/30"
            >
              Submit Verification Note
              <ArrowRight className="h-4 w-4 text-atl-arc" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

