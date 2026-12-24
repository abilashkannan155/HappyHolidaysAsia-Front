# Public homepage CMS contract

The React homepage reads public content from `GET {VITE_PUBLIC_API_BASE_URL}/api/public/content/home`.
When `VITE_PUBLIC_API_BASE_URL` is empty, the request is made against the same origin.

The endpoint is read-only and must return only published, public content. The frontend accepts either a direct object or an envelope with a `data` object.

## Response

```json
{
  "data": {
    "media": [
      {
        "id": "hero-01",
        "url": "https://cdn.example.com/media/home-hero.webp",
        "altText": "Travellers overlooking a mountain valley",
        "role": "hero"
      }
    ],
    "categories": [
      {
        "name": "Holiday packages",
        "description": "Thoughtfully planned escapes.",
        "mediaId": "cat-holiday"
      }
    ],
    "destinations": [
      {
        "name": "Kerala",
        "country": "India",
        "count": 18,
        "image": "https://cdn.example.com/media/kerala.webp",
        "note": "Backwaters, tea hills and slow days"
      }
    ],
    "featuredTourIds": ["tour-001", "tour-004"],
    "promotionalTourId": "tour-004"
  }
}
```

## Field rules

- `media.id` is a stable CMS media key; `url` must be an absolute HTTPS URL in production. Optional `videoUrl` and `posterUrl` values must also be absolute HTTPS URLs.
- `altText` is required and should describe the actual image, not repeat a filename.
- `role` is one of `hero`, `category`, `destination`, or `tour`.
- Category `mediaId` references a media `id`.
- Destination `image` is a published CDN URL; `count` is a CMS-maintained display count, not live inventory.
- Featured and promotional IDs currently reference the frontend's existing demo tour catalogue. Unknown IDs are ignored.
- Tour media records use stable IDs in the form `tour-{tourId}` (for example, `tour-tour-001`) and `role: "tour"`. The homepage resolves featured and promotional tour imagery through these media records.
- The homepage hero, travel pathway imagery, category tiles, destination cards, featured tours, offer feature and referral banner all resolve imagery through the media/content service. The demo adapter supplies sample media records; production should supply approved CMS/CDN records.
- Do not expose drafts, private customer information, supplier credentials, or unpublished pricing through this public endpoint.

## Runtime behavior and current scope

- The homepage renders immediately using local demo content, then replaces it with valid API content.
- A network error, non-success response, malformed payload, or empty section falls back to demo content.
- The request is cancelled when the homepage unmounts.
- This is a frontend integration contract only. The CMS endpoint, database, media storage, authentication and publishing workflow still need backend implementation.
- The tour catalogue itself remains local demo data. A separate paginated public tours API and validated tour DTO are required before tours can be managed end-to-end from the CMS.

## Additional public discovery endpoints

### `GET /api/public/tours`

Query parameters:
- `page` (1-based integer)
- `pageSize` (integer; frontend requests 9 for the catalogue and up to 48 for a destination guide)
- `search` (optional text across title, location, country and summary)
- `category` (optional published category)
- `sort` (`recommended`, `price-low`, `price-high`, `rating`)
- `destination` (optional destination name; match destination locations and country)

Expected response:

```json
{
  "data": {
    "items": [
      {
        "id": "tour-001",
        "slug": "kerala-backwater-and-hills",
        "title": "Kerala, slowly and beautifully",
        "location": "Munnar · Alleppey · Kumarakom",
        "country": "India",
        "category": "Holiday packages",
        "duration": "6 days · 5 nights",
        "price": 24999,
        "rating": 4.9,
        "reviewCount": 126,
        "image": "https://cdn.example.com/tours/kerala.webp",
        "imageAlt": "Kerala backwaters and palm trees",
        "summary": "A considered journey through Kerala.",
        "highlights": ["Tea gardens", "Backwater houseboat"],
        "itinerary": [{"day":"Day 1","title":"Arrival","detail":"Arrive and settle in."}],
        "includes": ["Accommodation", "Breakfast"]
      }
    ],
    "page": 1,
    "pageSize": 9,
    "totalItems": 24,
    "totalPages": 3
  }
}
```

The frontend validates essential tour fields and falls back to the local sample catalogue if the endpoint is unavailable or malformed. Production API validation must be stricter and must validate every itinerary and inclusion item.

### `GET /api/public/destinations`

Return either an array or a paged envelope with `items`. Each destination includes `name`, `country`, `count`, `image` and `note`. The destination `count` is descriptive metadata, not live departure capacity.

## Backend acceptance requirements

- Only published and currently visible records may be returned.
- Enforce bounded `pageSize` server-side (maximum 48 or lower).
- Whitelist sort values and parameterize all search filters.
- Use stable ordering with a unique tie-breaker so paging does not duplicate or skip records.
- Return total counts consistent with the same filters.
- Do not treat a displayed price or sample rating as a confirmed quotation or availability guarantee.
- Serve images through approved public CDN/storage URLs; never expose private storage keys or customer data.
- Add contract tests for empty results, invalid filters, pagination boundaries, unpublished records, and API failure handling.

### `GET /api/public/tours/{slug}`

Returns one published tour in the same shape as a catalogue item, with optional `gallery` media:

