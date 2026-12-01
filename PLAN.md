# STAR — Plan: two ways to buy the same white T-shirt
**IS117 Plan checkpoint • December 1, 2026**  
**Status:** Planning documented; two checkout versions are *proposed*, not yet built or user-tested.  
**Existing project:** [STAR storefront](https://mishkhurshid.github.io/is-117-brand-studio/index.html) · [Research and brand decisions](SPEC.md) · [GitHub feedback](https://github.com/mishkhurshid/is-117-brand-studio/issues)

## 1. Shopper, promise, and two versions

**Primary shopper (research hypothesis):** A college student aged about 18–25 who wants one white tee for class, coffee, and casual outings and wants to know whether it suits their style before choosing a size. The secondary audience is an early-career professional who wants a polished casual outfit. These are design hypotheses, not verified customer interviews.

**Brand promise:** “STAR creates timeless everyday essentials that make looking effortlessly put together feel simple.” STAR's Ruler archetype, elegant/confident/simple voice, monochrome wordmark, neutral colors, restrained typography, generous whitespace and ordered modernist grid are already recorded in [SPEC.md](SPEC.md). Keep the identical white T-shirt, **fictional $28 USD demo unit price**, sizes S/M/L/XL and honest product facts in both versions; do not imply real inventory, payment, delivery, verified materials or fit measurements.

**Two honest persuasion ideas from the existing site:**
1. **Reciprocity:** Offer the three free class/coffee/going-out outfit ideas without signup or buying. Their value is practical styling help, not a promise of product quality.
2. **Commitment/consistency:** Let the shopper optionally select Relaxed, Layered, or Polished and see a matching suggestion. It must remain optional, and it cannot secretly add an item or pressure a checkout. No fabricated ratings, limited-stock countdowns, testimonials, or discounts.

### Compare two routes to the *same* simulated purchase

| | A — Guided shop-first (recommended starting version) | B — Style-first shopping |
| --- | --- | --- |
| First screen | Brand headline, white shirt, $28 *fictional* price, direct **Choose size** link | Brand headline and optional style choice with outfit preview, then **Shop this tee** |
| Shopper path | Product → size and quantity → review total → **Place demo order** → confirmation/history | Style ideas → optional preference → same product → size and quantity → same review/confirmation/history |
| Strength | Shorter, clear path for shoppers who already want the tee; fewer steps | More context for unsure college shoppers; connects the purchase to real outfit uses |
| Risk | Shopper may miss free outfit guidance | Styling may bury checkout, particularly on a phone |
| Check | Can a tester reach a correct demo confirmation without help? | Can a tester find checkout easily even if they skip the optional styling choice? |

**Choice:** Start with **A** as the main route because the assignment's core shopper task is choosing and buying the demo T-shirt without friction. Keep **B** as a second, clearly labeled route to compare with the *same* product, price, size options, storage schema and total. Both paths should be usable without entering style preferences. Student approved both shopping designs on November 30, 2026. The A-first recommendation is AI-assisted; no new browser trial is claimed.

**Tiny route sketches:**

`A: Home → White tee + price → Size/quantity → Review → Demo confirmation → Order history`  
`B: Home → Free style ideas → Optional style preference → White tee + price → Size/quantity → Review → Demo confirmation → Order history`

**Build first:** reusable product, size, quantity, review and simulated order confirmation with stored history. **Save for later:** real sizing measurements (only with verified supplier facts), extra product photos (only with permission), accounts and payment processing. Existing storefront currently has a temporary demo bag and *no* checkout or reload persistence; this Plan does not claim otherwise.

## 2. User stories and observable checks

| Story | Acceptance test / how to tell it works |
| --- | --- |
| **1.** As a student, I want to see the shirt, its fictional price, and outfit ideas so I can decide whether it fits my everyday style. | In **both** versions, show the same white tee, “$28 fictional demo price,” and a link to three free suggestions. Finding the suggestions must not require signup, selecting a size, or adding to a bag. |
| **2.** As a shopper, I want to pick S/M/L/XL and a quantity so I can order the demo item I intend. | Keyboard and tap can select size and quantity (planned 1–5); trying to continue without a size shows an understandable inline message and focuses the size field. Changing quantity updates the review; an invalid quantity cannot proceed. |
| **3.** As a shopper, I want to review the selected size, quantity and total before confirming so I can catch mistakes. | For **size M, quantity 2**, review displays **$56.00** (2 × $28), with an obvious Edit action. Both routes produce that same total and never request card data. |
| **4.** As a shopper, I want to finish a *fake* checkout and see a reference so I know the demonstration succeeded. | “Place demo order” creates a unique demo reference, shows an unmistakable **No payment / no real order** confirmation, and saves a record (reference, item, size, quantity, unit price, total, timestamp) in browser `localStorage`. |
| **5.** As a returning visitor to the same device/browser, I want to see my past demo confirmation so I can verify that it was saved. | Copy the reference from a two-medium-shirt $56.00 demo, reload the **published GitHub Pages** page, open Order history, and confirm **the exact same reference, size, quantity, and $56.00 total**. If the storage is cleared, show a helpful empty state. Also open B at the same origin to verify the same record is readable. |

## 3. Tools, framework and exact storage plan

**Framework comparison:** React/Next.js enables reusable product and checkout components and state, but a server-oriented Next.js setup adds build/export choices for GitHub Pages. SvelteKit offers compact reactive components but still requires static-adapter configuration for Pages. For this small project, **choose existing HTML/CSS/vanilla JavaScript** (no new framework) to reuse STAR's working static files, its existing JavaScript bag and GitHub Pages workflow, and keep the implementation explainable. Use small reusable JS render/update functions rather than introducing an unnecessary dependency. React concepts can still inform how state is managed; **React implementation is not required for the Plan**. Reconsider a framework only if a later feature genuinely needs it.

**Documentary concept applied to STAR:** A reusable **SizePicker** component would render S/M/L/XL in either route. Its **state** is the selected size, which changes when the shopper presses a size button. A reusable OrderSummary receives selected size and quantity, calculates `quantity * 28`, and shows the same review in both A and B. In the current vanilla-JS design this means one source of state and shared rendering functions rather than literally claiming that the site already uses React.

**JavaScript order-storage design (future build, not implemented yet):**

```js
const KEY = "star_demo_orders_v1";
const unitPriceCents = 2800;
// After validating size and quantity, generate a reference using
// crypto.randomUUID() when available. Total in cents avoids rounding issues.
const order = {
  reference: "STAR-" + crypto.randomUUID(),
  item: "STAR white T-shirt",
  size: "M", quantity: 2,
  unitPriceCents,
  totalCents: 2 * unitPriceCents,
  createdAt: new Date().toISOString()
};
const existing = JSON.parse(localStorage.getItem(KEY) || "[]");
localStorage.setItem(KEY, JSON.stringify([...existing, order]));
const reloaded = JSON.parse(localStorage.getItem(KEY) || "[]");
const matched = reloaded.find(item => item.reference === order.reference);
// In the actual UI, handle unavailable storage, parse errors and schema
// changes safely; never claim a save worked if setItem throws.
```

- **Same origin:** Both version pages should live beneath the same GitHub Pages origin and use the same key, so they can read the same browser history. `localStorage` is limited to that browser/profile and origin; it is *not* a shared database.
- **Reload check:** On page load, parse records, validate their basic shape, render history, and compare the copied reference and total. Show friendly messages for missing/corrupt data or disabled storage. Offer **Clear demo history** with confirmation, using `localStorage.removeItem(KEY)`.
- **No real commerce:** All data is fictional. Do not collect or store real names, addresses, emails, credit cards, payment details or authentication tokens. No order is sent to a server. Keep the footer and checkout clearly marked as a class demonstration.
- **Hosting:** Continue using existing GitHub Pages static deployment. Proposed routes `/version-a.html` and `/version-b.html` are **future pages**, not working links yet.

## 4. Accessibility, phone, privacy and one mistake

- **Keyboard:** Tab through Skip to content, navigation, size controls, quantity, Edit, Place demo order, history and Clear; confirm visible focus, logical order, labels, screen-reader announcements for errors and confirmation. Press Enter/Space where appropriate; no mouse should be needed.
- **Phone:** At ~375px width, confirm no horizontal scrolling, readable price/total, tappable size choices and checkout button, and both routes are easy to navigate. Record a real user observation during Build; a planned check is not a passing test.
- **Recoverable error:** On no size selected, keep the bag/review unchanged, announce “Choose a size before continuing,” focus the control, and let the shopper correct it. Prevent duplicate demo orders from accidental repeated clicks.
- **Privacy and rights:** Browser-only fictional record; no personal fields or tracking IDs. Use original existing SVG and authorized imagery/fonts; request permission before adding photographic peer suggestions. Before *any* real checkout in a future project, research secure server-side storage, consent, applicable privacy law and payment-provider handling.
- **SEO and sharing:** Proposed title: “STAR | The Everyday White T-Shirt — Demo Shop”; description: “Explore one white T-shirt, outfit ideas, and a no-payment simulated checkout from STAR.” Example Instagram post: “One tee, different everyday looks. Try the STAR demo and choose your style.” Link preview would show STAR wordmark/authorized shirt illustration, title and demo-only description. Goal after click: review the tee and finish a fake order.

## 5. One measurement and how to collect it

**Metric:** Percentage of classmates who successfully reach demo confirmation without prompting, and the time from landing page to confirmation, **separately for A and B**. Tool: an anonymized observation sheet/Google Sheets stopwatch log (version, completed yes/no, elapsed seconds, where stuck). No analytics library or individual identity is needed. Ask testers to try the same size-M/quantity-2 task in both versions, rotate which version they see first, then compare completion and confusion. This is a proposed test, **not collected results**.

## 6. GitHub feedback review → decisions

Existing STAR feedback is useful, but not a substitute for the new classmate's explanation of a checkout story.

| Feedback / issue | Decision | Reason and planned check |
| --- | --- | --- |
| [#12 — Add a size guide](https://github.com/mishkhurshid/is-117-brand-studio/issues/12) | **Investigate / defer measurement chart** | Helpful for choosing, but fabric and measurements are unverified; do not invent a sizing chart. Keep clear S–XL labels now, seek real fit specifications later. |
| [#13 — Outfit idea photos](https://github.com/mishkhurshid/is-117-brand-studio/issues/13) and [#14 — homepage visual detail](https://github.com/mishkhurshid/is-117-brand-studio/issues/14) | **Save for later** | Visuals could explain styling, but this Plan prioritizes two understandable checkout paths. Use only owned/licensed images and check phone readability. |
| [#11 — More shirt angles](https://github.com/mishkhurshid/is-117-brand-studio/issues/11) | **Investigate** | Would help shopper judge appearance; do not claim additional product photographs exist. |
| [#4 — Complete secondary shopper card](https://github.com/mishkhurshid/is-117-brand-studio/issues/4) | **Adopt in this Plan** | Explicitly explain the secondary shopper's polished casual-work goal; test with a classmate rather than claiming audience validation. |
| [#3 — Conflicting completion status](https://github.com/mishkhurshid/is-117-brand-studio/issues/3) | **Adopt for clarity** | This record explicitly distinguishes existing completed storefront from future unbuilt checkout. README/SPEC status conflict should be reconciled separately before Demo Day. |

**AI review process and human review:** Assistant read STAR's `SPEC.md`, working `public/index.html` and GitHub issues; compared two pathways; preserved the student's existing STAR identity, truthful persuasion methods and $28 fictional price; then proposed storage/checks. Student must review the recommended A path, accessible copy and data fields before any code is built. The student approved both shopping designs on November 30; remaining implementation details and feedback decisions should be reviewed before coding. Do not confuse issue suggestions with demonstrated test results.

### New peer explanation/retest (pending actual response)
**Peer review request recorded:** [Issue #undefined](https://github.com/mishkhurshid/is-117-brand-studio/issues/undefined).
Ask a classmate: **“As a shopper, I want to review size, quantity, and total before I place a demo order so I don't confirm the wrong purchase.”** Ask them to explain the story in their own words, describe testing **M × 2 = $56.00**, and identify a confusing step in **both A and B**. Save their exact feedback in a linked GitHub issue; choose fix/investigate/defer/decline with a reason; link that issue number in the revision commit; **ask the reviewer to retry before closing**. Do not invent feedback, a test result or a successful retest.

If still waiting by the Dec 1 deadline, keep the request documented and contact Professor Williams. The Plan itself may be submitted on time with pending status.

## Next build and evidence checklist
- [x] Student approved both shopping designs (November 30, 2026)
- [ ] Student reviews this Plan and the React explanation in their own words
- [ ] Implement A/B demo checkout and shared localStorage history on GitHub Pages
- [ ] Test reference + **$56.00** total after reload on the *published* Pages URL; record actual observed reference/result
- [ ] Have classmate explain story/test and document feedback, revision, commit, retry
- [ ] Verify phone, keyboard, accessible errors, and rights to any additional imagery

**Submission:** This file is the direct Plan in the existing STAR project record, not a separate assignment repository.
