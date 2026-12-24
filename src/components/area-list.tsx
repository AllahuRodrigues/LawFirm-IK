'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { AreaKey } from '@/lib/routes';
import { Icon } from './icons';
import { AreaScreen, AreaSign } from './screen';

interface AreaListProps {
  items: Array<{ area: AreaKey; href: string; name: string; short: string }>;
}

const reds: Record<AreaKey, string> = {
  commercial: '4,1',
  banking: '7,1',
  arbitration: '1,2',
  employment: '2,3',
  civil: '3,5',
  property: '4,3',
  criminal: '1,4',
  administrative: '2,2',
};

/** The list of areas. On a wide screen, the wall beside it takes the pattern of the row under the pointer or the focus. */
export function AreaList({ items }: AreaListProps) {
  const [shown, setShown] = useState<AreaKey>(items[0].area);
  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12">
      <div className="hidden lg:block">
        <div className="area-stack sticky top-24 h-[min(38rem,calc(100svh-8rem))] overflow-hidden bg-wall">
          {items.map(({ area }) => (
            <div key={area} data-on={area === shown}>
              <AreaScreen area={area} columns={6} rows={8} red={[reds[area]]} fit="xMidYMin slice" />
            </div>
          ))}
        </div>
      </div>
      <ul className="border-b border-line" data-rows>
        {items.map(({ area, href, name, short }) => (
          <li key={area} className="row">
            <Link href={href} onPointerEnter={() => setShown(area)} onFocus={() => setShown(area)} className="group flex items-center gap-5 py-5 sm:gap-7 lg:py-6">
              <AreaSign area={area} className="!h-14 !w-14 lg:hidden" />
              <span className="min-w-0 flex-1">
                <span className="block text-sub font-medium">{name}</span>
                <span className="mt-1 block text-muted">{short}</span>
              </span>
              <Icon name="arrow" size={24} className="arrow text-acacia" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
