'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { Icon } from './icons';
import { Logo } from './mark';

interface MobileMenuProps {
  open: string;
  close: string;
  label: string;
  links: Array<{ href: string; name: string; current: boolean }>;
  children: ReactNode;
}

/** A native modal dialog: focus is trapped, and Escape closes it. */
export function MobileMenu({ open, close, label, links, children }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hide = () => dialog.current?.close();

  return (
    <div className="xl:hidden">
      <button type="button" aria-label={open} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="-mr-3 inline-flex h-12 w-12 items-center justify-center">
        <Icon name="menu" size={26} />
      </button>
      <dialog ref={dialog} aria-label={label} className="phone-menu on-dark m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink p-0 text-lit">
        <div className="page flex h-[4.5rem] items-center justify-between">
          <Logo />
          <button type="button" aria-label={close} onClick={hide} className="-mr-3 inline-flex h-12 w-12 items-center justify-center">
            <Icon name="close" size={26} />
          </button>
        </div>
        <nav aria-label={label} className="page pb-10 pt-4">
          <ul>
            {links.map((link) => (
              <li key={link.href} className="border-t border-lit/25">
                <Link href={link.href} onClick={hide} aria-current={link.current ? 'page' : undefined} className="flex items-center justify-between py-3.5 text-[1.6rem] font-medium leading-tight tracking-[-0.03em] aria-[current=page]:text-acacia-soft">
                  {link.name}
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3" onClick={hide}>
            {children}
          </div>
        </nav>
      </dialog>
    </div>
  );
}
