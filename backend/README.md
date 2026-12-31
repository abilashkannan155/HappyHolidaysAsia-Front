# Happy Holidays Asia homepage CMS API

This API is added temporarily inside the frontend repository under `backend/` so it can be moved to a dedicated backend repository later without changing the public API contract.

## Stack and responsibilities

- .NET 10 minimal API
- PostgreSQL with EF Core / Npgsql
- JWT bearer authentication for all admin operations
- Public read endpoint returns published content only
- Optimistic concurrency via the `ETag` response and `If-Match` request header
- Draft, preview, publish, revision history and revision restore
- JSONB document stores ordered homepage sections, presentation settings, responsive settings, media references and localization configuration

## Run locally

1. Create a PostgreSQL database.
2. Apply `HappyHolidaysAsia.Api/Migrations/001_homepage_cms.sql`.
3. Configure environment variables:

```bash
ConnectionStrings__HomepageCms="Host=localhost;Database=happy_holidays_asia;Username=postgres;Password=..."
AUTH_JWT_SIGNING_KEY="replace-with-at-least-32-random-bytes"
AUTH_JWT_ISSUER="happy-holidays-asia"
AUTH_JWT_AUDIENCE="happy-holidays-asia-admin"
CORS_ALLOWED_ORIGINS__0="http://localhost:5173"
```

4. Run:

```bash
dotnet run --project backend/HappyHolidaysAsia.Api
```

The API expects an existing trusted identity provider to issue JWTs with `Admin` or `ContentEditor` role claims. It deliberately does not add a demo admin password or mint tokens from the frontend.

## Endpoints

| Method | Path | Access | Behavior |
|---|---|---|---|
| GET | `/api/public/content/home` | Public | Published document only; 404 until first publish |
| GET | `/api/admin/homepage/draft` | Editor | Current draft and ETag |
| PUT | `/api/admin/homepage/draft` | Editor | Validate and save draft; requires If-Match |
| GET | `/api/admin/homepage/preview` | Editor | Read draft for authenticated preview |
| POST | `/api/admin/homepage/publish` | Editor | Atomically publish current draft and create revision |
| GET | `/api/admin/homepage/revisions` | Editor | Latest 50 published revisions |
| POST | `/api/admin/homepage/revisions/{version}/restore` | Editor | Restore and republish a prior revision |

## Homepage document

Every section must have a stable unique `id`, `visible`, integer `order`, and objects for `content`, `layout`, `style` and `responsive`. Content and media are JSON data, not compiled UI. The frontend renderer must map known section types to existing components and must not execute arbitrary HTML or CSS from the document.

Localization example:

```json
{
  "settings": {
    "localization": {
      "selectorEnabled": false,
      "defaultLanguage": "en",
      "languages": [
        { "code": "en", "label": "English", "enabled": true },
        { "code": "ar", "label": "Arabic", "enabled": false }
      ]
    }
  }
}
```

The selector is hidden by default. Admin can enable it and manage enabled languages. The default language must remain enabled.

## Operational notes

- Never commit database passwords or JWT signing keys.
- Apply schema SQL through a controlled migration pipeline before starting the API.
- Configure HTTPS and CORS allow-list for deployed environments.
- Configure a real identity provider and role mapping before enabling admin operations.
- Back up PostgreSQL and retain revision rows according to the content-retention policy.
