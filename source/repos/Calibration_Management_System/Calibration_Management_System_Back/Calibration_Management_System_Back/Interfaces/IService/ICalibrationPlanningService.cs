
using Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface ICalibrationPlanningService
    {
        // Get all active instruments with their latest calibration records.
        Task<List<CalibrationPlanResponseDto>> GetAllAsync(
            string plantCode);

        // Get calibration record by CalibrationPlanId.
        // Works even if the instrument has been scrapped.
        Task<CalibrationPlanResponseDto?> GetByIdAsync(
            int id);

        // Create calibration for an active instrument.
        Task<CalibrationPlanResponseDto> CreateAsync(
            string plantCode,
            CalibrationPlanCreateDto dto);

        // Update existing calibration record.
        // Supports historical records of scrapped instruments.
        Task<CalibrationPlanResponseDto?> UpdateAsync(
            int id,
            string plantCode,
            CalibrationPlanUpdateDto dto);
    }
}
