'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard blocked — the code is visible anyway */
        }
      }}
      className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-dashed border-atl-arc/55 bg-atl-arc/[0.07] px-3 py-2 font-mono text-[15px] font-bold tracking-wider text-atl-ice transition-colors hover:bg-atl-arc/[0.12]"
      aria-label={`Copy code ${code}`}
    >
      {code}
      {copied ? <Check className="h-4 w-4 text-atl-mint" /> : <Copy className="h-4 w-4 text-atl-arc opacity-70 transition-opacity group-hover:opacity-100" />}
      <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </button>
  );
}
