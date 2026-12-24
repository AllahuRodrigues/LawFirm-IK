import type { pt } from './pt';

/** Same shape as the Portuguese text, with every literal widened to string. */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly Widen<Item>[]
    : { [Key in keyof T]: Widen<T[Key]> };

/** English must provide every string that Portuguese has. */
export type Content = Widen<typeof pt>;
