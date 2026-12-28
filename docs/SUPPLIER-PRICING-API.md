# Supplier pricing — frontend demo boundary

The current admin supplier-pricing screen is a frontend-only demonstration. Records are saved in the current browser's localStorage under `happy-holidays-asia:supplier-pricing-demo:v1`. They are not shared between devices or admin users and are not supplier-confirmed quotes.

The current demo supports supplier identity, service type, destination, currency, net cost, markup, calculated selling-price preview, validity dates, inclusions/exclusions, cancellation terms, source reference, notes, search, status filtering, editing and archiving.

No network request, backend, database or supplier integration is made by this feature. The selling-price calculation is an indicative UI preview only. Before production use, replace the local adapter with an authenticated server API, enforce authorization and tenant scope on the server, validate all monetary values server-side, and record audit events. Do not expose supplier contract prices to public clients.
