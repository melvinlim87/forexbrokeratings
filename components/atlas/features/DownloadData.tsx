'use client';

// Lets readers save the report's figures as JSON, built in the browser from the data the page already has.

import { SKIN as S } from './skin';

export default function DownloadData({ data, name = 'state-of-forex-brokers-2026.json', label = 'Download the figures (JSON)' }: { data: unknown; name?: string; label?: string }) {
  const save = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <button type="button" onClick={save} className={S.btn}>{label}</button>;
}
