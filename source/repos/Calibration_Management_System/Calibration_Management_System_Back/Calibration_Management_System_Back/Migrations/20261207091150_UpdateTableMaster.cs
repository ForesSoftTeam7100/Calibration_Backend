using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTableMaster : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "Master",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Description",
                table: "Master");
        }
    }
}
