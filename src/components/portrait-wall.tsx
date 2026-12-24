'use client';

import Image, { type StaticImageData } from 'next/image';
import { useRef } from 'react';
import { cx } from '@/lib/cx';
import { lightAt } from '@/lib/light';
import { useGsap, type Kit } from '@/motion/gsap';

const CELL = 100;

interface PortraitWallProps {
  image: StaticImageData;
  alt: string;
  sizes: string;
  /** Shape and crop of the photograph. */
  className: string;
  /** Openings in the wall, across and down. */
  grid?: [columns: number, rows: number];
  /** The opening over the face, which grows first. */
  face?: [column: number, row: number];
}

/**
 * A photograph behind a concrete wall. As the page is scrolled the openings grow
 * until there is no wall left. Without scripts or motion there is only the photograph.
 */
export function PortraitWall({ image, alt, sizes, className, grid = [9, 6], face = [5, 2] }: PortraitWallProps) {
  const root = useRef<HTMLDivElement>(null);
  useGsap(root, open);
  return (
    <div ref={root} data-openings={[...grid, ...face].join()} className="relative overflow-hidden bg-wall">
      <Image src={image} alt={alt} sizes={sizes} placeholder="blur" className={cx('h-auto w-full object-cover', className)} />
      <svg viewBox={`0 0 ${grid[0] * CELL} ${grid[1] * CELL}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" className="absolute inset-0 hidden h-full w-full">
        <path data-shade fillRule="evenodd" className="fill-ink/55" />
        <path data-wall fillRule="evenodd" className="fill-wall" />
      </svg>
    </div>
  );
}

const box = (x: number, y: number, size: number) => `M${x.toFixed(1)} ${y.toFixed(1)}h${size.toFixed(1)}v${size.toFixed(1)}h${(-size).toFixed(1)}z`;

function open({ gsap }: Kit, root: HTMLElement) {
  const [columns, rows, faceColumn, faceRow] = root.dataset.openings!.split(',').map(Number);
  const svg = root.querySelector('svg')!;
  const wall = svg.querySelector('[data-wall]')!;
  const shade = svg.querySelector('[data-shade]')!;
  const state = { part: 0 };
  svg.classList.remove('hidden');

  const draw = () => {
    const { part } = state;
    let holes = '';
    let shadows = '';
    const light = lightAt(9 + part * 5);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        // The middle opens first, where the face is.
        const far = Math.hypot((column - faceColumn) / columns, (row - faceRow) / rows);
        const own = Math.max(0, Math.min(1, part * 1.7 - far * 1.1));
        const size = CELL * (0.46 + 0.56 * own);
        const x = (column + 0.5) * CELL - size / 2;
        const y = (row + 0.5) * CELL - size / 2;
        holes += box(x, y, size);
        // The shadow is the part of the opening that the light does not reach.
        const depth = 26 * (1 - own);
        const dx = Math.max(0, light.x * depth);
        const dy = light.y * depth;
        if (depth > 0.5) shadows += `M${x.toFixed(1)} ${y.toFixed(1)}h${size.toFixed(1)}v${dy.toFixed(1)}h${(dx - size).toFixed(1)}v${(size - dy).toFixed(1)}h${(-dx).toFixed(1)}z`;
      }
    }
    wall.setAttribute('d', part >= 1 ? '' : `M0 0h${columns * CELL}v${rows * CELL}H0z${holes}`);
    shade.setAttribute('d', part >= 1 ? '' : shadows);
  };
  draw();
  gsap.to(state, { part: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: root, start: 'top 75%', end: 'center 48%', scrub: 0.5 } });
  return () => svg.classList.add('hidden');
}
