import { cx } from '@/lib/cx';

/** Drawn on a 24 grid with square ends, like the openings. */
const paths = {
  arrow: 'M3 12h17M13.5 5l7 7-7 7',
  out: 'M7 17 17.5 6.5M8.5 6H18v9.5',
  chevron: 'm5 9 7 7 7-7',
  plus: 'M12 4v16M4 12h16',
  close: 'm5 5 14 14M19 5 5 19',
  menu: 'M3 8h18M3 16h18',
  alert: 'M12 3v11M12 18v3',
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth={2} className={cx('flex-none', className)}>
      <path d={paths[name]} />
    </svg>
  );
}
