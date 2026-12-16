namespace Calibration_Management_System_Back.Models.DTOs.NewFolder
{
    public class CalibrationReportDto
    {
        public int CalibrationPlanId { get; set; }
        public string SrNo { get; set; } = string.Empty;
        public string PlantCode { get; set; } = string.Empty;

        public string IdCode { get; set; } = string.Empty;
        public DateTime CalibrationDate { get; set; }

        public string CalibrationType { get; set; } = string.Empty;

        public string CalibrationAgency { get; set; } = string.Empty;

        public string CertificateNo { get; set; } = string.Empty;

        public string CalibrationResult { get; set; } = string.Empty;

        public decimal CalibrationCost { get; set; }

        public DateTime NextDueDate { get; set; }
        public string? Remarks { get; set; }

        public string CertificatePath { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
