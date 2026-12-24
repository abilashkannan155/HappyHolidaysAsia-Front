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

- `media.id` is a stable CMS media key; `url` must be an absolute HTTPS URL in production.
- `altText` is required and should describe the actual image, not repeat a filename.
- `role` is one of `hero`, `category`, `destination`, or `tour`.
- Category `mediaId` references a media `id`.
- Destination `image` is a published CDN URL; `count` is a CMS-maintained display count, not live inventory.
- Featured and promotional IDs currently reference the frontend's existing demo tour catalogue. Unknown IDs are ignored.
- Do not expose drafts, private customer information, supplier credentials, or unpublished pricing through this public endpoint.

## Runtime behavior and current scope

- The homepage renders immediately using local demo content, then replaces it with valid API content.
- A network error, non-success response, malformed payload, or empty section falls back to demo content.
- The request is cancelled when the homepage unmounts.
- This is a frontend integration contract only. The CMS endpoint, database, media storage, authentication and publishing workflow still need backend implementation.
- The tour catalogue itself remains local demo data. A separate paginated public tours API and validated tour DTO are required before tours can be managed end-to-end from the CMS.
