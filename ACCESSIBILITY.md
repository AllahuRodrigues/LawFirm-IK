# Accessibility

Target: WCAG 2.2, level AA. Automated checks pass on every page in both languages. They find
only part of the problems, so **this is not a statement of conformity**.

## What was built

- One `h1` on each page, headings in order, landmarks, a link to skip to the content.
- Every action works with the keyboard. The areas menu closes with Escape and gives the focus back. The focus ring has two colours and shows on every background.
- Buttons, menu links and form fields are at least 44 pixels high.
- Forms: visible labels, a list of mistakes that takes the focus and links to each field, messages announced to screen readers, and nothing lost when sending fails.
- Text contrast is at least 4.8:1. Field borders are at least 3:1.
- With reduced motion on, nothing moves and nothing is missing.
- The drawn walls are hidden from screen readers. The times under the city windows are text.
- `lang` is set on each page and on passages in the other language.
- The pages can be read without JavaScript. The forms cannot be sent without it, and they say so and show the phone number.

## Still to do by a person

1. Go through the consultation form with VoiceOver on an iPhone and TalkBack on an Android phone.
2. Read the pages at 200% and 400% zoom in a real browser.
3. Try the site on a cheap Android phone with mobile data in Maputo.
4. Ask someone who uses a screen reader every day.
