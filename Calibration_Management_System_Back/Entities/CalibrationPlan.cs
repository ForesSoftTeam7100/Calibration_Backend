
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Calibration_Management_System_Back.Model.Entities
{
    public class CalibrationPlan
    {
        [Key]
        public int CalibrationPlanId { get; set; }

        [Required, MaxLength(50)]
        public string IdCode { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string PlantCode { get; set; } = string.Empty;

        [Required, MaxLength(30)]
        public string SrNo { get; set; } = string.Empty;

        [Required]
        [Column(TypeName = "date")]
        public DateTime CalibrationDate { get; set; }

        
        [Required, MaxLength(200)]
        public string CalibrationAgency { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string CertificateNo { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string CalibrationResult { get; set; } = "OK";

        [Column(TypeName = "decimal(18,2)")]
        public decimal CalibrationCost { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateTime NextDueDate { get; set; }

        [MaxLength(500)]
        public string? Remarks { get; set; }

        [Required, MaxLength(500)]
        public string CertificatePath { get; set; } = string.Empty;

        [Column(TypeName = "date")]
        public DateTime CreatedAt { get; set; } = DateTime.Today;
        [Required]
        [MaxLength(30)]
        public string? CalibrationType { get; set; } = "External";

    }
}
