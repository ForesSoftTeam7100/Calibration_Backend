using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class RemoveCalibrationHistory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CalibrationHistories");

            migrationBuilder.DropColumn(
                name: "CalibrationAt",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "CalibrationResult",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "CalibrationStatus",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "DoneOn",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "DueOn",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "HistoryCardNo",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "StickerPasted",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "PlanStatus",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "CalibrationPlans");

            migrationBuilder.RenameColumn(
                name: "Priority",
                table: "CalibrationPlans",
                newName: "CalibrationResult");

            migrationBuilder.RenameColumn(
                name: "PlannedDate",
                table: "CalibrationPlans",
                newName: "NextDueDate");

            migrationBuilder.AlterColumn<DateTime>(
                name: "DueDate",
                table: "Instruments",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified),
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: true);

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Instruments",
                type: "datetime2",
                nullable: false,
                defaultValueSql: "GETDATE()",
                oldClrType: typeof(DateTime),
                oldType: "datetime2");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CalDate",
                table: "Instruments",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified),
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CalibrationAgency",
                table: "CalibrationPlans",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200,
                oldNullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "CalibrationCost",
                table: "CalibrationPlans",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<DateTime>(
                name: "CalibrationDate",
                table: "CalibrationPlans",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "CertificateNo",
                table: "CalibrationPlans",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CertificatePath",
                table: "CalibrationPlans",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CalibrationCost",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "CalibrationDate",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "CertificateNo",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "CertificatePath",
                table: "CalibrationPlans");

            migrationBuilder.RenameColumn(
                name: "NextDueDate",
                table: "CalibrationPlans",
                newName: "PlannedDate");

            migrationBuilder.RenameColumn(
                name: "CalibrationResult",
                table: "CalibrationPlans",
                newName: "Priority");

            migrationBuilder.AlterColumn<DateTime>(
                name: "DueDate",
                table: "Instruments",
                type: "datetime2",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "datetime2");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Instruments",
                type: "datetime2",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldDefaultValueSql: "GETDATE()");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CalDate",
                table: "Instruments",
                type: "datetime2",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "datetime2");

            migrationBuilder.AddColumn<string>(
                name: "CalibrationAt",
                table: "Instruments",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CalibrationResult",
                table: "Instruments",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CalibrationStatus",
                table: "Instruments",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DoneOn",
                table: "Instruments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DueOn",
                table: "Instruments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HistoryCardNo",
                table: "Instruments",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "StickerPasted",
                table: "Instruments",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "Instruments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CalibrationAgency",
                table: "CalibrationPlans",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AddColumn<string>(
                name: "PlanStatus",
                table: "CalibrationPlans",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "Planned");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "CalibrationPlans",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CalibrationHistories",
                columns: table => new
                {
                    CalibrationHistoryId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CalibrationPlanId = table.Column<int>(type: "int", nullable: true),
                    InstrumentId = table.Column<int>(type: "int", nullable: false),
                    CalibrationAgency = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CalibrationCost = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    CalibrationDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CalibrationResult = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CalibrationType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    CertificateFilePath = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CertificateNo = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    NextDueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Remarks = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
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
        }
    }
}
