using Microsoft.EntityFrameworkCore;
namespace HappyHolidaysAsia.Api.Data;
public sealed class HomepageDbContext(DbContextOptions<HomepageDbContext> options) : DbContext(options)
{
    public DbSet<HomepageState> HomepageStates => Set<HomepageState>();
    public DbSet<HomepageRevision> HomepageRevisions => Set<HomepageRevision>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<HomepageState>(e => {
            e.ToTable("homepage_state"); e.HasKey(x => x.Id); e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.DraftJson).HasColumnType("jsonb").IsRequired();
            e.Property(x => x.PublishedJson).HasColumnType("jsonb").IsRequired();
            e.Property(x => x.Version).IsConcurrencyToken(); e.Property(x => x.UpdatedBy).HasMaxLength(200);
        });
        modelBuilder.Entity<HomepageRevision>(e => {
            e.ToTable("homepage_revisions"); e.HasKey(x => x.Id); e.HasIndex(x => x.Version).IsUnique();
            e.Property(x => x.SnapshotJson).HasColumnType("jsonb").IsRequired();
            e.Property(x => x.PublishedBy).HasMaxLength(200);
        });
    }
}
public sealed class HomepageState
{
    public int Id { get; set; } = 1;
    public string DraftJson { get; set; } = "{}";
    public string PublishedJson { get; set; } = "{}";
    public long Version { get; set; }
    public long PublishedVersion { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public string UpdatedBy { get; set; } = "system";
}
public sealed class HomepageRevision
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public long Version { get; set; }
    public string SnapshotJson { get; set; } = "{}";
    public DateTimeOffset PublishedAt { get; set; }
    public string PublishedBy { get; set; } = "system";
}
