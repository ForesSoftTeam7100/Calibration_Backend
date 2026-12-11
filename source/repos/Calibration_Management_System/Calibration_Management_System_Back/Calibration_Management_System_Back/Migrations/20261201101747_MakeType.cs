using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class MakeType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CalDate",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "DueDate",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "InitialCalDate",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "InitialDueDate",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "Repetition",
                table: "Instruments");

            migrationBuilder.RenameColumn(
                name: "MakeType",
                table: "Instruments",
                newName: "Make");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Make",
                table: "Instruments",
                newName: "MakeType");

            migrationBuilder.AddColumn<DateTime>(
                name: "CalDate",
                table: "Instruments",
                type: "date",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "DueDate",
                table: "Instruments",
                type: "date",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "InitialCalDate",
                table: "Instruments",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "InitialDueDate",
                table: "Instruments",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Repetition",
                table: "Instruments",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);
        }
    }
}
