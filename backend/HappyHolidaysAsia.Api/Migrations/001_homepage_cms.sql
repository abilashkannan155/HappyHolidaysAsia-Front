CREATE TABLE IF NOT EXISTS homepage_state (
    id integer PRIMARY KEY CHECK (id = 1),
    draft_json jsonb NOT NULL,
    published_json jsonb NOT NULL,
    version bigint NOT NULL DEFAULT 0,
    published_version bigint NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL,
    updated_by varchar(200) NOT NULL
);
CREATE TABLE IF NOT EXISTS homepage_revisions (
    id uuid PRIMARY KEY,
    version bigint NOT NULL UNIQUE,
    snapshot_json jsonb NOT NULL,
    published_at timestamptz NOT NULL,
    published_by varchar(200) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_homepage_revisions_published_at ON homepage_revisions (published_at DESC);
