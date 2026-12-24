# Design

**Idea.** Maputo's modern buildings are shaded by concrete screens. Sun goes in through the
openings and moves during the day. The site is that wall: each practice area has its own
opening, and the light on the page is the light in Maputo at that hour.

## Parts

- **Screens** (`components/screens.ts`, `screen.tsx`). Every pattern is drawn from one unit. The lit shape is the opening moved by the light and cut by the opening. Eight shapes for eight areas. They replace icons and stock photographs.
- **Light** (`lib/light.ts`, `motion/sun.tsx`). Set by the clock in Maputo, moved a little by scrolling, dark at night. City windows use the time in their own city.
- **Red opening.** One or two in each wall, never more. Red also marks the contact band, links and errors.
- **Portrait wall** (`components/portrait-wall.tsx`). The openings grow with the scroll until only the photograph is left. It does not hold the scroll. Inside a section use `Photograph` (`components/sections.tsx`), which adds a row of openings under the picture.
- **Grid.** Text starts on one of two left edges (`.split`). Straight corners. Hairlines, not cards.

## Colour

| Name | Value | Use |
|---|---|---|
| ink | `#15171d` | text, main button, footer |
| paper, lit, wall | `#f2f2ef` `#fcfbf9` `#dad9d4` | backgrounds, sunlit areas, concrete |
| muted | `#565b66` | second-level text (6.1:1 on paper) |
| acacia | `#c93c14` | contact band and red openings. White text on it is 5.1:1 |
| acacia-ink | `#b4340f` | red text on paper (5.4:1). Not for small text on wall |

The name comes from the red acacias on Maputo's streets.

## Type

Schibsted Grotesk, one family, served from the site. Sizes: display, title, sub, lead, body, small.

## Logo

The firm's I and K as columns on three steps, redrawn as vectors from
`brand/original/logo-main.png`, without the gold and the effects. **The firm has to approve it.**
Files: `brand/mark.svg`, `components/mark.tsx`.

## Photographs

His own, cropped and resized, with nothing else changed. No robes. Do not remove any without asking.
The originals stay in `brand/original/`, outside the public folder.

| Photograph | Where |
|---|---|
| Blue suit, bookcase | Home |
| Grey suit | Partner page, opening |
| Brown suit | Partner page, career |
| At a table, cropped to him alone | Partner page, also |
| Black suit | The firm |

The site also needs new ones: the office, the street and him at work.

## Movement

One curve, `--ease-light`. GSAP loads after the page is ready and only when motion is allowed.
The finished state is in the HTML, so nothing is hidden when scripts fail. No counters, held
scroll, custom cursors, autoplay or bouncing buttons.
