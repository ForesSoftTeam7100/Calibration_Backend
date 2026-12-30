namespace Calibration_Management_System_Back.Models.DTOs.NewFolder
{
    public class CombinedInstrumentReportDto
    {
        // Instrument Table Fields
        public string SrNo { get; set; } = string.Empty;
        public string PlantCode { get; set; } = string.Empty;
      
        public string IdCode { get; set; } = string.Empty;
        public string? OldIDCode { get; set; }
        public string InstrumentType { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int? Quantity { get; set; }
        public string? Department { get; set; }
        public string? Location { get; set; }
        public string? Make { get; set; }
        public string? ModelNo { get; set; }
        public string? SerialNo { get; set; }
        public string? Range { get; set; }
        public string? LeastCount { get; set; }
        //public string? Unit { get; set; }
      
        public string? ProcessRange { get; set; }
        public string? ProcessTolerance { get; set; }
        public string? AcceptanceCriteria { get; set; }
        public string? CalibrationFrequency { get; set; }
        public string? ReferenceStandard { get; set; }
        public string? Remarks { get; set; }
       
        public DateTime CreatedAt { get; set; }

        // CalibrationPlan Table - Only Unique Fields
        public int? CalibrationPlanId { get; set; }
        public DateTime? CalibrationDate { get; set; }
        public string? CalibrationType { get; set; }
        public string? CalibrationAgency { get; set; }
        public string? CertificateNo { get; set; }
        public string? CalibrationResult { get; set; }
        public decimal? CalibrationCost { get; set; }
        public DateTime? NextDueDate { get; set; }
        public string? CertificatePath { get; set; }
    }
}