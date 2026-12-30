
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(
            DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<CalibrationPlan> CalibrationPlans { get; set; }

        public DbSet<Instrument> Instruments { get; set; }

        public DbSet<InstrumentScrap> InstrumentScraps { get; set; }

        public DbSet<Master> Masters { get; set; }

        public DbSet<InstrumentTransfer> InstrumentTransfers { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ==========================================
            // INSTRUMENT CONFIGURATION
            // ==========================================

            modelBuilder.Entity<Instrument>(entity =>
            {
                // Global Primary Key
                entity.HasKey(x => x.IdCode);

                entity.Property(x => x.IdCode)
                    .HasMaxLength(50)
                    .IsRequired();

                // Optional old identification code
                entity.Property(x => x.OldIDCode)
                    .HasMaxLength(50)
                    .IsRequired(false);

                entity.Property(x => x.PlantCode)
                    .HasMaxLength(20)
                    .IsRequired();

                entity.Property(x => x.SrNo)
                    .HasMaxLength(30)
                    .IsRequired();

                entity.Property(x => x.InstrumentType)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.Description)
                    .HasMaxLength(200)
                    .IsRequired();

                // SrNo must be unique within each plant.
                // It must not be reused after scrap.
                entity.HasIndex(x => new
                {
                    x.PlantCode,
                    x.SrNo
                })
                .IsUnique()
                .HasDatabaseName("UX_Instruments_PlantCode_SrNo");

                entity.HasIndex(x => x.OldIDCode)
                    .HasDatabaseName("IX_Instruments_OldIDCode");

                entity.Property(x => x.CreatedAt)
                    .HasDefaultValueSql("CAST(GETDATE() AS date)");
            });

            // ==========================================
            // INSTRUMENT SCRAP CONFIGURATION
            // ==========================================

            modelBuilder.Entity<InstrumentScrap>(entity =>
            {
                // Global IdCode remains the Scrap Primary Key.
                entity.HasKey(x => x.IdCode);

                entity.Property(x => x.IdCode)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.OldIDCode)
                    .HasMaxLength(50)
                    .IsRequired(false);

                entity.Property(x => x.PlantCode)
                    .HasMaxLength(20)
                    .IsRequired();

                entity.Property(x => x.SrNo)
                    .HasMaxLength(30)
                    .IsRequired();

                entity.Property(x => x.InstrumentType)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.Description)
                    .HasMaxLength(200)
                    .IsRequired();

                // Prevent duplicate plant-wise SrNo in Scrap table.
                entity.HasIndex(x => new
                {
                    x.PlantCode,
                    x.SrNo
                })
                .IsUnique()
                .HasDatabaseName("UX_InstrumentScrap_PlantCode_SrNo");

                entity.HasIndex(x => x.OldIDCode)
                    .HasDatabaseName("IX_InstrumentScrap_OldIDCode");
            });

            // ==========================================
            // CALIBRATION PLAN CONFIGURATION
            // ==========================================

            modelBuilder.Entity<CalibrationPlan>(entity =>
            {
                entity.HasKey(x => x.CalibrationPlanId);

                entity.Property(x => x.IdCode)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.PlantCode)
                    .HasMaxLength(20)
                    .IsRequired();

                entity.Property(x => x.SrNo)
                    .HasMaxLength(30)
                    .IsRequired();

                entity.Property(x => x.CalibrationCost)
                    .HasColumnType("decimal(18,2)");

                // Historical IdCode lookup.
                // Intentionally no FK to Instruments.
                entity.HasIndex(x => x.IdCode)
                    .HasDatabaseName("IX_CalibrationPlans_IdCode");
            });

            // ==========================================
            // MASTER CONFIGURATION
            // ==========================================

            modelBuilder.Entity<Master>(entity =>
            {
                entity.HasKey(m => m.Id);

                entity.Property(m => m.Department)
                    .HasMaxLength(150);

                entity.Property(m => m.Sub_Location)
                    .HasMaxLength(150);

                entity.Property(m => m.Location)
                   .HasMaxLength(150);

                entity.Property(m => m.InstrumentType)
                    .HasMaxLength(150);
            });
            modelBuilder.Entity<InstrumentTransfer>(entity =>
            {
                entity.HasKey(x => x.TransferId);

                entity.Property(x => x.IdCode)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.FromPlantCode)
                    .HasMaxLength(20)
                    .IsRequired();

                entity.Property(x => x.ToPlantCode)
                    .HasMaxLength(20)
                    .IsRequired();

                entity.Property(x => x.TransferredBy)
                    .HasMaxLength(50)
                    .IsRequired();

                entity.Property(x => x.Remarks)
                    .HasMaxLength(250);
            });



            

        }


    }
}
