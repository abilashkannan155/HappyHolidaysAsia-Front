using HappyHolidaysAsia.Api.Endpoints;
using Xunit;

namespace HappyHolidaysAsia.Api.Tests;

public sealed class HomepageDocumentValidatorTests
{
    private const string ValidDocument = """
    {
      "schemaVersion": 1,
      "settings": { "localization": {
        "selectorEnabled": false,
        "defaultLanguage": "en",
        "languages": [
          { "code": "en", "label": "English", "enabled": true },
          { "code": "ar", "label": "Arabic", "enabled": false }
        ]
      }},
      "sections": [
        { "id": "hero", "type": "hero", "visible": true, "order": 10, "content": {}, "layout": {}, "style": {}, "responsive": {} },
        { "id": "ticker", "type": "destinationTicker", "visible": true, "order": 20, "content": {}, "layout": {}, "style": {}, "responsive": {} }
      ]
    }
    """;

    [Fact]
    public void Accepts_valid_homepage_document() =>
        Assert.Null(HomepageDocumentValidator.Validate(ValidDocument));

    [Fact]
    public void Rejects_document_without_hero()
    {
        var invalid = ValidDocument.Replace("\"type\": \"hero\",", "\"type\": \"richContent\",");
        Assert.Equal("Homepage document must contain exactly one hero section.", HomepageDocumentValidator.Validate(invalid));
    }

    [Fact]
    public void Rejects_duplicate_section_ids()
    {
        var invalid = ValidDocument.Replace("\"id\": \"ticker\"", "\"id\": \"hero\"");
        Assert.Equal("Every section needs a unique id.", HomepageDocumentValidator.Validate(invalid));
    }

    [Fact]
    public void Rejects_document_without_destination_ticker()
    {
        var invalid = ValidDocument.Replace("\"type\": \"destinationTicker\"", "\"type\": \"richContent\"");
        Assert.Equal("Homepage document must contain exactly one destination ticker section.", HomepageDocumentValidator.Validate(invalid));
    }

    [Fact]
    public void Rejects_disabled_default_language()
    {
        var invalid = ValidDocument.Replace("\"code\": \"en\", \"label\": \"English\", \"enabled\": true", "\"code\": \"en\", \"label\": \"English\", \"enabled\": false");
        Assert.Equal("The default language must be enabled.", HomepageDocumentValidator.Validate(invalid));
    }

    [Fact]
    public void Rejects_invalid_json() =>
        Assert.Equal("Homepage document must be valid JSON.", HomepageDocumentValidator.Validate("{"));
}
