'use client';

import { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * Copy-a-code button. Tries the Clipboard API, then the older execCommand route; if both are blocked (some browsers,
 * plain http, embedded views) it selects the code so one keypress copies it. It always says what happened.
 */
export default function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const codeRef = useRef<HTMLSpanElement>(null);

  const legacyCopy = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const onClick = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      ok = legacyCopy();
    }
    if (ok) {
      setState('copied');
    } else {
      // Select the code so Ctrl+C or Cmd+C copies it.
      const el = codeRef.current;
      const sel = window.getSelection();
      if (el && sel) { const r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r); }
      setState('manual');
    }
    setTimeout(() => setState('idle'), 2400);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-dashed border-atl-arc/55 bg-atl-arc/[0.07] px-3 py-2 font-mono text-[15px] font-bold tracking-wider text-atl-ice transition-colors hover:bg-atl-arc/[0.12]"
      aria-label={`Copy code ${code}`}
    >
      <span ref={codeRef}>{code}</span>
      {state === 'copied' ? (
        <span className="inline-flex items-center gap-1 font-sans text-[13px] font-semibold tracking-normal text-atl-mint"><Check className="h-4 w-4" aria-hidden="true" />Copied</span>
      ) : state === 'manual' ? (
        <span className="font-sans text-[13px] font-semibold tracking-normal text-atl-amber">Selected: press Ctrl+C</span>
      ) : (
        <Copy className="h-4 w-4 text-atl-arc opacity-70 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      )}
      <span className="sr-only" aria-live="polite">{state === 'copied' ? 'Copied' : state === 'manual' ? 'Code selected, press Control C to copy' : ''}</span>
    </button>
  );
}
