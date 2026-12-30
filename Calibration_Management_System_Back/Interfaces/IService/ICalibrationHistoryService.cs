using Calibration_Management_System_Back.Model.DTOs;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface ICalibrationHistoryService
    {
        Task<List<CalibrationHistoryResponseDto>> GetHistoryAsync(string plantCode);

        Task<List<CalibrationHistoryResponseDto>> GetAllHistoryRecordsAsync(
    string plantCode);
    }

}