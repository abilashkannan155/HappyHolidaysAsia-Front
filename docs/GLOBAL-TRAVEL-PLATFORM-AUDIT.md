# Global Travel Discovery Platform — Existing Project Audit

Audit basis: source files on `main` inspected on 24 December 2026. This is a source-level audit; it is not a local browser acceptance test or backend deployment verification.

## Preserve and extend

The existing application is a React 19 + TypeScript + Vite frontend with a state-driven view switch in `src/App.tsx`. Preserve this structure and its existing work.

Already implemented in the frontend:
- Premium homepage refinement and the first editorial redesign pass.
- Responsive navigation and desktop experience mega-menu.
- Tour catalogue search, category filters, sorting and pagination.
- Tour detail pages with itinerary, highlights, inclusions and enquiry CTA.
- Destination discovery list with country filters.
- Specialist request forms for custom/FIT, college, school, pilgrimage, strangers and bike trips.
- Offers listing and countdown component.
- Enquiry review flow and a public booking-enquiry API adapter.
- Public content adapters for homepage, tours, destinations and tour detail.
- Admin workspace navigation for packages, destinations, media, homepage, menus, offers, enquiries, bookings, quotations, departures, partners, translations and settings.

Newly added in this enhancement:
- The Story of Travel navigation entry and interactive historical timeline.
- Timeline editorial content with visible references and cautious historical wording.
- A public timeline service adapter with demo fallback.
- The timeline CMS endpoint contract.

## Continued frontend delivery

The following work has since been merged into `main`:

- Disha trip planning: downloadable HTML proposals, destination ranking, journey comparison, activity discovery, route sequencing, heuristic feasibility checks, editable budget scenarios, budget-fit guidance, browser draft persistence, flexible dates, date-aware route pacing, seasonal preparation, traveller-specific readiness checklist and route/traveller-aware experience ranking.
- Destination discovery: all twelve editorial experience categories are now available directly from destination guides and link to their matching category landing pages.
- Navigation: browser History API routes support direct journey, destination and experience URLs, destination-filtered journey discovery, and back/forward navigation.
- PWA foundation: web app manifest, application icon, production service worker, same-origin app-shell/static-asset caching and branded offline navigation fallback. API responses and third-party media are intentionally excluded from cache.
- SEO foundation: route-aware page titles, descriptions, canonical URLs, Open Graph and Twitter metadata; document language and direction follow the selected locale.

Pull requests #24, #25, #26, #27, #29, #30, #31, #32, #33 and #36 were merged. Their frontend quality workflows passed TypeScript validation, production builds and browser checks. PR #30 added six Playwright smoke tests for homepage rendering, destination/category navigation, direct journey links, browser navigation, 320px overflow and the PWA manifest. PR #31 moved homepage imagery onto the CMS media contract and removed the unresolved hero asset. PR #32 reduced the initial JavaScript bundle from 698.47 kB to 317.78 kB. PR #33 added responsive overflow checks for twelve routes across 320, 390, 768, 1024 and 1440px; a tablet-width destination navigation overflow was corrected. PR #36 added axe-core checks on four key routes and fixed accessible-name, form-label and text-contrast issues. Its complete Playwright workflow passed all 25 tests, including Disha natural-language route editing, stop duration changes, route reordering and month-level date flexibility. PR #37 added a typed destination-guide CMS API contract with strict content/HTTPS-image validation, visible CMS-versus-demo source labels, safe fallback to the bundled guide, and CMS gallery imagery for destination heroes. Its Playwright workflow passed all 28 tests, including valid CMS content, unavailable API fallback and rejection of insecure media. PR #38 added shared English, Malayalam, Arabic and Hindi interface dictionaries, localized the primary navigation/footer and key Disha controls, and verified Malayalam, Arabic RTL and Hindi LTR switching. Its Playwright workflow passed all 29 tests. PR #39 extended those translations into the dedicated TripPlanner route, including localized form fields, route controls, sample itinerary and budget preview; its Playwright workflow passed all 30 tests. PR #40 localized the journey catalogue, filters, comparison controls, cards and the main journey detail content, including transport, accommodation, policies and FAQs; its Playwright workflow passed all 32 tests. PR #41 localized the booking calendar, traveller selector, savings illustration and route explorer in all four languages; its Playwright workflow passed all 33 tests. PR #42 localized the shared specialist enquiry modal, validation, review and submission states in all four languages; its Playwright workflow passed all 34 tests. PR #43 localized the separate referral partner registration dialog and confirmation state in all four languages; its Playwright workflow passed all 35 tests. PR #44 localized the partner landing page, contact page, corporate and education travel pages, customer/partner portal and about page; its Playwright workflow passed all 37 tests. PR #45 localized custom trip request capture and the public experience/booking category discovery page in all four languages; its Playwright workflow passed all 39 tests.

