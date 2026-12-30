namespace Calibration_Management_System_Back.Model.DTOs.Reports
{
    public class ScrapReportDto
    {
        public string IdCode { get; set; } = string.Empty;
        public string? OldIDCode { get; set; }

        public string PlantCode { get; set; } = string.Empty;
        public string SrNo { get; set; } = string.Empty;

        public string InstrumentType { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? Department { get; set; }
        public string? Location { get; set; }
        public string? Sub_Location { get; set; }

        public string? Make { get; set; }
        public string? ModelNo { get; set; }
        public string? SerialNo { get; set; }

        public string? Range { get; set; }
        public string? LeastCount { get; set; }
      
        public int? Quantity { get; set; }

      
        public string? ProcessRange { get; set; }
        public string? ProcessTolerance { get; set; }
        public string? AcceptanceCriteria { get; set; }
        public string? CalibrationFrequency { get; set; }

        public string? ReferenceStandard { get; set; }
        public string? Remarks { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime ScrappedAt { get; set; }

        public string? ScrappedBy { get; set; }
        public string? ScrapReason { get; set; }
    }
}