# Lessons

What went wrong here before, and what stops it now. **Read it before you add or change a design or the gallery.**

After a new mistake, add a row in the same pull request that mends it: what went wrong, why nobody noticed it before, and
what stops it from now on. The best answer is a test. Where no test can judge it, say what to look at by hand. A row
stays as long as the mistake can come back.

## Browsers and devices

| What went wrong | Why it was not noticed | What stops it now |
|---|---|---|
| On a dark iPad, a light page showed dark designs | Only Chrome was tried. Every browser on an iPhone or iPad uses Safari's engine, Chrome too, and not every Safari hands the page's choice down to a frame | The page tells each design. Test: `the switch changes the page and its designs` |
| On an iPad the designs lost all their style | A design obeyed every message from the page, and one that is not ours took its style away. Most likely Chrome on an iPad sends such messages for itself | A design obeys only messages in our own form. The same test |
| A blue box flashed over every button that was tapped on a phone | The gallery had switched it off, the designs had not, and nobody had filmed a tap | Test: `each design can move into a project` |
| On an iPhone a pressed button would show nothing | `:active` works there only where something listens to `touchstart` | The same test |
| Copy did nothing in an app that shows the page in a window of its own | The refusal was known, and was taken for a limit of our own tools | A second way to copy, and then the code itself. Test: `when the browser refuses to copy` |
| A design was nearly published with a movement that jitters in Firefox (bug 1769938) | The lists of known faults were read only at the end | By hand: search those of Firefox and WebKit before a new kind of movement is drawn |

## When it happens

| What went wrong | Why it was not noticed | What stops it now |
|---|---|---|
| A mark slid into place when a design came into sight or its menu opened | A design out of sight has no size, so the script measured zeros | Test: `each design stands still while nobody touches it` |
| All marks were wrong for a moment, and one design hid its words | Nobody had looked before the script ran | By hand: look at it once with JavaScript switched off |
| The last word was cut off when the font came late | The words were measured only once | What is measured is watched (`ResizeObserver`) |
| After the browser's Back button the wrong tab was marked, and on a page that belongs to no tab a React app went blank | It was tried only by pressing a tab | The design follows `aria-current`, also when no tab has it. By hand: change the address without a press |
| The colour slider did nothing when it was pressed where its drop rests | Such a press gives a `click` and no `input` | Test: `Copy gives the exact text of each form` |
| Shortly after publishing, a new page could show an old design out of the browser's memory, without its style | On our own computers everything was new | The address of each design in the gallery changes with its file. Test: `the first page shows every design` |

## Other people's content

| What went wrong | Why it was not noticed | What stops it now |
|---|---|---|
| The light of a background never came behind a long page, a button covered the last link, a key moved the light, a long line left the screen | It was tried only with short words of our own | Test: `a background carries content that is higher than the window` |
| React showed the sample words when the content was `null` | `??` takes `null` for nothing | By hand: try it with no content, with `null`, and with a lot |
| A background gave links a tap colour that a project had switched off | It first took the colour away from its content and then gave it back | A design never sets what belongs to its content. The same test as in the first row |

## Looks and movement

| What went wrong | Why it was not noticed | What stops it now |
|---|---|---|
| A background moved in jerks on a computer without a graphics card | Only still pictures were looked at. A part with a `mask` that fades is cut out anew for every picture | By hand: count the pictures in two seconds with `requestAnimationFrame` |
| A bar swelled and jumped while its pill opened | Only the start and the end were looked at | By hand: slow it down in the browser's animation tools |
| A thin line was hard to see, though its colour had enough contrast | The contrast was worked out from the value, and a glow lay over the line | By hand: measure the contrast on the picture, of words, marks and the focus ring |
| A picture moved without end | It had no button to stop it | Five seconds, or a button (WCAG 2.2.2). For a design: the test `each design stands still` |

## Tests and scripts

| What went wrong | Why it was not noticed | What stops it now |
|---|---|---|
| Three tests failed on a faster computer | They shared one clipboard, and only two ran at once before | One test for all that is copied. By hand: try a new test with eight at once, several times |
| A test failed now and then | It waited for a time and not for the thing | A test waits for what it needs |
| A changed test no longer proved what the old one did | It took the place of the old one | By hand: remove each line that the test should protect, and see it fail |
| A script worked on one computer only | It called `pnpm`, which is not on the PATH elsewhere | The rule under "Commands" in [CONTRIBUTING.md](../CONTRIBUTING.md) |
| A sentence in the documentation promised a check that did not exist | It was written from memory | Write it with the check open beside it |
