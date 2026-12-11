using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class UpdateInstrumentStructure : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CalibrationPlans_Instruments_PlantCode_SrNo",
                table: "CalibrationPlans");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_Instruments_PlantCode_GaugeType_IdCode",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_CalibrationPlans_PlantCode_SrNo",
                table: "CalibrationPlans");

            migrationBuilder.RenameColumn(
                name: "SubLocation",
                table: "Instruments",
                newName: "Department");

            migrationBuilder.RenameColumn(
                name: "GaugeType",
                table: "Instruments",
                newName: "InstrumentType");

            migrationBuilder.AddColumn<string>(
                name: "OldIDCode",
                table: "Instruments",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdCode",
                table: "CalibrationPlans",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments",
                column: "IdCode");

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
                name: "IX_CalibrationPlans_IdCode",
                table: "CalibrationPlans",
                column: "IdCode");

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
                name: "InstrumentScrap");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_Instruments_OldIDCode",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "UX_Instruments_PlantCode_SrNo",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_CalibrationPlans_IdCode",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "OldIDCode",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "IdCode",
                table: "CalibrationPlans");

            migrationBuilder.RenameColumn(
                name: "InstrumentType",
                table: "Instruments",
                newName: "GaugeType");

            migrationBuilder.RenameColumn(
                name: "Department",
                table: "Instruments",
                newName: "SubLocation");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments",
                columns: new[] { "PlantCode", "SrNo" });

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_GaugeType_IdCode",
                table: "Instruments",
                columns: new[] { "PlantCode", "GaugeType", "IdCode" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationPlans_PlantCode_SrNo",
                table: "CalibrationPlans",
                columns: new[] { "PlantCode", "SrNo" });

            migrationBuilder.AddForeignKey(
                name: "FK_CalibrationPlans_Instruments_PlantCode_SrNo",
                table: "CalibrationPlans",
                columns: new[] { "PlantCode", "SrNo" },
                principalTable: "Instruments",
                principalColumns: new[] { "PlantCode", "SrNo" },
                onDelete: ReferentialAction.Restrict);
        }
    }
}
