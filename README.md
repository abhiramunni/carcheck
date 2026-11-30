# CarCheck — Buy a Used Car Without Getting Burned

Live: https://abhiramunni.github.io/carcheck/
Verified live on 30 November 2026 at 10:20 IST: the intro hides on its own, the hero headline "That 'perfect' used car has a story." is visible, the verdict card shows "Worth a closer look" and 12 / 28 checks, the price card shows a ₹4,12,000 guide value, and both photos render.

That "perfect" used car has a story. CarCheck helps you read it before you pay: a 28-point walkaround inspection, an honest fair-price finder, a paper-trail check, a test-drive list, and a negotiation plan — all saved on your device, no signup, no backend.

## What it does

- **The walkaround (Step 1)** — Tap the car diagram or a zone card to open one of six zones (Body & paint, Tyres, Engine bay, Interior, Underbody, Lights & glass). 28 checks in total; each is marked pass or issue, and issues carry a rough fix cost. A verdict ring updates live: "Looks solid", "Worth a closer look", or "Walk away, or get a mechanic".
- **The price detective (Step 2)** — Enter the car's new price, model year, kilometres and asking price. A transparent formula (15% off in year one, then 7% a year, adjusted for kilometres) gives a guide value and a ±7% fair band, plus an opening offer (guide × 0.92) and a walk-away ceiling. Labelled a guide, not a market quote — always cross-check real listings.
- **The paper trail (Step 3)** — RC, insurance + NCB, PUC, hypothecation removal, service history and challans on Parivahan, each with a plain-words why. Plus six red flags with their tells (odometer mismatch, fresh paint under the bonnet, recent duplicate RC…).
- **The test drive (Step 4)** — Ten checks to run in ten minutes: cold start, clutch, gearbox, brakes, steering at 80, rattles, AC at a signal.
- **What the car really costs** — Asking price + RC transfer + first-year insurance + flagged fixes = the real day-one total.
- **Guides** — Six plain-language guides: depreciation, RC transfer in 30 days, insurance in 14 days, challans, the ₹1 coin / magnet / torch trick, and spotting a flood car.
- **Your file** — Copy a summary to take to the seller, remove the sample car, or erase everything. A 3-step tour runs on first visit.

## The sample car (seeded, removable)

Maruti Swift VXi 2019, Petrol, 84,300 km, asking ₹4,85,000 (new price ₹7,49,000). Guide value ₹4,12,000, fair band ₹3,83,000–₹4,41,000 — the asking price is ₹44,000 above the band, so the verdict is "Overpriced". 12 of 28 checks are pre-marked (10 pass, 2 issues: worn tyres ₹8,000, weak AC ₹2,500), so the day-one total is ₹5,12,000. Use "Remove sample car" to start with your own car.

## How the price maths works

- Age = current year − model year. Value factor = 0.85 in year one, then × 0.93 per extra year.
- Expected kilometres = age × 12,000/yr. Each km over expected subtracts ₹0.50; each km under adds ₹0.25.
- Guide value is rounded to the nearest ₹1,000; the fair band is ±7%; the opening offer is guide × 0.92; the walk-away ceiling is the top of the band.

## Tech

- One self-contained `index.html` (plus two photo files in this repo). No backend, no signup; all data in `localStorage` under `carcheck-v1`.
- Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, cinematic intro with tap-to-skip (quick on return visits), Ken Burns photography, inline SVG icons only.
- Photos are AI-generated warm-editorial images (`carcheck-hero.webp`, `carcheck-flatlay.webp`).

## QA

- Headless jsdom test suite (`qa-test.js`): price maths hand-verified (fair ₹4,12,000; band ₹3,83,000–₹4,41,000; offer ₹3,79,000; walk-away ₹4,41,000), seeded inspection counts (12 checked, 10 pass, 2 issues, ₹10,500 fixes, day-one total ₹5,12,000), check cycling, zone rendering, document statuses, and zero uncaught JS errors.
- `node --check` passes on the page script.
