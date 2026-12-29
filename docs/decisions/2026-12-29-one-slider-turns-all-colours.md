# One slider turns all colours of a design

Date: 2026-12-29
Status: accepted

## Context

People copy a design and then change its colours. A design has up to ten colours that belong together, for a light and a
dark page. With a free choice for each, most mixtures look wrong, and in many the words cannot be read.

## Decision

- The gallery has one slider, with 24 steps around the colour wheel, and two buttons: Original and Grey.
- Every colour of a design turns by the same angle in OKLCH and keeps its lightness and strength, as far as a screen can
  show it. So the colours still belong together, and words are about as easy to read as before. Measured on all nine
  designs in all 26 choices: the weakest pair of a word or mark with its ground has 4.6 to 1.
- [Color.js](https://github.com/color-js/color.js) does the colour maths. It is maintained, has types, and only the part
  that is used goes to the browser, about 19 KB packed.
- The browser turns the colours of the copied file. The shadcn command fetches a file itself, so the build makes that one
  in each colour, such as `liquid-glass.240.json`.

## Consequences

- A new design gets all colours without any work, if its colours are written as hex values.
- All choices stay as light as the original. An exact brand colour is written into the copied file by hand.
- The frame of a preview sends its styles to the gallery and gets them back in the new colour. It keeps its sandbox. A
  frame is therefore `<name>.preview.html`, and `<name>.html` stays the plain design.
