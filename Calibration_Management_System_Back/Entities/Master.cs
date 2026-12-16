
using Microsoft.Identity.Client;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Calibration_Management_System_Back.Model.Entities
{
    [Table("Master")]
    public class Master
    {
        [Key]
        public int Id { get; set; }

        [MaxLength(150)]
        public string? InstrumentType { get; set; }

        [MaxLength(150)]
        public string? Location { get; set; }

        [MaxLength(150)]
        public string? Department { get; set; }
        [MaxLength(100)]

        public string? Sub_Location { get; set; }
        [MaxLength(100)]

        public string? Description { get; set; }
        [MaxLength(100)]
        public string? Make { get; set; }
       

        public bool IsActive { get; set; } = true;
    }
}
