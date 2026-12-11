using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class AddCalibrationCostToCalibrationHistory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "CalibrationCost",
                table: "CalibrationHistories",
                type: "decimal(18,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CalibrationCost",
                table: "CalibrationHistories");
        }
    }
}
