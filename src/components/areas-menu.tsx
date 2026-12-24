'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { AreaKey } from '@/lib/routes';
import { Icon } from './icons';
import { AreaSign } from './screen';

interface AreasMenuProps {
  label: string;
  all: { href: string; name: string };
  items: Array<{ area: AreaKey; href: string; name: string; current: boolean }>;
  current: boolean;
}

/** A disclosure in the header: a button and a panel of links, closed by Escape, by a click outside or by leaving with Tab. */
export function AreasMenu({ label, all, items, current }: AreasMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onLeave = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onLeave);
    document.addEventListener('focusin', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onLeave);
      document.removeEventListener('focusin', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  return (
    <div ref={root}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="areas-panel" aria-current={current ? 'page' : undefined} onClick={() => setOpen(!open)} className="nav-link">
        {label}
        <Icon name="chevron" size={14} className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
      </button>
      <div id="areas-panel" className="areas-panel" data-open={open}>
        <div className="page pb-8 pt-6">
          <ul className="grid grid-cols-4 gap-x-8" onClick={() => setOpen(false)}>
            {items.map(({ area, href, name, current: here }) => (
              <li key={area} className="row">
                <Link href={href} aria-current={here ? 'page' : undefined} className="flex min-h-[5.5rem] items-center gap-4 py-4 leading-tight aria-[current=page]:font-semibold">
                  <AreaSign area={area} className="!h-12 !w-12" />
                  {name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={all.href} onClick={() => setOpen(false)} className="link mt-4 inline-flex min-h-[2.75rem] items-center">
            {all.name}
          </Link>
        </div>
      </div>
    </div>
  );
}
