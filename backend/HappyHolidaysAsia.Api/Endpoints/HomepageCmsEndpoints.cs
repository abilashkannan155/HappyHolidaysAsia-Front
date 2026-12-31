using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Nodes;
using HappyHolidaysAsia.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace HappyHolidaysAsia.Api.Endpoints;

public static class HomepageCmsEndpoints
{
    // A usable first draft prevents a first-time publish from replacing the homepage
    // with an empty document. The editor can expand this seed with the remaining sections.
    private const string EmptyDocument = """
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
          "content": {
            "title": "See the world,",
            "accent": "one story at a time.",
            "kicker": "CURATED JOURNEYS WORLDWIDE",
            "season": "FEATURED JOURNEY · 2027",
            "description": "Expertly crafted holidays across the world, with every detail thoughtfully taken care of.",
            "cta": "See the journey",
            "stampTop": "THE WORLD IS YOURS",
            "stampNumber": "1758",
            "stampBottom": "TRAVEL · DISCOVER · CONNECT",
            "imageUrl": ""
          },
          "layout": { "width": "full", "alignment": "left" },
          "style": {
            "overlayColor": "#142f4d",
            "accentColor": "#a9d5fb",
            "buttonColor": "#245f98"
          },
          "responsive": {}
        },
        {
          "id": "destination-ticker",
          "type": "destinationTicker",
          "visible": true,
          "order": 20,
          "content": {
            "title": "THE WORLD, IN MOTION",
            "subtitle": "Explore packages across countries",
            "speed": 90
          },
          "layout": { "width": "full" },
          "style": {},
          "responsive": {}
        }
      ]
    }
    """;

    public static IEndpointRouteBuilder MapHomepageCmsEndpoints(this IEndpointRouteBuilder app)
    {
        var admin = app.MapGroup("/api/admin/homepage").RequireAuthorization("HomepageEditor");
        app.MapGet("/api/public/content/home", GetPublished);
        admin.MapGet("/draft", GetDraft);
        admin.MapPut("/draft", SaveDraft);
        admin.MapGet("/preview", GetPreview);
        admin.MapPost("/publish", Publish);
        admin.MapGet("/revisions", GetRevisions);
        admin.MapPost("/revisions/{version:long}/restore", RestoreRevision);
        return app;
    }

