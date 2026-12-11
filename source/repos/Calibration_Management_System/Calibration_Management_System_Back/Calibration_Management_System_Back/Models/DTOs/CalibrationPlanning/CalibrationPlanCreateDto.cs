
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning
{
    public class CalibrationPlanCreateDto
    {
        [Required]
        [MaxLength(30)]
        public string SrNo { get; set; } = string.Empty;

        [Required]
        public DateTime? CalibrationDate { get; set; }

        [Required]
        [MaxLength(30)]
        public string? CalibrationType { get; set; } = "External";

        [Required]
        [MaxLength(200)]
        public string? CalibrationAgency { get; set; }

        [Required]
        [MaxLength(100)]
        public string? CertificateNo { get; set; }

        [Required]
        [MaxLength(20)]
        public string? CalibrationResult { get; set; } = "OK";

        [Range(0, double.MaxValue)]
        public decimal? CalibrationCost { get; set; }

        [Required]
        public DateTime? NextDueDate { get; set; }

        [MaxLength(500)]
        public string? Remarks { get; set; }

        [Required]
        public IFormFile? CertificateFile { get; set; }
    }
}
