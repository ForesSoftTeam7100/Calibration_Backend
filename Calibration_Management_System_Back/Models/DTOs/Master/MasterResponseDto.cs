namespace Calibration_Management_System_Back.Models.DTOs.NewFolder
{
    public class MasterResponseDto
    {
        public int Id { get; set; }

        public string? Department { get; set; }

        public string? Location { get; set; }
        public string Sub_Location { get; set; }

        public string? InstrumentType { get; set; }

        public string? Description { get; set; }
        public string? Make { get; set; }
        public bool IsActive { get; set; }

    }
}
