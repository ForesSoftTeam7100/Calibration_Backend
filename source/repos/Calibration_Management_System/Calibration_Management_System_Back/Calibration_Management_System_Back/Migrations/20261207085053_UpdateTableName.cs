using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTableName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "Master");

            migrationBuilder.RenameColumn(
                name: "SubLocation",
                table: "Master",
                newName: "InstrumentType");

            migrationBuilder.RenameColumn(
                name: "GaugeType",
                table: "Master",
                newName: "Department");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "InstrumentType",
                table: "Master",
                newName: "SubLocation");

            migrationBuilder.RenameColumn(
                name: "Department",
                table: "Master",
                newName: "GaugeType");

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "Master",
                type: "bit",
                nullable: false,
                defaultValue: true);
        }
    }
}
