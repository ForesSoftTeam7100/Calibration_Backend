using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class AddCalibrationHistory : Migration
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
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    InstrumentId = table.Column<int>(type: "int", nullable: false),
                    PlannedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CalibrationType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CalibrationAgency = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Priority = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    PlanStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false, defaultValue: "Planned"),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CalibrationPlans", x => x.CalibrationPlanId);
                    table.ForeignKey(
                        name: "FK_CalibrationPlans_Instruments_InstrumentId",
                        column: x => x.InstrumentId,
                        principalTable: "Instruments",
                        principalColumn: "InstrumentId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CalibrationHistories",
                columns: table => new
                {
                    CalibrationHistoryId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    InstrumentId = table.Column<int>(type: "int", nullable: false),
                    CalibrationPlanId = table.Column<int>(type: "int", nullable: true),
                    CalibrationDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CalibrationType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CalibrationAgency = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CertificateNo = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    CertificateFilePath = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CalibrationResult = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    NextDueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CalibrationHistories", x => x.CalibrationHistoryId);
                    table.ForeignKey(
                        name: "FK_CalibrationHistories_CalibrationPlans_CalibrationPlanId",
                        column: x => x.CalibrationPlanId,
                        principalTable: "CalibrationPlans",
                        principalColumn: "CalibrationPlanId",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CalibrationHistories_Instruments_InstrumentId",
                        column: x => x.InstrumentId,
                        principalTable: "Instruments",
                        principalColumn: "InstrumentId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationHistories_CalibrationPlanId",
                table: "CalibrationHistories",
                column: "CalibrationPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationHistories_InstrumentId",
                table: "CalibrationHistories",
                column: "InstrumentId");

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationPlans_InstrumentId",
                table: "CalibrationPlans",
                column: "InstrumentId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CalibrationHistories");

            migrationBuilder.DropTable(
                name: "CalibrationPlans");
        }
    }
}