```json
{
  "data": {
    "id": "tour-001",
    "slug": "kerala-backwater-and-hills",
    "title": "Kerala, slowly and beautifully",
    "location": "Munnar · Alleppey · Kumarakom",
    "country": "India",
    "category": "Holiday packages",
    "duration": "6 days · 5 nights",
    "price": 24999,
    "rating": 4.9,
    "reviewCount": 126,
    "image": "https://cdn.example.com/tours/kerala-cover.webp",
    "imageAlt": "Kerala backwaters",
    "gallery": [
      { "url": "https://cdn.example.com/tours/kerala-hills.webp", "altText": "Tea gardens in Munnar" },
      { "url": "https://cdn.example.com/tours/kerala-houseboat.webp", "altText": "Houseboat on the backwaters" }
    ],
    "summary": "A considered journey through Kerala.",
    "highlights": ["Tea gardens", "Backwater houseboat"],
    "itinerary": [{"day":"Day 1","title":"Arrival","detail":"Arrive and settle in."}],
    "includes": ["Accommodation", "Breakfast"]
  }
}
```

The detail page requests the slug endpoint when a journey is opened. The initial catalogue record remains visible while details refresh; the endpoint may provide richer itinerary, highlights and gallery data. Return 404 for unpublished or unknown slugs. Do not return private supplier notes, internal margins or customer information.


## Public booking enquiry submission

### `POST /api/public/booking-enquiries`

The website submits the reviewed enquiry only after the traveller confirms the review step.

Request:

```json
{
  "name": "A Traveller",
  "email": "traveller@example.com",
  "phone": "+91 9876543210",
  "travelDate": "2027-03-15",
  "travellers": 2,
  "message": "Please share family room options.",
  "tourId": "tour-001",
  "source": "website"
}
```

Success response (reference is optional):

```json
{
  "data": {
    "reference": "HHA-2027-000123"
  }
}
```

The frontend displays a reference only when the API returns one. A successful response means an enquiry was accepted, not that a booking, seat allocation, quote or payment exists.

Backend requirements:
- Validate and normalize all fields server-side; enforce request-size limits and bounded traveller counts.
- Apply rate limiting, bot protection and abuse monitoring. Never trust client-side validation.
- Store consent timestamp, privacy notice version and submission source with the enquiry.
- Protect personal data with access controls, encryption at rest/in transit, retention/deletion rules and audit logging.
- Return safe validation errors; never expose stack traces or internal customer/supplier data.
- Use idempotency protection to avoid duplicate submissions on retries.
- Send notifications through a durable outbox with retry and delivery status; do not make email/WhatsApp delivery a prerequisite for accepting the enquiry.
- Add integration tests for valid requests, invalid email/phone/date, excessive travellers, missing consent, duplicate submissions, rate limits, persistence and notification retry.

No availability endpoint, reservation hold, inventory allocation, payment checkout or live booking confirmation is implemented by this frontend change. Those require separate backend contracts.


## Travel history timeline

### `GET /api/public/travel-stories/timeline`

The Story of Travel page reads a curated, administrator-managed timeline from this public endpoint. Until the API is available, the frontend uses clearly labelled editorial demo content.

Response may be a direct array or `{ "data": [...] }`. Each published item must include:

- `id`, `period`, `title`, `summary`, `story`
- `route`: historically cautious route/network description; avoid implying a single fixed route where networks changed over time
- `destination`, `destinationView`: internal destination discovery target
- `image`, `imageAlt`
- `sourceTitle`, `sourceUrl`: verifiable historical reference

Editorial governance:
- Publish only fact-checked copy with a named source and editorial reviewer.
- Distinguish migration, trade, pilgrimage and exploration from leisure tourism; do not project modern tourism categories onto ancient movement.
- Describe Thomas Cook's 1841 Leicester–Loughborough excursion as an important milestone in organised commercial travel, not the beginning of all travel or the first-ever leisure excursion.
- Treat the Silk Roads as changing networks of land and maritime routes, not one fixed road.
- Require image rights, provenance, captions and accessibility text.
- Keep source URLs visible to visitors and revalidate them during editorial review.

## API coverage and implementation status

The frontend currently has public adapters for homepage content, tour catalogue, destination catalogue, tour details, booking enquiries and the travel-history timeline. Each adapter has a demo fallback. Demo fallback is not evidence that a live backend endpoint exists.

The following remain separate backend contracts and must not be simulated as confirmed transactions: departure inventory and availability holds, live quotes, reservation/booking confirmation, payment checkout, customer account authentication, community story/media upload and moderation, referral attribution and reward settlement, destination/experience detail CMS, translations and dynamic navigation.


## Progressive image and video media

Media records may optionally include `videoUrl` and `posterUrl`. Existing image-only records remain valid.

```json
{
  "id": "hero-01",
  "url": "https://cdn.example.com/media/alps-poster.webp",
  "posterUrl": "https://cdn.example.com/media/alps-poster-1920.avif",
  "videoUrl": "https://cdn.example.com/media/alps-loop-720p.mp4",
  "altText": "A mountain train travelling through an alpine valley",
  "role": "hero"
}
```

Delivery requirements:
- Store binaries in object storage and deliver through a CDN. PostgreSQL stores metadata and URLs, never video bytes.
- Keep `url` as a required image fallback; use an optimized AVIF/WebP `posterUrl` where available.
- Use short, silent, loopable clips (typically 5–12 seconds), compressed MP4/H.264 and optional WebM renditions.
- The homepage attaches the video source only when the hero approaches the viewport. Reduced-motion visitors retain the poster. If playback fails, the poster remains.
- Keep catalogue cards image-first. Reserve video for the homepage hero and selected editorial destination features.
- Generate responsive image derivatives and compressed video renditions during upload. Validate MIME type, file size and duration, scan uploads, and use signed administrative upload URLs.
- Monitor storage and CDN egress. Delivery cost is driven by bytes watched, cache misses and traffic volume.
