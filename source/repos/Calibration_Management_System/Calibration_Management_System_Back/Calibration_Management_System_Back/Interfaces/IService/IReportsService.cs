using Calibration_Management_System_Back.Model.DTOs.Reports;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface IReportsService
    {
        Task<List<CalibrationReportDto>> GetCalibrationReportsAsync(
            string? plantCode,
            string? result,
            DateTime? fromDate,
            DateTime? toDate,
            string? search);
        Task<List<InstrumentCalibrationRegisterDto>>
    GetInstrumentCalibrationRegisterAsync(
        string? plantCode,
        string? result,
        DateTime? fromDate,
        DateTime? toDate,
        string? search);

        Task<List<CombinedInstrumentReportDto>> GetCombinedInstrumentReportAsync(
    string? plantCode,
    string? result,
    DateTime? fromDate,
    DateTime? toDate,
    string? search
);
    }

}