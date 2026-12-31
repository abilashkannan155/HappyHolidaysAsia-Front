using System.Text.Json;
using System.Text.Json.Nodes;

namespace HappyHolidaysAsia.Api.Endpoints;

public static class HomepageDocumentValidator
{
    public static string? Validate(string json)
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
}
