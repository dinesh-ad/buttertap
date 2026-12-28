# One complete file per design

Date: 2026-12-28
Status: accepted

## Context

The collection exists to compare designs and to copy the code of one by hand. A package, a component registry or
shared styles would have to be installed and kept up to date, and a change to one design could break another.

## Decision

- One design is one HTML file, `designs/<kind>/<name>.html`, with its style and script inside. It opens by double
  click and asks for nothing outside itself. Small pictures are embedded.
- Designs share no code. The same few lines may stand in several files.
- The comment at the top of the file describes the design. The gallery and the test read it, and no list is kept by hand.
- The place of the file gives its kind and its address, so neither is repeated in the comment.

## Consequences

- Whoever copies the file has everything, the licence notice included.
- A design can be changed or removed without a look at the others.
- A fix that several designs need is made in each of them.
- A design that needs a large picture or several files has no place yet. A folder for one design can come when the first
  one needs it, with a new record.
