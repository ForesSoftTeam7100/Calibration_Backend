using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.DTOs.Reports;
using Calibration_Management_System_Back.Models.DTOs;
using Calibration_Management_System_Back.Models.DTOs.NewFolder;

namespace Calibration_Management_System_Back.Services
{
    public class ReportsService : IReportsService
    {
        private readonly IReportsRepository _repository;

        public ReportsService(IReportsRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<CalibrationReportDto>> GetCalibrationReportsAsync(
            string? plantCode,
            string? result,
            DateTime? fromDate,
            DateTime? toDate,
            string? search)
        {
            return await _repository.GetCalibrationReportsAsync(
                plantCode,
                result,
                fromDate,
                toDate,
                search);
        }
        public async Task<List<InstrumentCalibrationRegisterDto>>
        GetInstrumentCalibrationRegisterAsync(
            string? plantCode,
            string? result,
            DateTime? fromDate,
            DateTime? toDate,
            string? search)
        {
            return await _repository.GetInstrumentCalibrationRegisterAsync(
                plantCode,
                result,
                fromDate,
                toDate,
                search);
        }
        public async Task<List<CombinedInstrumentReportDto>> GetCombinedInstrumentReportAsync(
    string? plantCode,
    string? result,
    DateTime? fromDate,
    DateTime? toDate,
    string? search)
        {
            return await _repository.GetCombinedInstrumentReportAsync(
                plantCode,
                result,
                fromDate,
                toDate,
                search
            );
        }

        public async Task<List<ScrapReportDto>> GetScrapReportAsync(
    string? plantCode,
    DateTime? fromDate,
    DateTime? toDate,
    string? search)
        {
            return await _repository.GetScrapReportAsync(
                plantCode,
                fromDate,
                toDate,
                search
            );
        }
    }
}