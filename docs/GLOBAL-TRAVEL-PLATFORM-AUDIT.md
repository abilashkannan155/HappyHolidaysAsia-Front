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

## Verified limitations

These are important boundaries, not reasons to discard the existing implementation:
- `src/App.tsx` uses local view state rather than a routing library. New pages should integrate with this existing navigation unless a separately justified migration is approved.
- `src/services/contentService.ts` has adapters for home content, tours, destinations, tour detail and enquiry submission. The adapters do not prove the server endpoints are deployed.
- The destination page currently discovers destinations, but the destination route mainly filters tours. A full destination editorial profile (history, culture, food, seasons, nearby places, tips, related experiences and packages) is not yet implemented.
- Experience categories are currently narrower than the requested catalogue. Cultural, heritage, village, culinary, wildlife, wellness, family, honeymoon, photography, festival, slow, sustainable and community-based experiences need first-class content.
- Journal and gallery views exist, but traveller story submission, media upload, itinerary sharing, reviews and moderation are not demonstrated as live.
- Referral partner and account views exist, but verified attribution, eligibility rules, reward ledger, payout and authentication are not demonstrated as live.
- The admin workspace seeds local demo records and holds edits in browser state. It is not yet a persisted CMS. Do not describe it as production-ready.
- The current booking enquiry endpoint does not provide confirmed inventory, price quotes, reservation holds or payment checkout.
- The WhatsApp URL in `src/App.tsx` is a placeholder number and must be configured before launch.
- `package.json` exposes build and typecheck scripts but no test script. CI returned no workflow run for the latest design/history commits at audit time.
- The current app is not shown to use Tailwind, shadcn/ui, Zod, TanStack Table, or a centralized Axios client. Do not add them merely to satisfy a checklist; first confirm whether they are needed and introduce only where they solve an actual gap.
- PWA, SEO route metadata, structured data, comprehensive translations and accessibility acceptance require separate verification.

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
