# GitHub Pages, without a hashed policy or security headers

Date: 2026-12-28
Status: accepted

## Context

[engineering-practices](https://github.com/Vercroft/engineering-practices/blob/main/STANDARD.md) asks a website for a
content security policy with a hash for every script (7D.1) and for security headers on every response (7D.4). The
designs carry their script and style inside, and are meant to be copied as they are. GitHub Pages lets a site set no
headers.

## Decision

The gallery and the designs are published on GitHub Pages, as an exception to 7D.1 and 7D.4. Three controls take the
place of the headers:

1. **The sandbox.** The gallery shows every design in a frame with `sandbox="allow-scripts"`, never with
   `allow-same-origin`. A design's script runs in an origin of its own and cannot reach the gallery or its storage.
2. **The gallery page's own policy**, in a `<meta>` element: nothing is allowed but the page's own files, and no script
   or style stands inside the page.
3. **Reviewed code only.** Every design is read by a maintainer before it is merged, and a test refuses one that asks
   for anything outside itself.

## The limit

All sites under `dinesh-ad.github.io` share one origin: a script on one of them can read what another keeps in the
browser. So nothing with a sign-in, and nothing private, goes on any site there.

The sandbox holds only inside the gallery. A design's file opened at its own address runs without it, in that shared
origin, and there the review is the control that counts. A page can also be framed by any other site, because only a
header can refuse that; the gallery has nothing to sign in to or to confirm, so a trick with a frame gains nothing.

## Consequences

- There is no server, no account and no secret to keep.
- A design that needs storage, a form that sends, or a file from elsewhere does not work here, and the test says so.
- If this collection ever needs a sign-in, it moves to a host of its own first, with headers.
