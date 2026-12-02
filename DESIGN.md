---
version: 1
name: Confluxe, "Scale Meets Soul" (Lando-paced, pixel-native)
description: >-
  confluxe.in rebuilt with landonorris.com pacing: one long scroll of oversized type, red "moments" between
  cream and ink chapters, and a single signature motion taken from Confluxe's own pixel-square motif: things
  arrive and leave as dissolving square tiles. Every word is Confluxe's own copy, unchanged. Every image is
  from confluxe.in. Only layout, scale, colour rhythm and motion are new.

colors:            # all from confluxe.in's own stylesheet
  signal: "#ff3d22"     # red moments: hero tint, first stat card, pixel tiles, labels' square
  cream: "#fcf9f3"      # main light ground
  ink: "#1c1c1c"        # dark ground + text on cream
  ink-2: "#2a2a2a"      # pixel shades on ink
  maroon: "#733534"     # quotes, third stat card, portrait squares
  brown: "#361e1c"      # second stat card, footer ground
  teal: "#9fc9cb"       # the one cool accent: numerals 01-04, "Co-Builder", pixel bullets, links on dark
  cream-dim: "rgba(252,249,243,.62)"

typography:        # their families, scaled up
  display:  { family: "Inter Tight (free stand-in for their SF Pro Display)", weight: 600, size: "clamp(64px, 12vw, 220px)", lineHeight: .86, tracking: "-0.045em" }
  h2:       { family: Inter Tight, weight: 500, size: "clamp(36px, 5.2vw, 88px)", lineHeight: .98, tracking: "-0.035em" }
  row:      { family: Inter Tight, weight: 500, size: "clamp(34px, 5vw, 80px)", tracking: "-0.035em" }   # operating model rows
  numeral:  { family: "Noticia Text", style: italic, size: "clamp(64px, 8vw, 140px)", color: teal }
  accent:   { family: "Noticia Text", style: italic }   # used on one word per headline: Soul., journey words, Co-Builder
  body:     { family: "Noticia Text", size: 17px, lineHeight: 1.55 }
  label:    { family: Inter Tight, weight: 500, size: 15px, marker: "10px signal square before it" }   # "Consumer Insights", "Our Values"

shapes: { radius: 0 everywhere, pixel: "square tiles, never rounded", tile: "clamp(28px, 4vw, 64px)" }

motion:
  preloader:      signal-red tile grid covers the screen; tiles drop out in random order (1.2s) revealing the hero
  hero-slideshow: 5 hero photos; every 5s the next photo dissolves in as square tiles in random order (0.9s); photo drifts with the cursor (max 18px)
  pixel-reveal:   images, stat cards and portraits enter as tiles of the section ground that vanish in random order once 25% visible
  count-up:       stat numerals count from 0 to their exact printed value, then show the original string verbatim
  map-pulse:      a signal pixel pings over India on the dotted map with square ripples
  line-rise:      headings rise out of a mask line by line (1s, cubic-bezier(.2,.8,.2,1))
  word-light:     quotes and the values statement light word by word as they cross mid-screen
  scroll-model:   operating-model rows open one at a time as the section scrolls; the big pixel bullet on the side swaps per row
  depth:          category photos drift at 0.88-1.15x scroll speed with their red tag labels
  clip-grow:      the join-the-team video opens from an inset frame to full-bleed
  hover:          rows slide 12px right with a signal fill wiping in; photos zoom 1.04; links underline draw
  reduced-motion: no preloader, no slideshow, tiles already gone, everything at rest

layout:
  - same section order as confluxe.in: hero, consumer insights, what we are, operating model, CEO quote, categories, values, COO quote, join the team, contact
  - chapters alternate cream / ink; signal red appears as the hero, the first stat card, tile transitions and 10px markers
  - stepped pixel edges (2-3 rows of squares) mark the change from one ground to the next, as the original does
  - footer ends with CONFLUXE set huge across the full width

dont:
  - never change, add or drop a word of Confluxe copy (UI labels like the slide counter are the only additions)
  - no rounded corners, no gradients except photo scrims, no images not from confluxe.in
