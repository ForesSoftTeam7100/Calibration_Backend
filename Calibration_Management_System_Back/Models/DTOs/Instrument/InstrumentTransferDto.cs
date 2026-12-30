using System.ComponentModel.DataAnnotations;

namespace Calibration_Management_System_Back.Models.DTOs.Instrument
{
    public class InstrumentTransferDto
    {

        [Required]
        public List<string> IdCodes { get; set; } = new();

        [Required]
        public string ToPlantCode { get; set; } = string.Empty;

        [MaxLength(250)]
        public string? Remarks { get; set; }
        public string FromPlantCode { get; set; } = string.Empty;
    }
}
