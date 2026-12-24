# Destination Guide CMS Contract

## Purpose

The destination guide is a public editorial surface, separate from live inventory, bookings, prices and operational travel advisories. The React frontend can render a CMS-managed guide when the public API is configured and validated; otherwise it keeps the reviewed demo guide content already bundled with the frontend.

## Endpoint

`GET /api/public/destinations/{name}/guide`

- `{name}` is URL-encoded by the frontend and must resolve to the exact destination name requested.
- The API may return the guide directly or inside a `data` object.
- The response must use JSON and return an appropriate non-2xx status when no published guide exists.
- The public endpoint must expose only published, approved editorial content. Drafts and unpublished media must not be returned.

## Response shape

```json
{
  "data": {
    "name": "Kerala",
    "lead": "A destination introduction.",
    "culture": "Culture and everyday-life notes.",
    "food": "Food and regional-kitchen notes.",
    "heritage": "Heritage and context notes.",
    "stay": "Pacing and stay-planning notes.",
    "gallery": [
      {
        "url": "https://cdn.example.com/destinations/kerala/backwaters.webp",
        "alt": "Kerala backwater landscape"
      }
    ],
    "history": "A concise, editor-reviewed destination history.",
    "tips": [
      "A practical, locally reviewed travel note."
    ],
    "seasons": [
      {
        "label": "Drier months",
        "period": "Generally November – February",
        "detail": "A broad seasonal planning cue. Check local conditions."
      }
    ],
    "essentials": [
      {
        "label": "Currency",
        "value": "Indian rupee (INR). Verify current payment practices."
      }
    ]
  }
}
```

## Frontend validation

The frontend rejects the remote guide and keeps the demo fallback unless all required fields are valid:

- Destination name must exactly match the requested destination (case-insensitive).
- Editorial text is plain text, non-empty and length-limited. The frontend never injects CMS HTML.
- Gallery must contain 1–8 items. Every image URL must be absolute HTTPS and every item must have alternative text.
- Tips must contain 1–12 entries.
- Seasons must contain 1–8 entries with label, period and detail.
- Essentials must contain 1–12 entries with label and value.
- Invalid, missing, unpublished, network-failed or non-JSON responses fall back to the bundled demo guide.
- Aborted requests are cancelled when the user navigates to another destination.

The destination hero displays either `CMS EDITORIAL` or `DEMO EDITORIAL`, so a preview is never presented as CMS-published content when the API is unavailable.

## Editorial governance

The CMS should record an editor, approval state, locale, publication timestamp and last-reviewed timestamp for every guide. Seasonal windows, entry/documentation notes and safety-related reminders must be reviewed before publication and must remain broad orientation only. They are not live weather, immigration, health, safety, transport or availability data.

## Not included in this frontend change

- CMS authoring screens, roles and approval workflows.
- Media upload, object storage, CDN transforms or image rights management.
- Backend persistence, database schema or API deployment.
- Localised guide variants and automatic translation.
- Live weather, visa, safety, transport or booking integrations.
