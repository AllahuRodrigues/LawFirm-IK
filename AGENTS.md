# AGENTS

Bilingual site for I.K Advogados, a law firm in Maputo.
Next.js App Router, TypeScript, Tailwind 4, GSAP.

Read before editing: FACTS.md (what may be claimed), CONTENT_STYLE.md (how it is
written), DESIGN.md (how it looks), SECURITY.md (what the forms promise).

- Never invent qualifications, cases, clients, awards, prices, languages or legal statements. If a fact is not in FACTS.md, ask.
- Mozambican law limits what a lawyer may advertise. Praise, prices, comparison and promises are out.
- Facts live in `src/lib/site.ts`, addresses in `src/lib/routes.ts`, words in `src/content/`.
- The API must never report success when no email was sent.
- No file uploads without private storage, access control and a deletion policy.
- This Next.js version differs from older ones. Read `node_modules/next/dist/docs/` first.
- Before finishing: `npm run check`, then `npm test`. Look at the pages at desktop and phone width.
- Do not deploy without being asked.
