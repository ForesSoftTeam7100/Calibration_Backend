namespace Calibration_Management_System_Back.Model.DTOs
{
    public class CalibrationHistoryResponseDto
    {
        public int InstrumentId { get; set; }

        public string InstrumentCode { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public DateTime CalibrationDate { get; set; }

        public DateTime? NextDueDate { get; set; }

        public string CalibrationType { get; set; } = string.Empty;

        public string CalibrationAgency { get; set; } = string.Empty;

        public string CertificateNo { get; set; } = string.Empty;

        public string CalibrationResult { get; set; } = string.Empty;

        public decimal? CalibrationCost { get; set; }

        public string Source { get; set; } = string.Empty;

        public string? CertificatePath { get; set; }

        public string? Remarks { get; set; }
    }
}