
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Calibration_Management_System_Back.Model.Entities
{
    public class Instrument
    {
        // Global Primary Key
        [Key]
        [Required, MaxLength(50)]
        public string IdCode { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string PlantCode { get; set; } = string.Empty;

        // Plant-wise serial number
        [Required, MaxLength(30)]
        public string SrNo { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string InstrumentType { get; set; } = string.Empty;

        [Required, MaxLength(200)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? Make { get; set; }

        [MaxLength(150)]
        public string? ModelNo { get; set; }

        public string? SerialNo { get; set; }

        [MaxLength(100)]
        public string? Range { get; set; }

        [MaxLength(100)]
        public string? LeastCount { get; set; }

        [MaxLength(50)]
        public string? Unit { get; set; }

        public int? Quantity { get; set; }

        [MaxLength(150)]
        public string? Department { get; set; }

        [MaxLength(150)]
        public string? Location { get; set; }
        public string? Sub_Location { get; set; }

        [MaxLength(100)]
        public string? ProcessRange { get; set; }

        [MaxLength(100)]
        public string? ProcessTolerance { get; set; }

        [MaxLength(200)]
        public string? AcceptanceCriteria { get; set; }

        [MaxLength(50)]
        public string? CalibrationFrequency { get; set; }

        [MaxLength(150)]
        public string? ReferenceStandard { get; set; }

        [MaxLength(250)]
        public string? Remarks { get; set; }

        // Optional old instrument identification code
        [MaxLength(50)]
        public string? OldIDCode { get; set; }

        [Column(TypeName = "date")]
        public DateTime CreatedAt { get; set; } = DateTime.Today;
    }
}
