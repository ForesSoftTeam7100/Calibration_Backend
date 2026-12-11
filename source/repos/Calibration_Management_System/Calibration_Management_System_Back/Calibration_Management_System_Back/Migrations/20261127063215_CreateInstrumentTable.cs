using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Calibration_Management_System_Back.Migrations
{
    /// <inheritdoc />
    public partial class CreateInstrumentTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Instruments",
                columns: table => new
                {
                    InstrumentId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlantCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    SrNo = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    MakeType = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    ModelSerialNo = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Range = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    LeastCount = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Quantity = table.Column<int>(type: "int", nullable: true),
                    Location = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    SubLocation = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    IdCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Repetition = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ProcessRange = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ProcessTolerance = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    AcceptanceCriteria = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CalibrationFrequency = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    ReferenceStandard = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Remarks = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    CalibrationResult = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    CalibrationAt = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    HistoryCardNo = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    DoneOn = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DueOn = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CalibrationStatus = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    CalDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    StickerPasted = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Instruments", x => x.InstrumentId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_IdCode",
                table: "Instruments",
                columns: new[] { "PlantCode", "IdCode" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Instruments_PlantCode_SrNo",
                table: "Instruments",
                columns: new[] { "PlantCode", "SrNo" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Instruments");
        }
    }
}
