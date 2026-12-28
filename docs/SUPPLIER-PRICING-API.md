# Supplier pricing admin API and database contract

Operations > Supplier pricing uses the company's authenticated backend API. The frontend never stores supplier rates in localStorage.

## Endpoints
- GET /api/admin/supplier-pricing — list rates.
- POST /api/admin/supplier-pricing — create.
- PUT /api/admin/supplier-pricing/{id} — update.
- DELETE /api/admin/supplier-pricing/{id} — archive (soft delete recommended).

All endpoints require an authenticated admin session, CSRF protection on writes, and server-side supplier-pricing:manage permission. List response: { data: { items: [...] } }. Single response: { data: {...} }. The server generates IDs/timestamps and recalculates selling price; never trust the browser calculation.

## PostgreSQL schema
```sql
create table supplier_price_records (
 id uuid primary key default gen_random_uuid(),
 supplier_id varchar(80) not null,
 supplier_name varchar(180) not null,
 service_type varchar(30) not null,
 service_name varchar(180) not null,
 destination varchar(120) not null,
 country varchar(120) not null,
 rate_unit varchar(80) not null,
 cost_amount numeric(14,2) not null check(cost_amount>0),
 currency char(3) not null,
 markup_percent numeric(7,2) not null default 0 check(markup_percent between 0 and 500),
 selling_amount numeric(14,2) not null check(selling_amount>0),
 valid_from date not null,
 valid_to date not null,
 status varchar(20) not null default 'Draft' check(status in ('Draft','Active','Expired','Archived')),
 inclusions jsonb not null default '[]'::jsonb,
 exclusions jsonb not null default '[]'::jsonb,
 cancellation_terms text not null default '',
 source_reference varchar(180) not null default '',
 notes text not null default '',
 created_by uuid not null,
 updated_by uuid not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 archived_at timestamptz,
 check(valid_to>=valid_from)
);
create index ix_supplier_price_lookup on supplier_price_records(supplier_id,destination,service_type,status,valid_from,valid_to) where archived_at is null;
```

## Server-side requirements
- Calculate selling_amount = round(cost_amount * (1 + markup_percent / 100), 2) on the server.
- Enforce organization/tenant scope and role permission on every request.
- Keep immutable audit records for create, update, activation and archive.
- Prevent silent overwrites with row version or updated timestamp.
- Never expose supplier net costs through public APIs; only expose customer-facing prices.
- Validate rate validity, currency, unit, occupancy, taxes, child rates, seasonal supplements and cancellation rules before returning a final quote. The first screen captures base rate + markup; additional rate components must be modelled before claiming complete package costing.

## Configuration
Set VITE_PUBLIC_API_BASE_URL to the HTTPS API base URL. Never put database credentials or SMTP secrets in frontend environment variables. The demo login is not production authentication.
```
