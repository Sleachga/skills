---
name: fit-check
description: >-
  Check how a 3D item sits on a character before showing it to the user:
  render it on several bodies from every side, catch floating parts
  automatically, then have two independent reviewers judge it — one on
  how it looks, one on whether it could really be used from that grip or
  spot — and fix until both pass. Use when generating or changing
  weapons, armour, clothing, accessories or any item worn or held by a
  model, when the user asks to "fit check", check items on the body, or
  says items look wrong on the character. Run it before every hand-off
  of new or changed items; the user sees only items that passed, or
  flagged ones with notes.
---

# Fit check

New items reach the user only after they've been checked on the body. Earlier
item work kept bouncing back with problems a careful look would have caught:
a bow facing backwards, arrow tips floating behind the back, a shield held
like a plate, hair through a hat, a hood standing up like a wizard's hat. Every
one was visible from some angle. This skill looks from every angle first.

## What you need

A page that draws one figure from a code and turns it by a hash:
`#<code>@<yawDegrees>` draws that figure seen from that angle, and a
`hashchange` redraws it. Two optional hooks make the check stronger:

- `window.fitCheck.floating(code)` returns the parts that touch no other part.
- `window.fitCheck.describe(code)` returns labels such as race and slot items,
  printed beside each row of the sheet.

If the project has no such page, add the hash and hooks to whatever renders
the model before starting. The check is only as good as what it can see.

## Steps

### 1. Pick the figures

For each item, choose **3 bodies that span the size range**: the smallest,
the largest and the oddest shape (a snout, a tail, big ears). Wear the item
with the gear most likely to collide with it (hat with long hair, cape with
backpack, shield with a long weapon). One row per body, up to about 8 rows
per sheet.

### 2. Render the sheet

```
node <skill-dir>/scripts/sheet.mjs --page <url-or-file> --codes <a,b,c> \
  --out <scratch-dir>/fit/<item> --canvas '<css selector of the 3D canvas>'
```

Run it from a project that has Playwright installed (it resolves Playwright
from the current directory). It writes `sheet.png` (rows = figures,
columns = 0°, 90°, 180°, 270°), one PNG per view, and `report.json` with
the floating parts and any page errors.

### 3. The automatic gate

Anything in `floating` is a defect: fix it and re-render before spending
a reviewer. Page errors block too. Only a clean report goes to review.

### 4. Two reviewers, in parallel, independent

Launch both in **one message** as fresh agents (never forks — they must not
see your reasoning or each other). Use a mid-tier model. Give each the sheet
path and, per item: its name, its slot (main hand, off hand, head, back,
neck…), and how it's used in the game in one plain sentence ("chops
forward", "shoots along a line up to 5 tiles", "blocks hits from the
front"). **Never include your own opinion of the item**, nor that you've
already fixed something.

**Look reviewer** — brief it to judge only appearance:

> Read the image at `<sheet.png>`. Each row is one character from four
> sides. For each item below, judge how it LOOKS on the body: anything
> floating or detached; anything passing through the head, face or body
> where it shouldn't; hair or ears poking through headwear; parts that
> jut out where two shapes meet; whether it reads as what it is at small
> size; whether it looks the same quality on every body. Items: `<list>`.
> Answer per item: PASS or FAIL, each problem with the row and angle
> where you saw it, and a concrete fix (which way to move, turn, grow or
> shrink what).

**Use reviewer** — brief it to judge only whether the pose makes sense
for how the item is used:

> Read the image at `<sheet.png>`. Each row is one character from four
> sides. For each item below, judge whether the way it is held or worn
> makes sense for how it is USED: could this character use it from this
> grip, hand or position without letting go or turning around? Is the
> working end (blade, tip, string, face) pointing where the use needs?
> Is it in the right hand for its slot, and does it leave the other hand
> free when it should? Would someone who fights with this recognise the
> hold? Items, with how each is used: `<list>`. Answer per item: PASS or
> FAIL, each problem with the row and angle, and a concrete fix.

### 5. Fix and repeat

An item ships only when **both** reviewers pass it. Fix every FAIL, then
re-render and send fresh reviewers (new agents, same neutral brief, never
"I fixed X"). **At most 3 rounds.** If the reviewers contradict each other
(one wants the blade out, the other in), don't pick a side and don't
count votes: stop and take it to the user.

### 6. Hand-off to the user

Show the final `sheet.png` with each item marked passed, or flagged with
the reviewer notes it still fails on after 3 rounds or a disagreement.
Report the proof as a count: `sheet.mjs → N figures × 4 angles, 0
floating, 0 errors; look PASS n/N, use PASS n/N, rounds R`.

## Do not

- Do not skip the check for a "small" tweak. A one-number angle change
  is exactly what flips a blade backwards.
- Do not review the sheet yourself instead of the agents. You made the
  item; you are the worst-placed judge of it.
- Do not tell a reviewer what the item should look like beyond its name,
  slot and use. Leaking the answer turns a review into an echo.
- Do not show the user an item that failed without saying so.
