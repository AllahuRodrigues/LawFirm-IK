# Addresses

`src/lib/routes.ts` is the only place where they are set. Navigation, canonical links,
hreflang, the sitemap and the language switch follow it.

| Page | Portuguese | English |
|---|---|---|
| Home | `/pt` | `/en` |
| Firm | `/pt/sobre` | `/en/about` |
| Ibraimo Kanté | `/pt/equipa/ibraimo-kante` | `/en/team/ibraimo-kante` |
| Areas | `/pt/areas-de-pratica` | `/en/practice-areas` |
| Commercial | `…/direito-comercial` | `…/commercial-law` |
| Banking | `…/direito-bancario` | `…/banking-law` |
| Arbitration | `…/arbitragem-e-mediacao` | `…/arbitration-and-mediation` |
| Employment | `…/direito-laboral` | `…/employment-law` |
| Civil | `…/direito-civil` | `…/civil-law` |
| Property | `…/direito-imobiliario` | `…/property-law` |
| Criminal | `…/direito-penal` | `…/criminal-law` |
| Administrative | `…/direito-administrativo` | `…/administrative-law` |
| Publications | `/pt/publicacoes` | `/en/publications` |
| Clients abroad | `/pt/clientes-no-estrangeiro` | `/en/clients-abroad` |
| Careers | `/pt/carreiras` | `/en/careers` |
| Contact | `/pt/contactos` | `/en/contact` |
| Consultation | `/pt/pedir-consulta` | `/en/request-a-consultation` |
| Privacy | `/pt/privacidade` | `/en/privacy` |
| Legal information | `/pt/informacao-legal` | `/en/legal-information` |

`/` goes to the language chosen before, then the browser's, then Portuguese.
`/registo` is for the firm, needs a password and is not indexed.

Old addresses move for good (308): `/sobre`, `/servicos`, `/carreira`, `/contato`, `/agendar`,
`/entrar`. The list is in `next.config.ts`.

Not built, and why: a page for each article, because only one is known and its full text was
not found; a news page, because an empty one looks abandoned.
