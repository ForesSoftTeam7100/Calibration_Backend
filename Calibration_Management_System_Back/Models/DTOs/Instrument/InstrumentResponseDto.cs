namespace Calibration_Management_System_Back.Models.DTOs.Instrument
{
    public class InstrumentResponseDto
    {
        

        public string SrNo { get; set; } = string.Empty;
        public string PlantCode { get; set; } = string.Empty;
        public string IdCode { get; set; } = string.Empty;

        public string InstrumentType { get; set; } = string.Empty;

       
        public string Description { get; set; } = string.Empty;

        public string? MakeType { get; set; }

        public string? ModelNo { get; set; }
        public string? SerialNo { get; set; }

        public string? Range { get; set; }

        public string? LeastCount { get; set; }

        //public string? Unit { get; set; }

        public int? Quantity { get; set; }

        public string? Department { get; set; }

        public string? Location { get; set; }

        public string? Sub_Location { get; set; }

        public string? ProcessRange { get; set; }

        public string? ProcessTolerance { get; set; }

        public string? AcceptanceCriteria { get; set; }

        public string? CalibrationFrequency { get; set; }

        public string? ReferenceStandard { get; set; }

        public string? Remarks { get; set; }
        public string? OldIDCode { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}