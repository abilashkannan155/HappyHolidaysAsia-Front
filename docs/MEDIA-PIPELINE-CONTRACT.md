# Media upload and publishing contract

This contract defines the backend work required to turn the Admin Media Library's local previews into durable CMS assets. The current frontend media workspace validates and previews files in the browser only. It does not claim that files have been uploaded or published.

## Storage boundary

- Store image/video binaries in private object storage; serve approved public derivatives through a CDN.
- Store media metadata, object keys, rendition URLs, ownership and publication state in PostgreSQL.
- Never store binary video/image payloads in PostgreSQL.
- Keep original uploads private. Public pages receive only approved derivative URLs.
- Require authenticated admin authorization and a media-management permission on every endpoint.

## Upload handshake

### 1. Request an upload

`POST /api/admin/media/upload-sessions`

Request:

```json
{
  "fileName": "alpine-valley.mp4",
  "contentType": "video/mp4",
  "sizeBytes": 4823441,
  "kind": "video"
}
```

Response:

```json
{
  "data": {
    "uploadId": "upl_opaque_id",
    "uploadUrl": "https://storage-provider.example/signed-upload",
    "method": "PUT",
    "requiredHeaders": { "Content-Type": "video/mp4" },
    "expiresAt": "2027-01-01T12:00:00Z"
  }
}
```

The server must validate file extension against MIME type, permitted MIME types, size limits, user quota and upload rate limits before issuing a short-lived signed URL. The upload URL must be scoped to one generated object key and one operation.

### 2. Upload bytes

The browser sends the file directly to the returned storage URL using the returned method and required headers. Do not proxy large media files through the application API.

### 3. Finalize and process

`POST /api/admin/media/upload-sessions/{uploadId}/complete`

Request:

```json
{
  "altText": "A mountain train travelling through an alpine valley",
  "role": "hero"
}
```

Response:

```json
{
  "data": {
    "id": "media_opaque_id",
    "status": "Processing"
  }
}
```

The backend verifies that the object exists, matches the expected size and type, scans it, and queues media processing. Reject incomplete, expired or mismatched sessions. Use idempotency for completion requests.

## Processing requirements

Images:
- Strip unsafe metadata where appropriate and generate AVIF/WebP responsive derivatives.
- Generate a poster/thumbnail and preserve an approved original privately.
- Record width, height, byte size, dominant dimensions and generated renditions.

Videos:
- Accept MP4/H.264 and WebM only initially; reject unsupported codecs and malformed containers.
- Enforce a recommended maximum duration of 12 seconds for autoplay destination loops (longer editorial video should use a separate playback workflow).
- Generate a muted web-optimized MP4 rendition, optional WebM rendition, and AVIF/WebP poster.
- Record duration, dimensions, codec, byte size and processing status.
- Never autoplay with audio.

## Media metadata

`PATCH /api/admin/media/{mediaId}`

Fields: `altText`, `role`, `caption`, `credit`, `rightsReference`, `focalPoint`, `status`.

Supported roles: `hero`, `category`, `destination`, `tour`.

Statuses: `Processing`, `Ready`, `Draft`, `Published`, `Rejected`, `Archived`.

Publishing requires non-empty alt text, documented usage rights/provenance, successful scanning and completed derivatives. A video record must include an image poster URL.

## Public delivery

The homepage public content endpoint may return media records with:
- `id`
- `url` (required poster/image fallback)
- `posterUrl` (optional optimized poster)
- `videoUrl` (optional muted video rendition)
- `altText`
- `role`

Only `Published` and `Ready` assets may be returned publicly. Do not expose upload URLs, object keys, private originals or administrative metadata.

## Security, cost and operations

- Authenticate admin API calls; enforce role-based permissions server-side.
- Use short-lived signed URLs; never expose storage credentials in the browser.
- Validate actual file signatures, not just client MIME headers.
- Malware-scan uploads and isolate untrusted originals.
- Set per-file and per-user quotas, request throttling and storage lifecycle policies.
- Use CDN cache-control and immutable versioned derivative URLs.
- Monitor storage, transcoding and CDN egress costs; alert on unusual growth.
- Support deletion/retention workflows and audit every upload, publish, replace and delete action.

## Current frontend boundary

The Admin Media Library currently supports local image/video preview, basic size/type checks, alt-text editing and content-role selection. Its data is held in browser memory and object URLs. Permanent upload, processing, persistence and publication require the backend endpoints above and are not yet live.
