using Calibration_Management_System_Back.Model.Entities;

namespace Calibration_Management_System_Back.Interface.IRepository
{
    public interface ICalibrationHistoryRepository
    {
        Task<List<Instrument>> GetInstrumentsByPlantAsync(string plantCode);

        Task<List<CalibrationPlan>> GetCalibrationPlansByPlantAsync(string plantCode);
    }
}