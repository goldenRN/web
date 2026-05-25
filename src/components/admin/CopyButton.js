'use client';

import { useState } from 'react';

export default function CopyButton({ value, label = 'Copy path' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center justify-center rounded-full border border-[#cad7ff] px-4 py-2 text-sm font-semibold text-[#3346a0] transition hover:bg-[#edf2ff]"
    >
      {copied ? 'Copied' : label}
    </button>
  );
}
