# Test report

24 December 2026, on the production build, on one Mac. Email and database were stand-ins on the
same machine. No message was sent to anyone and nothing was published.

| Check | Result |
|---|---|
| Types and lint (`npm run check`) | No errors |
| Full test run (`npm test`) | 126 passed, 0 failed, 18 skipped. The skipped ones apply to one screen size only or need no browser, and run once |
| Known flaws in packages (`npm audit`) | 0. The old site had 30, 3 of them critical |
| Automated accessibility (axe, WCAG 2.2 A and AA) | No findings on any page, in both languages, on desktop and phone |
| Links to other sites | All answered on 24 December |

## What the tests do

- Open all 38 pages at two sizes and check title, description, language links and accessibility.
- Follow every internal link and every address of the old site.
- Send a consultation, a message and an application, and check the email, the copy and the register.
- Break the email service on purpose and check that the form says so and keeps the text.
- Try to send with a forged pass, from another site, too fast, too often and with links.
- Compare both languages: nothing missing, nothing untranslated, the same numbers.
- Refuse words that article 78 of the Bar Statute or the house style rule out.

## Lighthouse

Simulated slow 4G phone, except where noted. Every category scored 100 on every page below.

| Page | Main content shown | Layout shift | Blocked | Size |
|---|---|---|---|---|
| Home | 0.9 s | 0 | 60 ms | 349 KB |
| Criminal law | 0.9 s | 0 | 20 ms | 319 KB |
| Request a consultation | 0.8 s | 0 | 20 ms | 297 KB |
| Clients abroad | 0.9 s | 0 | 30 ms | 309 KB |
| Ibraimo Kanté | 1.9 s | 0 | 20 ms | 350 KB |
| Contact | 0.9 s | 0 | 20 ms | 309 KB |
| Home, desktop | 0.2 s | 0 | 0 ms | 404 KB |

These are laboratory numbers from a local server. INP can only be measured with real visitors, after publishing.

## Seen once and not explained

During early runs, a form test sometimes stayed on "A enviar…" past its time limit. The server answered in
under 0.1 s when measured, and it did not happen again in 66 tries. The machine was heavily loaded by other
programs, which is the likely cause but was not proved. The form now gives up after 30 seconds, says so
and keeps the text.

## Not tested

- Real email delivery. It needs the Resend key and the domain records.
- A hosted database. The tests use the same queries on a local one.
- Real phones, Safari, Firefox and screen readers. See [ACCESSIBILITY.md](ACCESSIBILITY.md).
- Mobile networks in Mozambique.
- The legal texts. Only the firm can approve them.
