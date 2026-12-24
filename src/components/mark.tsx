import { cx } from '@/lib/cx';

/** The firm's I and K as two columns on three steps, redrawn from brand/original/logo-main.png. */
export const markPath =
  'M429 0h154v11c-32 1-46 18-46 62v283c0 46 9 68 30 72h-122c21-4 30-26 30-72v-283c0-44-14-61-46-62zM583 57h56c32 0 48 26 48 66v80l119-107c20-18 34-38 34-56 0-19-12-28-35-29v-11h148v11c-44 7-84 36-130 78l-98 90 131 152c42 49 88 85 136 97h-141l-164-196v116c0 46 9 72 30 80h-124c21-8 30-34 30-80v-212c0-50-11-66-40-68zM389 428h618v38h-618zM301 489h793v38h-793zM219 548h957v38h-957z';

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="219 0 957 586" aria-hidden="true" focusable="false" className={className}>
      <path d={markPath} fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('flex items-center gap-3', className)}>
      <Mark className="h-[2.1rem] w-auto" />
      <span className="whitespace-nowrap text-[1.2rem] font-semibold leading-none tracking-[-0.02em]">I.K Advogados</span>
    </span>
  );
}