## Verified limitations

These are important boundaries, not reasons to discard the existing implementation:
- `src/App.tsx` uses local view state rather than a routing library. New pages should integrate with this existing navigation unless a separately justified migration is approved.
- `src/services/contentService.ts` has adapters for home content, tours, destinations, tour detail and enquiry submission. The adapters do not prove the server endpoints are deployed.
- Destination guides contain editorial profiles for Kerala, Bali, Japan and Nepal. Other destinations use a generic editorial fallback until a complete, reviewed destination content catalogue is supplied through the CMS. The current demo destination catalogue is intentionally small.
- The experience discovery taxonomy now exposes twelve editorial styles, but several specialist categories still have no dedicated catalogue records or verified supplier experiences. Expand them through the CMS rather than fabricating inventory.
- Journal and gallery views exist, but traveller story submission, media upload, itinerary sharing, reviews and moderation are not demonstrated as live.
- Referral partner and account views exist, but verified attribution, eligibility rules, reward ledger, payout and authentication are not demonstrated as live.
- The admin workspace seeds local demo records and holds edits in browser state. It is not yet a persisted CMS. Do not describe it as production-ready.
- The current booking enquiry endpoint does not provide confirmed inventory, price quotes, reservation holds or payment checkout.
- The WhatsApp URL in `src/App.tsx` is a placeholder number and must be configured before launch.
- `package.json` exposes build and typecheck scripts but no test script. CI returned no workflow run for the latest design/history commits at audit time.
- The app uses its existing React/CSS component system and typed service adapters. It does not currently use Tailwind, shadcn/ui, Zod, TanStack Table or a centralized Axios client. Do not add them merely to satisfy a checklist; introduce them only where a concrete need justifies the migration.
- SEO metadata is client-rendered; server-side rendering or prerendering, structured data, sitemap generation and deployed search/social crawler validation remain outstanding.\n- English, Malayalam, Arabic and Hindi are selectable, but translation coverage is partial: common navigation and homepage labels are translated while many inner-page, Disha and admin strings remain English.\n- PWA installation, update behavior and offline navigation still require real-device acceptance on the deployed HTTPS origin.\n- Playwright now covers 25 browser checks, including a 12-route responsive matrix and axe-core scans on four core routes. These are useful automated gates, not a complete accessibility certification. Keyboard-only flows, screen-reader testing, visual regression, reduced-motion behavior and additional browser/device combinations still require manual acceptance.

## Recommended implementation sequence

### Track A — Discovery and editorial content
1. Build destination profiles on the existing destination route and typed service boundary.
2. Expand the experience taxonomy and experience detail pages.
3. Add related destinations, editorial stories, nearby places and contextual tour discovery.
4. Add route-aware interactive map presentation once a suitable map provider/key and data contract are selected.

### Track B — Storytelling and community
1. Expand the travel-history timeline into CMS-managed articles and verified source records.
2. Add journal article detail, traveller submissions, media upload and itinerary sharing.
3. Add moderation states, reporting, consent, media rights and privacy retention.
4. Add partner referral attribution, eligibility, reward ledger and payout history behind authenticated APIs.

### Track C — Commercial operations
1. Departure and inventory read models with timestamps and freshness indicators.
2. Server-side quotation calculation and explicit expiry/terms.
3. Booking request, inventory hold, confirmation and cancellation state machine.
4. Payment provider checkout and verified webhook reconciliation.
5. Customer communications through durable notification outbox.

### Track D — CMS, quality and international readiness
1. Persist admin content and publish workflows through authenticated role-scoped APIs.
2. Dynamic homepage sections, navigation, media, translations and markets.
3. SEO metadata, canonical URLs, sitemap, structured data and social previews.
4. PWA/offline boundaries, image optimisation, caching and performance budgets.
5. Add unit, component, contract, accessibility and end-to-end tests; verify desktop, mobile and RTL.

## Architectural guardrails

- Keep UI components dependent on typed feature services, not directly on fetch or database details.
- Keep demo adapters explicit and expose the content source state to users/editors where it affects trust.
- Use server-side validation and authorisation for all writes; client validation is only usability support.
- Use immutable, source-attributed editorial history content with review and publication status.
- Model inventory, booking, payment and referral rewards as explicit server-owned state machines.
- Do not show fabricated scarcity, availability, ratings, reviews, prices, contributor rewards or historical citations.
- Keep customer-facing pages free of implementation progress/status content.

## Immediate next implementation target

Destination editorial profiles and the expanded experience taxonomy. They connect the new Story of Travel page to the commercial journey: history → place → culture/experience → related tours → enquiry.
