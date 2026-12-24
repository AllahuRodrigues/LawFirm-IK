import { useId, type CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { FIRST_HOUR, lightAt } from '@/lib/light';
import type { AreaKey } from '@/lib/routes';
import { areaScreens, openings, UNIT, type Field } from './screens';

const dawn = lightAt(FIRST_HOUR);

interface ScreenProps {
  fields: Field[];
  width: number;
  height: number;
  /** How the drawing fills its frame: SVG preserveAspectRatio. */
  fit?: string;
  /** Time zone that sets the light. Maputo unless it is one of the clocks. */
  zone?: string;
  /** Keeps the light of the hour instead of letting it move with the page. */
  still?: boolean;
  /** The screen at the top of the page, whose light follows the scroll from its first pixel. */
  first?: boolean;
  className?: string;
}

/**
 * A concrete sun screen, drawn flat. The lit part of each opening is the same
 * shape moved by the light and cut by the opening, which is how a deep window
 * behaves. Decoration only: it is hidden from screen readers.
 */
export function Screen({ fields, width, height, fit = 'xMidYMid slice', zone = 'Africa/Maputo', still, first: top, className }: ScreenProps) {
  const id = useId();
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={fit}
      aria-hidden="true"
      focusable="false"
      data-sun={zone}
      data-still={still || undefined}
      data-first={top || undefined}
      className={cx('screen', className)}
      style={{ '--sun-x': dawn.x.toFixed(3), '--sun-y': dawn.y.toFixed(3) } as CSSProperties}
    >
      <rect width={width} height={height} className="wall" />
      {fields.map((field, index) => {
        const paths = openings(field);
        return (
          <g key={index} style={{ '--depth': `${field.depth}px` } as CSSProperties}>
            {(['plain', 'red'] as const).map(
              (kind) =>
                paths[kind] && (
                  <g key={kind} className={kind}>
                    <clipPath id={`${id}${index}${kind}`}>
                      <path d={paths[kind]} />
                    </clipPath>
                    <path d={paths[kind]} className="shade" />
                    <g clipPath={`url(#${id}${index}${kind})`}>
                      <path d={paths[kind]} className="lit" />
                    </g>
                  </g>
                ),
            )}
            {field.slab && (
              <>
                <rect x={field.x * UNIT} y={(field.y + field.h) * UNIT} width={field.w * UNIT} height={field.slab * UNIT} className="slab" />
                <rect x={field.x * UNIT} y={(field.y + field.h + field.slab) * UNIT} width={field.w * UNIT} height={9} className="slab-shade" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** A wall in the pattern of a practice area. */
export function AreaScreen({ area, columns, rows, red, ...rest }: { area: AreaKey; columns: number; rows: number; red?: string[] } & Pick<ScreenProps, 'className' | 'fit' | 'still' | 'first'>) {
  return <Screen {...rest} width={columns * UNIT} height={rows * UNIT} fields={[{ ...areaScreens[area], x: 0, y: 0, w: columns, h: rows, red }]} />;
}

/** The same pattern cut down to a sign: what the area looks like in a list. */
export function AreaSign({ area, className }: { area: AreaKey; className?: string }) {
  const cell = areaScreens[area];
  const size = Math.max(cell.cw, cell.ch);
  return (
    <Screen
      still
      className={cx('sign', className)}
      width={size * UNIT}
      height={size * UNIT}
      fields={[{ ...cell, x: 0, y: 0, w: size, h: size, depth: cell.depth * 1.15 }]}
    />
  );
}
