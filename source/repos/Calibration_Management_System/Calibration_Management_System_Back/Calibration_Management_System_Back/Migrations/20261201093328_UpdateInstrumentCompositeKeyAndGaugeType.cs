using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class UpdateInstrumentCompositeKeyAndGaugeType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Instruments_PlantCode_IdCode",
                table: "Instruments");

            migrationBuilder.RenameColumn(
                name: "OriginalDueDate",
                table: "Instruments",
                newName: "InitialDueDate");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Instruments",
                type: "date",
                nullable: false,
                defaultValueSql: "CAST(GETDATE() AS date)",
                oldClrType: typeof(DateTime),
                oldType: "date",
                oldDefaultValueSql: "GETDATE()");

            migrationBuilder.AddColumn<string>(
                name: "GaugeType",
                table: "Instruments",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Unit",
                table: "Instruments",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_GaugeType_IdCode",
                table: "Instruments",
                columns: new[] { "PlantCode", "GaugeType", "IdCode" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Instruments_PlantCode_GaugeType_IdCode",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "GaugeType",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "Unit",
                table: "Instruments");

            migrationBuilder.RenameColumn(
                name: "InitialDueDate",
                table: "Instruments",
                newName: "OriginalDueDate");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedAt",
                table: "Instruments",
                type: "date",
                nullable: false,
                defaultValueSql: "GETDATE()",
                oldClrType: typeof(DateTime),
                oldType: "date",
                oldDefaultValueSql: "CAST(GETDATE() AS date)");

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_IdCode",
                table: "Instruments",
                columns: new[] { "PlantCode", "IdCode" },
                unique: true);
        }
    }
}
