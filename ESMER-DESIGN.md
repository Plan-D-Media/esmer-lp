# ESMER Landing Page: Design System

Build spec for the ESMER Skin & Wellness Google Ads landing page (all services). Read this whole file before writing or changing any part of the page. The visual reference is the Claude Design canvas "ESMER Google Ads Landing Page"; where this file and the canvas disagree, this file wins.

Goal of the page: one action, **Book a Consultation**. Call and WhatsApp support it. Every design decision below serves lead quality and page speed first, looks second.

---

## 1. Non-negotiable rules (NMC / ASCI / Google Ads)

Breaking any of these gets ads rejected or puts the clinic at risk. Check every piece of copy and every image against this list.

- No before/after images anywhere. No close-ups of problem skin.
- Never use: "best", "No.1", "painless", "100%", "permanent", "guaranteed", "first in India / East India", "flawless". Hedge outcomes: "helps reduce", "long-term", "results vary".
- Seasonal packages are **plans with a stated price**, never offers. No discount, "free", gift, deadline, "limited slots", "book before…".
- Every doctor is shown with qualification and WBMC registration number, exactly as on esmerskin.com/doctors.
- Enquiry forms carry a consent checkbox linked to the privacy policy (DPDP).
- Women's wellness copy: "pelvic-floor care", "dryness after menopause". Never "vaginal tightening" or "intimate rejuvenation".
- Real photography only. No AI-generated people.
- Header on the paid page: logo + call button only. No mega-menu.

---

## 2. Colour tokens

```css
:root {
  /* Brand */
  --brown-700: #773B27;   /* primary: headings, primary buttons, brand bands */
  --brown-900: #492113;   /* deepest text on light, dark overlays */
  --rust-600:  #9B482D;   /* accents: eyebrows, italic heading accents, ticks */
  --clay-400:  #C97B61;   /* decorative only: progress bar, marquee stars */
  --sand-500:  #A38F74;   /* decorative only, never body text (fails contrast) */

  /* Grounds */
  --cream-100: #F6F1E7;   /* alternate section background */
  --cream-50:  #FFF9F3;   /* card background, FAQ section */
  --peach-200: #FAD6B1;   /* secondary CTA fill on dark, accent text on dark */
  --line:      #EADFD0;   /* card borders, dividers */
  --line-strong: #E2D3BF; /* chip borders, FAQ dividers */
  --slot:      #E9DCCB;   /* image placeholder fill */

  /* Neutrals */
  --charcoal-800: #2C3338; /* header, technology section, footer */
  --charcoal-700: #363E44; /* cards on charcoal */
  --ink:       #333333;    /* body text */
  --ink-soft:  #4A4A4A;    /* secondary body text */
  --muted:     #5C4A40;    /* captions on light */
  --on-dark:   #D9DCDF;    /* body text on charcoal */
  --on-dark-soft: #B9BEC3; /* captions on charcoal */
  --white:     #FFFFFF;
}
```

Usage rules:
- Section rhythm alternates white → cream-100 → white → charcoal. Never put two charcoal sections next to each other.
- One accent per heading: the italic phrase uses `--rust-600` on light and `--peach-200` on dark.
- Primary button: `--brown-700` fill, white text. On brown or charcoal grounds, the primary button flips to `--peach-200` fill with `--brown-900` text.
- Text contrast must pass 4.5:1. `--sand-500` and `--clay-400` are never used for text.
- No gradient washes as backgrounds. The only gradient allowed is the dark scrim on photo tiles (section 6), and it is there for legibility.

---

## 3. Typography

| Role | Font | Size (desktop / mobile) | Weight | Line height | Notes |
|---|---|---|---|---|---|
| H1 hero | Cormorant Garamond | 60 / 40 px | 600 | 1.02 | Third line italic in `--rust-600` |
| H2 section | Cormorant Garamond | 44 / 34 px | 600 | 1.08 | One italic accent phrase per heading |
| H3 card / tile | Cormorant Garamond | 28–48 px | 600 | 1.0–1.15 | Tile titles larger on the hero tile |
| Price | Cormorant Garamond | 40 px | 700 | 1 | |
| Eyebrow | DM Sans | 13 px, letter-spacing 3px, uppercase | 600 | — | `--rust-600`, optional 36px rule before it |
| Body | DM Sans | 16–18 px | 400 | 1.6 | Max 65ch |
| Small / labels | DM Sans | 12–14 px | 500–700 | 1.5 | Never below 12 px |
| Buttons | DM Sans | 15–16 px | 600 | — | Sentence case |

