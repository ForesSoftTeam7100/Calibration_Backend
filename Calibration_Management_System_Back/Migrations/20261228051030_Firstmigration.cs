using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class Firstmigration : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CalibrationPlans",
                columns: table => new
                {
                    CalibrationPlanId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SrNo = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CalibrationDate = table.Column<DateTime>(type: "date", nullable: false),
                    CalibrationType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CalibrationAgency = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    CertificateNo = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CalibrationResult = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CalibrationCost = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NextDueDate = table.Column<DateTime>(type: "date", nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CertificatePath = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CalibrationPlans", x => x.CalibrationPlanId);
                });

            migrationBuilder.CreateTable(
                name: "Instruments",
                columns: table => new
                {
                    IdCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SrNo = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    InstrumentType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Make = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    ModelNo = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    SerialNo = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Range = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    LeastCount = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Unit = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Quantity = table.Column<int>(type: "int", nullable: true),
                    Department = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Location = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Sub_Location = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ProcessRange = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ProcessTolerance = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    AcceptanceCriteria = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CalibrationFrequency = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    ReferenceStandard = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    OldIDCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "date", nullable: false, defaultValueSql: "CAST(GETDATE() AS date)")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Instruments", x => x.IdCode);
                });

            migrationBuilder.CreateTable(
                name: "InstrumentScrap",
                columns: table => new
                {
                    IdCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    OldIDCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SrNo = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    InstrumentType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Make = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    ModelNo = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    SerialNo = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Range = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    LeastCount = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Unit = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Quantity = table.Column<int>(type: "int", nullable: true),
                    Department = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Location = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Sub_Location = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ProcessRange = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ProcessTolerance = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    AcceptanceCriteria = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CalibrationFrequency = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    ReferenceStandard = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "date", nullable: false),
                    ScrappedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ScrappedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    ScrapReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InstrumentScrap", x => x.IdCode);
                });

            migrationBuilder.CreateTable(
                name: "InstrumentTransfers",
                columns: table => new
                {
                    TransferId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    FromPlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    ToPlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    TransferredBy = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    TransferDate = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InstrumentTransfers", x => x.TransferId);
                });

            migrationBuilder.CreateTable(
                name: "Master",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    InstrumentType = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Location = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Department = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Sub_Location = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Description = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Make = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Master", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationPlans_IdCode",
                table: "CalibrationPlans",
                column: "IdCode");

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_OldIDCode",
                table: "Instruments",
                column: "OldIDCode");

            migrationBuilder.CreateIndex(
                name: "UX_Instruments_PlantCode_SrNo",
                table: "Instruments",
                columns: new[] { "PlantCode", "SrNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_InstrumentScrap_OldIDCode",
                table: "InstrumentScrap",
                column: "OldIDCode");

            migrationBuilder.CreateIndex(
                name: "UX_InstrumentScrap_PlantCode_SrNo",
                table: "InstrumentScrap",
                columns: new[] { "PlantCode", "SrNo" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CalibrationPlans");

            migrationBuilder.DropTable(
                name: "Instruments");

            migrationBuilder.DropTable(
                name: "InstrumentScrap");

            migrationBuilder.DropTable(
                name: "InstrumentTransfers");

            migrationBuilder.DropTable(
                name: "Master");
        }
    }
}
