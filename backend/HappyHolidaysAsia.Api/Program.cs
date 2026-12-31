using System.Text;
using HappyHolidaysAsia.Api.Data;
using HappyHolidaysAsia.Api.Endpoints;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("HomepageCms")
    ?? builder.Configuration["HOMEPAGE_CMS_DATABASE_URL"]
    ?? throw new InvalidOperationException("Configure ConnectionStrings:HomepageCms or HOMEPAGE_CMS_DATABASE_URL.");

var issuer = builder.Configuration["AUTH_JWT_ISSUER"] ?? "happy-holidays-asia";
var audience = builder.Configuration["AUTH_JWT_AUDIENCE"] ?? "happy-holidays-asia-admin";
var signingKey = builder.Configuration["AUTH_JWT_SIGNING_KEY"]
    ?? throw new InvalidOperationException("AUTH_JWT_SIGNING_KEY must be configured with a secret of at least 32 characters.");
if (Encoding.UTF8.GetByteCount(signingKey) < 32)
    throw new InvalidOperationException("AUTH_JWT_SIGNING_KEY must contain at least 32 bytes.");

builder.Services.AddDbContext<HomepageDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = issuer,
        ValidateAudience = true, ValidAudience = audience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey)),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromSeconds(30)
    };
});
builder.Services.AddAuthorization(options => options.AddPolicy("HomepageEditor", policy =>
    policy.RequireAuthenticatedUser().RequireRole("Admin", "ContentEditor")));
builder.Services.AddCors(options => options.AddPolicy("Frontend", policy =>
{
    var origins = builder.Configuration.GetSection("CORS_ALLOWED_ORIGINS").Get<string[]>() ?? [];
    if (origins.Length > 0) policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod();
}));

var app = builder.Build();
app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health/ready", async (HomepageDbContext db, CancellationToken ct) =>
{
    await db.Database.CanConnectAsync(ct);
    return Results.Ok(new { status = "ready", service = "homepage-cms" });
});

app.MapHomepageCmsEndpoints();
app.Run();

public partial class Program;