Load: `https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap`

Notes:
- ESMER's own site uses `victoria-serif` (Adobe Fonts). If the build has their Adobe kit, swap Cormorant Garamond for it; nothing else changes.
- Preload the two font files used above the fold. Use `font-display: swap`.
- Headlines never carry numbers or metrics.

---

## 4. Spacing, radius, elevation, layout

- Spacing scale (px): 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 88. Section padding: 88px top/bottom desktop, 64px mobile.
- Container: max-width 1200px, 24px side padding.
- Radius: chips 25px · buttons 40px (pill) · inputs 6px · cards 14px · photo tiles 20px · plan panel 24px · hero image arch `280px 280px 20px 20px`.
- Shadows (warm, brown-tinted, never grey):
  - rest: `0 10px 28px rgba(73,33,19,.08)`
  - hover / lifted: `0 24px 50px rgba(73,33,19,.16)`
  - floating (form, badge): `0 18px 40px rgba(73,33,19,.14)`
- Touch targets ≥ 44px. Breakpoint: 760px (stack everything, show mobile sticky bar).

---

## 5. Page structure (fixed order)

| # | Section | Layout pattern | Background |
|---|---|---|---|
| 1 | Header | Sticky, frosted charcoal; logo + call pill | charcoal 92% + blur |
| 2 | Hero | Split: copy left, arch photo + floating badge + form card right | cream-100 |
| 3 | Trust strip | 4-column facts | brown-700 |
| 4 | Treatments ribbon | Infinite marquee of treatment names | cream-50 |
| 5 | Treatments | **Bento grid** of photo tiles (Skin tall, Hair, Body, Women's wide) + CTA bar | white |
| 6 | Seasonal plans | **Tab selector + split panel** (one plan visible at a time) | cream-100 |
| 7 | Why ESMER | 4 columns, top rule, text only | white |
| 8 | Technology | **Horizontal snap rail** of numbered cards + prev/next buttons | charcoal |
| 9 | How it works | 4 numbered step cards | white |
| 10 | Doctors | 4-column portrait cards (name, degree, WBMC reg.) | cream-100 |
| 11 | Reviews | Google rating badge + 3 quote cards + CTA band | white |
| 12 | FAQ | Two columns: intro + help card / grouped accordion | cream-50 |
| 13 | Final enquiry | Copy + call/WhatsApp left, form right | brown-700 |
| 14 | Footer | CTA band, 4 columns, disclaimer bar | charcoal |
| — | Mobile bar | Fixed bottom: Call / WhatsApp / Book | white |

Each section uses a **different layout pattern** on purpose. Don't make neighbouring sections share the same card grid.

CTA cadence: hero, after treatments, inside plans, after reviews, final enquiry, footer, mobile bar. Always "Book a Consultation" for the primary; never invent a second primary label.

---

## 6. Components

**Button, primary:** pill, `--brown-700`, white text, 48–54px tall, trailing arrow icon (16px). Class `.btn`.
**Button, secondary:** pill, 1.5px `--brown-700` outline, brown text. Used for Call / WhatsApp / Get a quote.
**Chip:** pill, 13–14px, white 70% fill + `--line-strong` border on light; white 16% fill + white 35% border on photos.
**Eyebrow:** see typography. Always above an H2.

**Photo tile (Treatments bento):**
- Photo fills the tile; scrim `linear-gradient(to top, rgba(43,20,11,.86) 0%, rgba(43,20,11,.45) 42%, transparent 70%)`.
- Top-left count badge (white pill, "25 TREATMENTS"), top-right peach round arrow (44px).
- Bottom: H3 white, one line `#F3E4D3`, 3–5 chips + a "+N more" chip. Max 5 named treatments per tile.
- Whole tile is one link to `#enquire`.

**Plan selector (Seasonal plans):**
- Tabs: `role="tablist"`, buttons `role="tab"` with `aria-selected`. Each tab = plan name (15px bold) + who it's for (12px). Active tab: brown fill, white text, brown shadow.
- Panel: 2 columns. Left: full-bleed photo (min-height 520px) with a frosted card bottom-left showing DURATION | FOR. Right: eyebrow, H3 (42px), one line, 4 ticked inclusions (rust circle ticks), price block + "Enquire about this plan" + WhatsApp/quote.
- Always exactly 4 inclusions per plan.

**Tech rail card:** 300px wide, charcoal-700, radius 20. Product photo (581:500) on light ground, number badge "01–08" top-left. Below: concern as H3 (28px white), device name in peach 13px bold, one line max.

**Doctor card:** portrait 4:5 photo, name (serif 24px), degrees, "WBMC Reg. No. …". No titles or claims we can't verify.

**Form (both instances):**
Fields, in this order:
1. Your name (text)
2. Mobile number (tel, OTP-verified)
3. What would you like help with? (select: Skin · Laser hair reduction · Hair fall or hair transplant · Body · Women's wellness (private) · A seasonal plan)
4. **When do you want the appointment?** (select, placeholder "Select preferred timing": Within the next 2–3 days · This week · Next week · Later this month · Just exploring for now)
5. Consent checkbox with privacy-policy link
6. Submit "Book a Consultation"
Send the timing value to the CRM / sheet as its own column (`timing`); sales calls "2–3 days" and "This week" leads first.

**FAQ item:** native `<details>`/`<summary>` in a white card, round "+" that rotates 45° when open. Grouped under small rust labels. First item open by default.

---

## 7. Motion system

### Principles
1. Motion explains hierarchy and rewards scrolling. It never blocks reading or the form.
2. Animate **only** `transform`, `translate`, `scale`, `rotate` and `opacity`. Never width, height, top, margin or box-shadow on scroll.
3. One signature ease everywhere: `cubic-bezier(.16, 1, .3, 1)` (expo-out). Linear only for marquee, rotation and scroll-linked progress.
4. The form, its fields and the submit button never animate after load and never move on scroll.
5. Everything respects `prefers-reduced-motion: reduce`: all animation off, content shown in final state.

### Tokens
```css
--ease-out: cubic-bezier(.16, 1, .3, 1);
--dur-fast: 300ms;    /* buttons, tabs, hover colour */
--dur-base: 600ms;    /* FAQ open, card hover lift */
--dur-slow: 1000ms;   /* hero entrance, reveals */
--dur-cine: 2400ms;   /* hero image settle (Ken Burns) */
--stagger: 120ms;     /* between siblings */
--rise: 40px;         /* reveal travel distance */
```

### Where each motion is used

| Motion | Where | Spec | Don't use it for |
|---|---|---|---|
| **Line reveal** (mask + slide up) | Hero H1 only, 3 lines | each line `translateY(110%)→0`, 1.1s, stagger 130ms, start 150ms | Any other heading |
| **Fade-rise entrance** | Hero eyebrow, sub-copy, chips, buttons, trust line, image column | opacity 0→1 + 40px→0, 1s, delays 0.05 / 0.55 / 0.65 / 0.75 / 0.85s; image column 0.3s | Below-the-fold content |
| **Ken Burns settle** | Hero photo; active plan photo on tab change | scale 1.12→1, 2.4s, once | Doctor photos, tech photos |
| **Float** | Hero "Doctor-led care" badge only | translateY 0↔-10px, 5s ease-in-out, infinite | Buttons, forms, prices |
| **Slow spin** | Decorative dashed ring behind hero | 360° in 60s, linear | Anything with text |
| **Scroll reveal** | Every eyebrow, H2, intro line, CTA bar | rise from 40px + fade, scroll-linked from entry 0% to cover 24% | Hero (already animated), form |
| **Stagger reveal** | Children of grids: bento tiles, why columns, how steps, doctors, reviews, trust facts | same as scroll reveal; 2nd and 3rd child offset by 7% and 14% of the range | Rail cards (they move sideways instead) |
| **Marquee** | Treatments ribbon only | translateX 0→-50%, 48s linear infinite, pause on hover, content duplicated once, `aria-hidden` | Logos, reviews, prices |
| **Hover lift** | All cards, tiles, plan panel | translateY -8px + hover shadow, 500ms | Form card, FAQ items |
| **Image zoom on hover** | Photos inside lift cards | scale 1→1.07, 1.1s | Doctor photos on touch devices (fine on desktop) |
| **Button nudge** | All `.btn` | translateY -2px, warm shadow, arrow icon +5px x, 300ms | Text links |
| **Tab switch** | Plan selector | panel re-enters with fade-rise; photo Ken Burns; tab colour 300ms | Page-level navigation |
| **Rail scroll** | Technology | native `scroll-snap-type: x mandatory`; prev/next buttons `scrollBy(±320, smooth)`; buttons scale 1.06 on hover | Vertical scroll-jacking |
| **Accordion** | FAQ | answer fade-rise 600ms; "+" rotates 45° | — |
| **Scroll progress** | 3px clay bar fixed at top | scaleX 0→1 linked to page scroll | — |
| **Sticky header** | Header | sticky, 92% charcoal + 12px backdrop blur | — |

Not allowed: parallax on text, scroll-jacking or pinned horizontal scroll, page-load spinners, bouncing CTAs, typewriter effects, confetti, autoplaying video in the hero, cursor followers, any animation on price or legal text.

### Implementation A: pure CSS (default; what the canvas uses)
```css
@keyframes rise   { from { opacity:0; translate:0 40px } to { opacity:1; translate:0 0 } }
@keyframes lineUp { from { translate:0 110% } to { translate:0 0 } }
@keyframes kb     { from { scale:1.12 } to { scale:1 } }
@keyframes floaty { 0%,100% { translate:0 0 } 50% { translate:0 -10px } }
@keyframes marq   { to { transform:translateX(-50%) } }
@keyframes spin   { to { rotate:360deg } }
@keyframes prog   { from { transform:scaleX(0) } to { transform:scaleX(1) } }

.in     { animation: rise 1s var(--ease-out) both }          /* + inline animation-delay */
.ln     { display:block; overflow:hidden; padding-bottom:.06em }
.ln>span{ display:inline-block; animation: lineUp 1.1s var(--ease-out) both }
.kb     { animation: kb 2.4s var(--ease-out) both }
.floaty { animation: floaty 5s ease-in-out infinite }
.spin   { animation: spin 60s linear infinite }
.marq   { display:flex; width:max-content; animation: marq 48s linear infinite }
.marq:hover { animation-play-state: paused }

.lift { transition: transform .5s var(--ease-out), box-shadow .5s var(--ease-out) }
.lift:hover { transform: translateY(-8px); box-shadow: 0 24px 50px rgba(73,33,19,.16) }
.zoom [data-photo] { transition: transform 1.1s var(--ease-out) }
.zoom:hover [data-photo] { transform: scale(1.07) }
.btn { transition: transform .3s var(--ease-out), box-shadow .3s, filter .3s }
.btn:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(73,33,19,.22); filter: brightness(1.06) }
.btn .arr { transition: transform .3s var(--ease-out) }
.btn:hover .arr { transform: translateX(5px) }

@supports (animation-timeline: view()) {
  .rv, .stag > * { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% cover 24% }
  .stag > *:nth-child(3n+2) { animation-range: entry 7% cover 31% }
  .stag > *:nth-child(3n+3) { animation-range: entry 14% cover 38% }
  .prog { display:block; position:fixed; inset:0 0 auto 0; height:3px; background:#C97B61;
          transform-origin:0 50%; z-index:60; animation: prog linear both; animation-timeline: scroll(root) }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important }
}
```
Key detail: reveals use the `translate` property while hover lift uses `transform`. They are separate properties, so a revealed card can still lift. Don't merge them into one `transform`.
Browsers without scroll-driven animations (Firefox) show content immediately. That is the intended fallback.

### Implementation B: GSAP (if the build already ships JS)
Use GSAP 3 + ScrollTrigger only if the page has a JS bundle anyway. Same timings and ease (`"expo.out"`).
```js
gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  // Hero
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.from(".hero .ln > span", { yPercent: 110, duration: 1.1, stagger: 0.13 }, 0.15)
    .from(".hero .in", { y: 40, autoAlpha: 0, duration: 1, stagger: 0.1 }, 0.3)
    .from(".hero .kb", { scale: 1.12, duration: 2.4 }, 0.3);
  gsap.to(".hero-badge > div", { y: -10, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1 });

  // Section reveals
  gsap.utils.toArray(".rv").forEach(el =>
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 1, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
  gsap.utils.toArray(".stag").forEach(grid =>
    gsap.from(grid.children, { y: 40, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.12,
      scrollTrigger: { trigger: grid, start: "top 85%", once: true } }));

  // Progress bar
  gsap.to(".prog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
});
```
In React/Next.js wrap this in `useGSAP(() => {...}, { scope: rootRef })`. Use `once: true` on reveals; never re-hide content when scrolling back up. Keep hover effects in CSS, not GSAP.

---

## 8. Performance budget (Google Ads Quality Score)

- LCP < 2.5s on 4G mobile. The LCP element is the hero photo: preload it, serve WebP/AVIF, `fetchpriority="high"`, explicit width/height, max ~120 KB on mobile.
- Don't hide the H1 with `opacity: 0` at load; the line reveal uses clipping + translate only, so text paints immediately.
- All other images `loading="lazy"`, WebP, sized to their slot (tiles ≤ 900px wide, tech cards ≤ 600px, doctors ≤ 500px).
- CLS < 0.1: every image has `aspect-ratio` set; fonts use `display=swap` with matched fallbacks.
- No carousel library, no Lottie, no video in the hero. GSAP (if used) is the only animation dependency; load it deferred.
- Total JS on the page under ~60 KB gzipped.

---

## 9. Images

| Slot | Ratio | Content |
|---|---|---|
| Hero | 10:11 in arch frame | ESMER three-women brand shoot |
| Bento: Skin / Hair / Body / Women's | fills tile | Hydrafacial in clinic · scalp care/GFC · Evolve X session · calm consultation room |
| Plans (×5) | fills left half, min 520px tall | bride (real shoot) · groom in sherwani/kurta · healthy-skin model or barrier illustration · laser device + forearm · consultation room |
| Tech rail (×8) | 581:500 | Device photos from esmerskin.com/technology (WordPress uploads, 2026/05) |
| Doctors (×8) | 4:5 | Photos from esmerskin.com/doctors |
| FAQ help card | 16:10 | Reception / care advisor |
| Footer map | 16:9 | Static map image of 6 Sarojini Naidu Sarani |

Warm grade, natural skin, no heavy retouching. Every image needs meaningful `alt` text.

---

## 10. Tracking hooks

Add these attributes so GTM/GA4 and the Meta Pixel can fire separate conversions:
- `data-track="form_submit"` on both forms (send `concern` and `timing`).
- `data-track="call_click"` on every `tel:` link.
- `data-track="whatsapp_click"` on every `wa.me` link.
- `data-track="plan_tab"` + `data-plan="<name>"` on plan tabs (engagement event, not a conversion).

---

## 11. Copy voice

Calm, specific, doctor-led. Short sentences. Explain the reason ("Less strong sun between sessions suits the treatment") instead of hyping the result. Section headings are crisp and professional, never punchy slang. Placeholders the clinic must fill stay in square brackets: `₹[X]`, `[X.X] Google rating`, `[Days and hours]`, `[EMI available]`. Don't ship a bracket to production.

---

## 12. Accessibility checklist

- Real `<button>`, `<a href>`, `<label>` + inputs; no click handlers on divs.
- Icon-only buttons have `aria-label`; decorative SVGs `aria-hidden="true"`.
- Visible focus ring: 2px `--rust-600` outline, 3px offset.
- Marquee is `aria-hidden`; the same treatments exist in the Treatments section as real text.
- Tabs follow the ARIA tabs pattern (arrow keys move between tabs).
- Colour is never the only signal; active tab also changes weight/shadow.
