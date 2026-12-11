
using System.ComponentModel.DataAnnotations;

namespace Calibration_Management_System_Back.Models.DTOs.Instrument
{
    public class InstrumentScrapDto
    {
        [Required]
        public string PlantCode { get; set; } = string.Empty;

        [Required]
        public string SrNo { get; set; } = string.Empty;

        [Required]
        [MaxLength(150)]
        public string ScrappedBy { get; set; } = string.Empty;

        [Required]
        [MaxLength(500)]
        public string ScrapReason { get; set; } = string.Empty;
    }
}
