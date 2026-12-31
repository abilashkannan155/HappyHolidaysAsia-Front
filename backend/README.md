# Happy Holidays Asia homepage CMS API

The API is temporarily housed in the frontend repository under `backend/` because a dedicated backend repository was not supplied. It can be moved to its own repository later without changing its HTTP contract.

## Stack

- .NET 10 minimal API
- PostgreSQL with EF Core / Npgsql
- JWT bearer authentication for admin operations
- JSONB homepage document with ordered, configurable sections
- Draft, authenticated preview, publish, revision history and restore
- Optimistic concurrency through ETag / If-Match

## Local setup

1. Create a PostgreSQL database and apply `HappyHolidaysAsia.Api/Migrations/001_homepage_cms.sql`.
2. Configure:

```bash
ConnectionStrings__HomepageCms="Host=localhost;Database=happy_holidays_asia;Username=postgres;Password=..."
AUTH_JWT_SIGNING_KEY="replace-with-at-least-32-random-bytes"
AUTH_JWT_ISSUER="happy-holidays-asia"
AUTH_JWT_AUDIENCE="happy-holidays-asia-admin"
CORS_ALLOWED_ORIGINS__0="http://localhost:5173"
```

3. Run `dotnet run --project backend/HappyHolidaysAsia.Api`.

The API expects a trusted identity provider to issue JWTs with `Admin` or `ContentEditor` role claims. No demo admin password or frontend token-minting endpoint is provided.

## Endpoints

| Method | Path | Access |
|---|---|---|
| GET | `/api/public/content/home` | Public published document only |
| GET | `/api/admin/homepage/draft` | Editor |
| PUT | `/api/admin/homepage/draft` | Editor; requires If-Match |
| GET | `/api/admin/homepage/preview` | Editor |
| POST | `/api/admin/homepage/publish` | Editor; requires If-Match |
| GET | `/api/admin/homepage/revisions` | Editor |
| POST | `/api/admin/homepage/revisions/{version}/restore` | Editor; requires If-Match |

A successful draft save returns the updated ETag. The client must send that exact version in If-Match on the next mutation. Public reads return 404 until the first publication and never return draft JSON.

## Document shape

Every section has a unique `id`, `visible`, integer `order`, and `content`, `layout`, `style`, and `responsive` objects. The renderer must map known section types to approved React components; do not execute arbitrary HTML or CSS stored in JSON.

```json
{
  "schemaVersion": 1,
  "settings": {
    "localization": {
      "selectorEnabled": false,
      "defaultLanguage": "en",
      "languages": [
        { "code": "en", "label": "English", "enabled": true },
        { "code": "ar", "label": "Arabic", "enabled": false }
      ]
    }
  },
  "sections": [
    {
      "id": "hero",
      "type": "hero",
      "visible": true,
      "order": 10,
      "content": { "title": "See the world", "accent": "one story at a time" },
      "media": { "desktop": "media-id-hero", "mobile": "media-id-hero-mobile" },
      "layout": { "width": "full", "alignment": "left" },
      "style": { "overlay": "#142f4d", "accent": "#8fc5f2" },
      "responsive": { "mobile": { "alignment": "left", "minHeight": "680px" } }
    }
  ]
}
```

The selector is off by default. Admin can enable it and configure supported languages; the default language must remain enabled.

## Remaining integration gates

This backend foundation does not yet make the current React homepage or builder use these endpoints. The existing browser-local preview state and hardcoded homepage sections still need to be migrated to this API and a typed section renderer. The current demo admin login must also be replaced or connected to a trusted JWT identity provider. Media binary upload/storage and translations for actual page copy are separate integrations. Do not deploy or describe the homepage as database-driven until those frontend and identity integrations are complete and verified.
