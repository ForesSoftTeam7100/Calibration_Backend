namespace CalibrationReminderScheduler.Models
{
    public class CalibrationReminderDto
    {
        public int CalibrationPlanId { get; set; }

        public string IdCode { get; set; } = string.Empty;

        public string PlantCode { get; set; } = string.Empty;

        public string SrNo { get; set; } = string.Empty;

        public DateTime CalibrationDate { get; set; }

        public DateTime NextDueDate { get; set; }

        public string CalibrationAgency { get; set; } = string.Empty;

        public string ReminderType { get; set; } = string.Empty;

        public int DaysRemaining { get; set; }

        public List<string> RecipientEmails { get; set; } = new();
    }
}