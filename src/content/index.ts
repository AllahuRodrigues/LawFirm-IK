import type { Locale } from '@/lib/routes';
import { en } from './en';
import { pt } from './pt';
import type { Content } from './types';

const content: Record<Locale, Content> = { pt, en };

export function getContent(locale: Locale): Content {
  return content[locale];
}

export type { Content };
