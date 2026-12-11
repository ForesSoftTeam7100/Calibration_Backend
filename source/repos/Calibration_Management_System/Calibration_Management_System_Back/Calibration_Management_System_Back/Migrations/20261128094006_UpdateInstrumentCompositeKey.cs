using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class UpdateInstrumentCompositeKey : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CalibrationPlans_Instruments_InstrumentId",
                table: "CalibrationPlans");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_Instruments_PlantCode_SrNo",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_CalibrationPlans_InstrumentId",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "InstrumentId",
                table: "Instruments");

            migrationBuilder.DropColumn(
                name: "InstrumentId",
                table: "CalibrationPlans");

            migrationBuilder.AddColumn<string>(
                name: "SrNo",
                table: "CalibrationPlans",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments",
                columns: new[] { "PlantCode", "SrNo" });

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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CalibrationPlans_Instruments_PlantCode_SrNo",
                table: "CalibrationPlans");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments");

            migrationBuilder.DropIndex(
                name: "IX_CalibrationPlans_PlantCode_SrNo",
                table: "CalibrationPlans");

            migrationBuilder.DropColumn(
                name: "SrNo",
                table: "CalibrationPlans");

            migrationBuilder.AddColumn<int>(
                name: "InstrumentId",
                table: "Instruments",
                type: "int",
                nullable: false,
                defaultValue: 0)
                .Annotation("SqlServer:Identity", "1, 1");

            migrationBuilder.AddColumn<int>(
                name: "InstrumentId",
                table: "CalibrationPlans",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddPrimaryKey(
                name: "PK_Instruments",
                table: "Instruments",
                column: "InstrumentId");

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_SrNo",
                table: "Instruments",
                columns: new[] { "PlantCode", "SrNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_CalibrationPlans_InstrumentId",
                table: "CalibrationPlans",
                column: "InstrumentId");

            migrationBuilder.AddForeignKey(
                name: "FK_CalibrationPlans_Instruments_InstrumentId",
                table: "CalibrationPlans",
                column: "InstrumentId",
                principalTable: "Instruments",
                principalColumn: "InstrumentId",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
