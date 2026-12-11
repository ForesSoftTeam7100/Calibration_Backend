using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class RenameModelSerialNo_AddSerialNo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "ModelSerialNo",
                table: "Instruments",
                newName: "ModelNo");

            migrationBuilder.AddColumn<string>(
                name: "SerialNo",
                table: "Instruments",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SerialNo",
                table: "Instruments");

            migrationBuilder.RenameColumn(
                name: "ModelNo",
                table: "Instruments",
                newName: "ModelSerialNo");
        }
    }
}
