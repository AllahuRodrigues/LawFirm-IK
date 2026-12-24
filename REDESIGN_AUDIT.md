# Audit of the old site

Read on 24 December 2026, at https://www.ikadvogados.org and in this repository.
Images of each page, before and after, are in `docs/before-after/`.

## Serious

| Found | Now |
|---|---|
| **The forms sent nothing.** They opened the visitor's email program, called an address that did not exist and said "sent" even after an error | Real sending, recorded first. "Recebido" appears only when the email service accepts it |
| The booking calendar showed invented free slots | A request with a preferred day. The firm confirms |
| Names, contacts and case details were written to the browser's console | Nothing is logged |
| Next.js 15.3.3 had a critical flaw that lets others run code on the server ([GHSA-9qr9-h5gf-34mp](https://github.com/advisories/GHSA-9qr9-h5gf-34mp)). 30 known flaws in all, 3 of them critical | 0 known flaws in `npm audit` |
| Canonical data, sitemap and structured data pointed at `ikadvogados.co.mz`, an address with an empty page | One address, the one that works |
| The page at `/entrar` offered a client area that did not exist | Removed. The address leads to the contacts page |
| Candidates were asked for an identity document and a criminal record at the first contact | Name, contact and course. Documents later, by a channel the firm chooses |

## Accuracy

- "15 anos", "10+ anos" and "desde 2009" did not agree with each other or with the CV published by CACM.
- Two addresses: Rua 1335, Coop, on the contact page, and Rua 1301, Sommerschield, in the README. The booking page also said Sommerschield.
- The booking page promised "resposta garantida em 24 horas". Nobody at the firm has confirmed it, so it is gone.
- The firm was called by three names. The registered name was missing.
- No registration or card numbers, though both are public and in good order.
- Several phrases broke article 78 of the Bar Statute: praise, comparison and claims of quality.
- Placeholder codes for Google verification were live.

[FACTS.md](FACTS.md) has the sources and what the firm still has to answer.

## Design

Navy, gold and a serif face, floating circles, counters ("100+ casos"), icons in discs, the same banner on
every page. 12 MB of original photographs were open to the public.

All of his photographs stay. The five different ones are on the site, in the new style, and the
originals are in `brand/original/`. Two look retouched by software, in the judgement of this audit: the brown suit
(`circle-profile.jpg`, `circle1.png`) and the black suit (`new-main-profile.jpg`). The owner asked to
keep them. The firm should confirm it is happy with both.

## Search

One language, seven addresses, one page for all areas, no canonical link and the same structured data
twice. There are now 38 pages, 19 in each language, with a page for each area.

## Kept

The firm's name, the idea of the logo, all his photographs, the areas of practice, the article
and the talks, the phones and the email. All old addresses lead to the new ones.

## Removed, and easy to put back

- The developer credit in the footer, with its link.
- LinkedIn. The company page gave an error.
