import type { AreaKey } from '@/lib/routes';

/** One unit of the drawings. Fields are measured in it. */
export const UNIT = 72;

export type Shape = 'rect' | 'arch' | 'disc' | 'wedge' | 'gable' | 'stair';

/** A stretch of wall with one kind of opening. `depth` is how far back the opening goes. */
export interface Field {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Size of a cell and the wall left around its opening. */
  cw: number;
  ch: number;
  gap: number;
  gapY?: number;
  depth: number;
  shape: Shape;
  /** Cells with the acacia behind them, as "column,row". */
  red?: string[];
  /** Height of the floor slab under the field. */
  slab?: number;
}

const round = (value: number) => Math.round(value * 10) / 10;

const shapes: Record<Shape, (x: number, y: number, w: number, h: number) => string> = {
  rect: (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`,
  arch: (x, y, w, h) => `M${x} ${round(y + h)}V${round(y + w / 2)}a${round(w / 2)} ${round(w / 2)} 0 0 1 ${w} 0V${round(y + h)}z`,
  disc: (x, y, w) => `M${x} ${round(y + w / 2)}a${round(w / 2)} ${round(w / 2)} 0 1 1 ${w} 0a${round(w / 2)} ${round(w / 2)} 0 1 1 ${-w} 0z`,
  wedge: (x, y, w, h) => `M${x} ${round(y + h)}V${y}L${round(x + w)} ${round(y + h)}z`,
  gable: (x, y, w, h) => `M${x} ${round(y + h)}V${round(y + h * 0.36)}L${round(x + w / 2)} ${y}L${round(x + w)} ${round(y + h * 0.36)}V${round(y + h)}z`,
  stair: (x, y, w, h) =>
    `M${x} ${round(y + h)}V${y}h${round(w / 3)}v${round(h / 3)}h${round(w / 3)}v${round(h / 3)}h${round(w / 3)}V${round(y + h)}z`,
};

/** Every opening of a field, as one path for plain openings and one for red ones. */
export function openings({ x, y, w, h, cw, ch, gap, gapY = gap, shape, red = [] }: Field, scale = 1): { plain: string; red: string } {
  const paths = { plain: '', red: '' };
  for (let row = 0; row < Math.round(h / ch); row += 1) {
    for (let column = 0; column < Math.round(w / cw); column += 1) {
      const width = (cw - gap) * UNIT * scale;
      const height = (ch - gapY) * UNIT * scale;
      const left = (x + (column + 0.5) * cw) * UNIT - width / 2;
      const top = (y + (row + 0.5) * ch) * UNIT - height / 2;
      paths[red.includes(`${column},${row}`) ? 'red' : 'plain'] += shapes[shape](round(left), round(top), round(width), round(height));
    }
  }
  return paths;
}

/** The kind of screen that stands for each practice area. */
export const areaScreens: Record<AreaKey, Omit<Field, 'x' | 'y' | 'w' | 'h' | 'red'>> = {
  commercial: { cw: 1, ch: 1, gap: 0.4, depth: 25, shape: 'rect' },
  banking: { cw: 0.5, ch: 2, gap: 0.24, gapY: 0.4, depth: 15, shape: 'rect' },
  arbitration: { cw: 1, ch: 2, gap: 0.36, gapY: 0.44, depth: 24, shape: 'arch' },
  employment: { cw: 2, ch: 0.5, gap: 0.36, gapY: 0.25, depth: 14, shape: 'rect' },
  civil: { cw: 1, ch: 1, gap: 0.32, depth: 22, shape: 'disc' },
  property: { cw: 1, ch: 1, gap: 0.36, gapY: 0.3, depth: 22, shape: 'gable' },
  criminal: { cw: 1, ch: 1, gap: 0.34, depth: 20, shape: 'wedge' },
  administrative: { cw: 1, ch: 1, gap: 0.34, depth: 18, shape: 'stair' },
};

/** The building on the home page: an arcade, a floor of louvres and a floor of blocks. */
export const facade: Field[] = [
  { x: 0, y: 0, w: 8, h: 4, cw: 2, ch: 4, gap: 0.8, gapY: 0.8, depth: 44, shape: 'arch', red: ['2,0'], slab: 0.25 },
  { x: 0, y: 4.25, w: 8, h: 3, cw: 4, ch: 0.6, gap: 0.3, gapY: 0.33, depth: 17, shape: 'rect', slab: 0.25 },
  { x: 0, y: 7.5, w: 8, h: 4, cw: 1, ch: 1, gap: 0.42, depth: 25, shape: 'rect', red: ['1,1'] },
];
export const facadeSize = { width: 8 * UNIT, height: 11.5 * UNIT };

/** The fins over the opening text. */
export const fins: Field[] = [{ x: 0, y: 0, w: 15, h: 3.5, cw: 0.75, ch: 3.5, gap: 0.42, gapY: 0.6, depth: 24, shape: 'rect' }];
export const finsSize = { width: 15 * UNIT, height: 3.5 * UNIT };
