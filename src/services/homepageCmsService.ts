export type HomepageLanguage = { code: string; label: string; enabled: boolean };

export type HomepageSection = {
  id: string;
  type: string;
  visible: boolean;
  order: number;
  content: Record<string, unknown>;
  media?: Record<string, string | undefined>;
  layout: Record<string, unknown>;
  style: Record<string, unknown>;
  responsive: Record<string, unknown>;
};

export type HomepageDocument = {
  schemaVersion: 1;
  settings?: {
    localization?: {
      selectorEnabled: boolean;
      defaultLanguage: string;
      languages: HomepageLanguage[];
    };
    [key: string]: unknown;
  };
  sections: HomepageSection[];
  [key: string]: unknown;
};

export type HomepageRevision = {
  id: number;
  version: number;
  publishedAt: string;
  publishedBy: string;
};

export type HomepageDraft = {
  document: HomepageDocument;
  version: number;
  etag: string;
};

export class HomepageCmsError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "HomepageCmsError";
  }
}

const configuredBaseUrl = (import.meta.env.VITE_HOMEPAGE_CMS_API_URL as string | undefined)?.trim();
const baseUrl = configuredBaseUrl?.replace(/\/+$/, "") ?? "";

function endpoint(path: string): string {
  if (!baseUrl) throw new HomepageCmsError("Homepage CMS API URL is not configured.", 0);
  return `${baseUrl}${path}`;
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new HomepageCmsError(detail || `Homepage CMS request failed (${response.status}).`, response.status);
  }
  return response.json() as Promise<T>;
}

function authHeaders(accessToken: string, etag?: string): Record<string, string> {
  if (!accessToken.trim()) throw new HomepageCmsError("A signed-in content editor session is required.", 401);
  return {
    Authorization: `Bearer ${accessToken}`,
    ...(etag ? { "If-Match": etag } : {}),
  };
}

async function readVersionedDocument(response: Response): Promise<HomepageDraft> {
  if (!response.ok) return readResponse<never>(response);
  const etag = response.headers.get("ETag");
  if (!etag) throw new HomepageCmsError("CMS response is missing its version ETag.", 502);
  const document = await response.json() as HomepageDocument;
  return { document, version: Number(etag.replaceAll('"', "")), etag };
}

/** Reads only the last published homepage. Drafts are never exposed publicly. */
export async function getPublishedHomepage(signal?: AbortSignal): Promise<HomepageDocument | null> {
  const response = await fetch(endpoint("/api/public/content/home"), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (response.status === 404) return null;
  return readResponse<HomepageDocument>(response);
}

export async function getHomepageDraft(accessToken: string, signal?: AbortSignal): Promise<HomepageDraft> {
  const response = await fetch(endpoint("/api/admin/homepage/draft"), {
    method: "GET",
    headers: { ...authHeaders(accessToken), Accept: "application/json" },
    signal,
  });
  return readVersionedDocument(response);
}

export async function saveHomepageDraft(
  accessToken: string,
  draft: HomepageDraft,
  document: HomepageDocument,
  signal?: AbortSignal,
): Promise<HomepageDraft> {
  const response = await fetch(endpoint("/api/admin/homepage/draft"), {
    method: "PUT",
    headers: {
      ...authHeaders(accessToken, draft.etag),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(document),
    signal,
  });
  return readVersionedDocument(response);
}

export async function getHomepagePreview(accessToken: string, signal?: AbortSignal): Promise<HomepageDraft> {
  const response = await fetch(endpoint("/api/admin/homepage/preview"), {
    method: "GET",
    headers: { ...authHeaders(accessToken), Accept: "application/json" },
    signal,
  });
  return readVersionedDocument(response);
}

export async function publishHomepage(accessToken: string, draft: HomepageDraft): Promise<{ version: number; publishedAt: string }> {
  const response = await fetch(endpoint("/api/admin/homepage/publish"), {
    method: "POST",
    headers: authHeaders(accessToken, draft.etag),
  });
  return readResponse<{ version: number; publishedAt: string }>(response);
}

export async function getHomepageRevisions(accessToken: string, signal?: AbortSignal): Promise<HomepageRevision[]> {
  const response = await fetch(endpoint("/api/admin/homepage/revisions"), {
    method: "GET",
    headers: { ...authHeaders(accessToken), Accept: "application/json" },
    signal,
  });
  const result = await readResponse<{ items: HomepageRevision[] }>(response);
  return result.items;
}

export async function restoreHomepageRevision(
  accessToken: string,
  draft: HomepageDraft,
  version: number,
): Promise<{ version: number; restoredFrom: number; publishedAt: string }> {
  const response = await fetch(endpoint(`/api/admin/homepage/revisions/${version}/restore`), {
    method: "POST",
    headers: authHeaders(accessToken, draft.etag),
  });
  return readResponse<{ version: number; restoredFrom: number; publishedAt: string }>(response);
}
