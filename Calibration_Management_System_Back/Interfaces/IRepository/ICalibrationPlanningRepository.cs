
using Calibration_Management_System_Back.Model.Entities;

namespace Calibration_Management_System_Back.Interface.IRepository
{
    public interface ICalibrationPlanningRepository
    {
        // Get active instruments for selected plant.
        Task<List<Instrument>> GetInstrumentsByPlantAsync(
            string plantCode);

        // Get calibration records for selected plant.
        Task<List<CalibrationPlan>> GetPlansByPlantAsync(
            string plantCode);

        // Get calibration record by its primary key.
        Task<CalibrationPlan?> GetByIdAsync(
            int id);

        // Get active instrument by PlantCode and SrNo.
        // Used when creating a new calibration.
        Task<Instrument?> GetInstrumentBySrNoAsync(
            string plantCode,
            string srNo);

        // Add new calibration record.
        Task AddAsync(
            CalibrationPlan plan);
        Task<InstrumentScrap?> GetScrappedInstrumentByIdCodeAsync(
    string idCode);
        // Save database changes.
        Task SaveChangesAsync();
    }
}
