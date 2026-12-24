'use client';

import { useEffect, useState } from 'react';

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <span>
      <button
        type="button"
        aria-label={`${copied ? done : label} ${value}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
          } catch {
            // The value stays on screen and can be selected.
          }
        }}
        className="link inline-flex min-h-[2.75rem] items-center text-small"
      >
        {copied ? done : label}
      </button>
      {/* Outside the button, where a screen reader announces it. */}
      <span role="status" className="sr-only">
        {copied ? done : ''}
      </span>
    </span>
  );
}
