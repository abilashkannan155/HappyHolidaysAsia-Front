# Happy Holidays Asia Frontend

Premium, responsive travel discovery and enquiry experience for Happy Holidays Asia.

## UI scope
- Fixed holiday packages, custom trips, FIT, college IV, school tours, pilgrimage, strangers trips, bike tours.
- Homepage, category and package discovery, package details, enquiry flow, custom trip request, contact and destination content.
- English-only public and admin experience; localization and RTL switching are intentionally out of scope.
- Referral partner program surfaces and limited-time/real departure offer countdown surfaces.
- Company service pathways for corporate travel, student mobility and partner services.
- CMS/API-ready content model. Homepage imagery is represented as media records in the local demo data layer; replace the demo adapter with the production API when available.

## Development
Run `npm install`, then `npm run dev`.
Run `npm run typecheck` and `npm run build` before release.

The repository initially contained no commits or files. This is the first frontend foundation commit.


## UI preview boundaries
The public UI includes local demonstration data so the journeys can be explored before a backend is connected. Enquiry and partner registration confirmations are browser-preview states, not live CRM submissions. Configure the production API base URL, company contact details, WhatsApp Business number, content/media API, identity provider, payment provider and email service before launch.

The GitHub Actions workflow `.github/workflows/frontend-quality.yml` runs the TypeScript check and production build on pushes and pull requests.

## Content Studio preview

Open `/admin` to explore the responsive Content Studio interface. It includes a workspace overview, package/destination/category/media management, homepage and navigation configuration, offer countdown administration, enquiry inbox, referral partner review, team permission configuration, and business settings.

The current Content Studio uses clearly labelled demo records held in React state. It is a frontend workflow prototype, not a secure production admin system: records are not persisted to a server, roles are not enforced, and publishing does not change the public site. Connect authenticated CMS APIs, durable storage, audit logging, upload processing, and server-side authorization before production use.


## Public page URLs

The frontend uses the browser History API to provide shareable URLs for its existing page views, including destination guides, experience categories, journey details and destination-filtered journey discovery. Production static hosting must rewrite unknown public paths to `index.html` so a direct refresh can load the React application. Keep `/admin` behind the production identity provider and server-side authorization; the current admin page is a demo workspace only.


## Progressive web app and offline behavior

The production build registers a lightweight same-origin service worker. It caches the application shell and same-origin built assets for repeat visits, and provides a branded offline fallback for navigation when the network is unavailable. API requests and third-party media are intentionally not cached. The web app manifest enables installation where supported. A production deployment must serve the site over HTTPS (localhost is also supported by browsers for development).


## Supplier pricing preview

The admin Operations → Supplier pricing screen is a frontend-only demonstration. Add, edit, search, filter and archive actions use browser localStorage on the current device. Prices and selling-rate calculations are indicative only; they are not confirmed supplier quotations and are not shared with other admins. The demo does not call a backend, database or supplier API.

## Customer experience suite

The homepage includes destination discovery, region filtering, a travel readiness checklist, contextual WhatsApp enquiry, an indicative budget view and a local-only price-alert preference. The review area intentionally does not fabricate customer testimonials. Price alerts are not sent, and catalogue pricing is not a booking quote.
