import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './icons';

interface LinkButtonProps {
  href: string;
  look?: 'primary' | 'line' | 'lit' | 'lit-line';
  arrow?: boolean;
  /** Set for links to other sites. Says that a new tab opens. */
  newTab?: string;
  className?: string;
  children: ReactNode;
}

export function LinkButton({ href, look = 'primary', arrow, newTab, className, children }: LinkButtonProps) {
  const classes = cx('btn group', look !== 'primary' && `btn-${look}`, className);
  const inside = (
    <>
      <span>{children}</span>
      {arrow && <Icon name="arrow" className="arrow" />}
      {newTab && <span className="sr-only">({newTab})</span>}
    </>
  );
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={classes}>
        {inside}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...(newTab && { target: '_blank', rel: 'noopener noreferrer' })}>
      {inside}
    </a>
  );
}

/** A link in running text or on its own line that leaves the site. */
export function OutLink({ href, newTab, className, children }: { href: string; newTab: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cx('link', className)}>
      {children}
      <Icon name="out" size={16} className="ml-1 inline-block align-[-0.1em]" />
      <span className="sr-only"> ({newTab})</span>
    </a>
  );
}