    private static async Task<IResult> GetPublished(HttpRequest request, HomepageDbContext db, CancellationToken ct)
    {
        var state = await db.HomepageStates.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1, ct);
        return state is null || state.PublishedVersion == 0
            ? Results.NotFound()
            : Json(request.HttpContext.Response, state.PublishedJson, state.PublishedVersion);
    }

    private static async Task<IResult> GetDraft(HttpRequest request, HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var state = await GetOrCreate(db, user, ct);
        return Json(request.HttpContext.Response, state.DraftJson, state.Version);
    }

    private static async Task<IResult> SaveDraft(HttpRequest request, HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var body = await ReadBody(request, ct);
        if (body.Error is not null) return Results.BadRequest(new { error = body.Error });
        var error = ValidateDocument(body.Json!);
        if (error is not null) return Results.ValidationProblem(new Dictionary<string, string[]> { ["document"] = [error] });
        var state = await GetOrCreate(db, user, ct);
        var expected = ReadExpectedVersion(request);
        if (expected is null) return Results.BadRequest(new { error = "If-Match with the current version is required." });
        if (expected != state.Version) return Results.Conflict(new { error = "Draft changed. Reload before saving.", currentVersion = state.Version });
        state.DraftJson = body.Json!;
        state.Version++;
        state.UpdatedAt = DateTimeOffset.UtcNow;
        state.UpdatedBy = Actor(user);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Results.Conflict(new { error = "Draft changed in another session. Reload before saving." }); }
        return Json(request.HttpContext.Response, state.DraftJson, state.Version);
    }

    private static async Task<IResult> GetPreview(HttpRequest request, HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var state = await GetOrCreate(db, user, ct);
        return Json(request.HttpContext.Response, state.DraftJson, state.Version);
    }

    private static async Task<IResult> Publish(HttpRequest request, HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var state = await GetOrCreate(db, user, ct);
        var expected = ReadExpectedVersion(request);
        if (expected is null) return Results.BadRequest(new { error = "If-Match with the current version is required." });
        if (expected != state.Version) return Results.Conflict(new { error = "Draft changed. Reload before publishing.", currentVersion = state.Version });
        var error = ValidateDocument(state.DraftJson);
        if (error is not null) return Results.ValidationProblem(new Dictionary<string, string[]> { ["document"] = [error] });

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        state.PublishedJson = state.DraftJson;
        state.Version++;
        state.PublishedVersion = state.Version;
        state.UpdatedAt = DateTimeOffset.UtcNow;
        state.UpdatedBy = Actor(user);
        db.HomepageRevisions.Add(new HomepageRevision { Version = state.PublishedVersion, SnapshotJson = state.PublishedJson, PublishedAt = state.UpdatedAt, PublishedBy = state.UpdatedBy });
        try { await db.SaveChangesAsync(ct); await tx.CommitAsync(ct); }
        catch (DbUpdateConcurrencyException) { await tx.RollbackAsync(ct); return Results.Conflict(new { error = "Homepage changed during publish. Reload and retry." }); }
        return Results.Ok(new { version = state.PublishedVersion, publishedAt = state.UpdatedAt });
    }

    private static async Task<IResult> GetRevisions(HomepageDbContext db, CancellationToken ct)
    {
        var items = await db.HomepageRevisions.AsNoTracking().OrderByDescending(x => x.Version).Take(50)
            .Select(x => new { x.Id, x.Version, x.PublishedAt, x.PublishedBy }).ToListAsync(ct);
        return Results.Ok(new { items });
    }

    private static async Task<IResult> RestoreRevision(long version, HttpRequest request, HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var state = await GetOrCreate(db, user, ct);
        var expected = ReadExpectedVersion(request);
        if (expected is null) return Results.BadRequest(new { error = "If-Match with the current version is required." });
        if (expected != state.Version) return Results.Conflict(new { error = "Draft changed. Reload before restoring.", currentVersion = state.Version });
        var revision = await db.HomepageRevisions.AsNoTracking().SingleOrDefaultAsync(x => x.Version == version, ct);
        if (revision is null) return Results.NotFound();
        var error = ValidateDocument(revision.SnapshotJson);
        if (error is not null) return Results.Problem("The selected revision is invalid.");

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        state.DraftJson = revision.SnapshotJson;
        state.PublishedJson = revision.SnapshotJson;
        state.Version++;
        state.PublishedVersion = state.Version;
        state.UpdatedAt = DateTimeOffset.UtcNow;
        state.UpdatedBy = Actor(user);
        db.HomepageRevisions.Add(new HomepageRevision { Version = state.PublishedVersion, SnapshotJson = state.PublishedJson, PublishedAt = state.UpdatedAt, PublishedBy = state.UpdatedBy });
        try { await db.SaveChangesAsync(ct); await tx.CommitAsync(ct); }
        catch (DbUpdateConcurrencyException) { await tx.RollbackAsync(ct); return Results.Conflict(new { error = "Homepage changed during restore. Reload and retry." }); }
        return Results.Ok(new { version = state.PublishedVersion, restoredFrom = version, publishedAt = state.UpdatedAt });
    }

    private static async Task<HomepageState> GetOrCreate(HomepageDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var state = await db.HomepageStates.SingleOrDefaultAsync(x => x.Id == 1, ct);
        if (state is not null) return state;
        state = new HomepageState { DraftJson = EmptyDocument, PublishedJson = EmptyDocument, UpdatedAt = DateTimeOffset.UtcNow, UpdatedBy = Actor(user) };
        db.HomepageStates.Add(state);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException) { db.Entry(state).State = EntityState.Detached; return await db.HomepageStates.SingleAsync(x => x.Id == 1, ct); }
        return state;
    }

    private static async Task<(string? Json, string? Error)> ReadBody(HttpRequest request, CancellationToken ct)
    {
        using var reader = new StreamReader(request.Body);
        var json = await reader.ReadToEndAsync(ct);
        if (string.IsNullOrWhiteSpace(json)) return (null, "Homepage document is required.");
        if (json.Length > 2_000_000) return (null, "Homepage document exceeds the 2 MB limit.");
        try { using var parsed = JsonDocument.Parse(json); return (json, null); }
        catch (JsonException) { return (null, "Homepage document must be valid JSON."); }
    }

    private static string? ValidateDocument(string json)
    {
        try
        {
            var root = JsonNode.Parse(json) as JsonObject;
            if (root is null) return "Document must be a JSON object.";
            if ((int?)root["schemaVersion"] != 1) return "schemaVersion must be 1.";
            if (root["sections"] is not JsonArray sections) return "sections must be an array.";
            var ids = new HashSet<string>(StringComparer.Ordinal);
            var sectionTypes = new List<string>();
            foreach (var section in sections)
            {
                if (section is not JsonObject item) return "Every section must be an object.";
                var id = (string?)item["id"];
                if (string.IsNullOrWhiteSpace(id) || !ids.Add(id)) return "Every section needs a unique id.";
                var type = (string?)item["type"];
                if (string.IsNullOrWhiteSpace(type)) return $"Section '{id}' requires a type.";
                sectionTypes.Add(type);
                if (item["visible"] is not JsonValue visible || !visible.TryGetValue<bool>(out _)) return $"Section '{id}' requires a boolean visible.";
                if (item["order"] is not JsonValue order || !order.TryGetValue<int>(out _)) return $"Section '{id}' requires an integer order.";
                foreach (var field in new[] { "content", "layout", "style", "responsive" })
                    if (item[field] is not JsonObject) return $"Section '{id}' requires an object '{field}'.";
            }
            if (sectionTypes.Count(type => string.Equals(type, "hero", StringComparison.OrdinalIgnoreCase)) != 1)
                return "Homepage document must contain exactly one hero section.";
            if (sectionTypes.Count(type => string.Equals(type, "destinationTicker", StringComparison.OrdinalIgnoreCase)) != 1)
                return "Homepage document must contain exactly one destination ticker section.";
            var localization = root["settings"]?["localization"] as JsonObject;
            if (localization is not null)
            {
                if (localization["selectorEnabled"] is not JsonValue enabled || !enabled.TryGetValue<bool>(out _)) return "selectorEnabled must be a boolean.";
                if (localization["languages"] is not JsonArray languages || languages.Count == 0) return "At least one language is required.";
                var defaultLanguage = (string?)localization["defaultLanguage"];
                if (string.IsNullOrWhiteSpace(defaultLanguage) || !languages.Any(x => (string?)x?["code"] == defaultLanguage && (bool?)x?["enabled"] == true))
                    return "The default language must be enabled.";
                var codes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (var language in languages)
                {
                    var code = (string?)language?["code"];
                    if (string.IsNullOrWhiteSpace(code) || !codes.Add(code) || language?["label"] is null || language?["enabled"] is null)
                        return "Languages need unique codes, labels and enabled flags.";
                }
            }
            return null;
        }
        catch (JsonException) { return "Homepage document must be valid JSON."; }
    }

    private static long? ReadExpectedVersion(HttpRequest request)
    {
        var value = request.Headers.IfMatch.ToString().Trim().Trim('"');
        return long.TryParse(value, out var version) ? version : null;
    }
    private static string Actor(ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.Identity?.Name ?? "unknown";
    private static IResult Json(HttpResponse response, string json, long version)
    {
        response.Headers.ETag = "\"" + version + "\"";
        response.Headers.CacheControl = "no-store";
        return Results.Content(json, "application/json");
    }
}
