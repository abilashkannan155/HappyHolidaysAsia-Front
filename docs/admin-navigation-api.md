# Admin navigation API contract

The frontend requests the admin sidebar from:

`GET {VITE_PUBLIC_API_BASE_URL}/api/admin/navigation`

The request includes browser credentials (`credentials: include`) so a production API can use its secure, HttpOnly session cookie. The endpoint must authenticate the caller and return only the navigation sections permitted by the caller's server-side role and permissions. Hiding a menu item is not an authorization boundary; every admin API and write operation must enforce permissions independently.

## Response

```json
{
  "data": {
    "groups": [
      {
        "id": "workspace",
        "label": "WORKSPACE",
        "sortOrder": 1,
        "items": [
          {
            "id": "overview",
            "label": "Overview",
            "enabled": true,
            "sortOrder": 1
          }
        ]
      },
      {
        "id": "content",
        "label": "CONTENT",
        "sortOrder": 2,
        "items": [
          {
            "id": "packages",
            "label": "Packages & itineraries",
            "enabled": true,
            "sortOrder": 1
          }
        ]
      }
    ]
  }
}
```

## Frontend rules

- The client accepts only known admin section IDs; API-provided labels and ordering are dynamic.
- Disabled items and empty groups are omitted.
- API failures, unauthorized responses, invalid payloads or unavailable backend use the bundled demo navigation and mark the workspace as Demo mode.
- The API response must be scoped to the authenticated user's role. Do not trust a role or permission list supplied by the browser.

## Suggested persistence model

- `admin_navigation_groups`: `id`, `label`, `sort_order`, `is_active`.
- `admin_navigation_items`: `id`, `group_id`, `section_key`, `label`, `sort_order`, `is_active`.
- `role_navigation_permissions`: `role_id`, `section_key`, `can_view`.

Seed `section_key` with the supported frontend IDs. The API joins active groups/items with the authenticated user's role permissions and returns the response above.

## Demo sign-in boundary

The demo account is a frontend-only preview gate stored in sessionStorage. It is intentionally not a real identity provider, does not issue a signed token, and must never be used to protect production data. Before production, replace it with server-side authentication, secure session cookies, CSRF protection, server-enforced authorization, rate limiting and audit logging.
