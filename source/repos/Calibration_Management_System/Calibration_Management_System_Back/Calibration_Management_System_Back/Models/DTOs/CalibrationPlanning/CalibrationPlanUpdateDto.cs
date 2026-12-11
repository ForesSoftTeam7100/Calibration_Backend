
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning
{
    public class CalibrationPlanUpdateDto
    {
        [Required]
        public DateTime CalibrationDate { get; set; }

        [Required]
        [MaxLength(30)]
        public string CalibrationType { get; set; } = "External";

        [Required]
        [MaxLength(200)]
        public string CalibrationAgency { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string CertificateNo { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string CalibrationResult { get; set; } = "OK";

        [Range(0, double.MaxValue)]
        public decimal CalibrationCost { get; set; }

        [Required]
        public DateTime NextDueDate { get; set; }

        [MaxLength(500)]
        public string? Remarks { get; set; }

        // Optional: existing PDF will be retained if no new PDF is uploaded.
        public IFormFile? CertificateFile { get; set; }
    }
}
