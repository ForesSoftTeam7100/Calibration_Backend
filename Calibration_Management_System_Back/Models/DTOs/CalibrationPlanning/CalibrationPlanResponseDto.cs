
namespace Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning
{
    public class CalibrationPlanResponseDto
    {
        public string SrNo { get; set; } = string.Empty;
        public int CalibrationPlanId { get; set; }

        public string PlantCode { get; set; } = string.Empty;
        public int InstrumentId { get; set; }

       

        // Global generated IdCode.
        public string InstrumentCode { get; set; } = string.Empty;

       

        public string Description { get; set; } = string.Empty;

        public string MakeType { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public DateTime? LastCalibration { get; set; }

        public DateTime? DueDate { get; set; }

        public string? Frequency { get; set; }

        public string Status { get; set; } = "Due";

        public DateTime? CalibrationDate { get; set; }

        public string? CalibrationType { get; set; }

        public string? CalibrationAgency { get; set; }

        public string? CertificateNo { get; set; }

        public string? CalibrationResult { get; set; }

        public decimal? CalibrationCost { get; set; }

        public DateTime? NextDueDate { get; set; }

        public string? Remarks { get; set; }

        public string? CertificatePath { get; set; }
    }
}
