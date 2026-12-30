
using System.ComponentModel.DataAnnotations;

namespace Calibration_Management_System_Back.Model.Entities
{
    public class InstrumentTransfer
    {
        [Key]
        public int TransferId { get; set; }

        [Required, MaxLength(50)]
        public string IdCode { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string FromPlantCode { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string ToPlantCode { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string TransferredBy { get; set; } = string.Empty;

        [MaxLength(250)]
        public string? Remarks { get; set; }

        public DateTime TransferDate { get; set; } = DateTime.UtcNow;
    }
}
