
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.DTOs;

namespace Calibration_Management_System_Back.Services
{
    public class CalibrationHistoryService : ICalibrationHistoryService
    {
        private readonly ICalibrationHistoryRepository _repository;

        public CalibrationHistoryService(
            ICalibrationHistoryRepository repository)
        {
            _repository = repository;
        }



        public async Task<List<CalibrationHistoryResponseDto>> GetHistoryAsync(
            string plantCode)
        {
            var instruments =
                await _repository.GetInstrumentsByPlantAsync(plantCode);

            var calibrationPlans =
                await _repository.GetCalibrationPlansByPlantAsync(plantCode);

            var history = new List<CalibrationHistoryResponseDto>();

            // Get only the latest calibration record for each instrument.
            var latestPlans = calibrationPlans
                .GroupBy(x => new
                {
                    x.PlantCode,
                    x.SrNo
                })
                .Select(g => g
                    .OrderByDescending(x => x.CalibrationDate)
                    .ThenByDescending(x => x.CalibrationPlanId)
                    .First())
                .ToList();

            foreach (var plan in latestPlans)
            {
                var instrument = instruments.FirstOrDefault(x =>
                    x.PlantCode == plan.PlantCode &&
                    x.SrNo == plan.SrNo);

                // Skip records if the instrument does not exist.
                if (instrument == null)
                    continue;

                history.Add(new CalibrationHistoryResponseDto
                {
                    InstrumentCode = instrument.IdCode,
                    Description = instrument.Description ?? string.Empty,

                    CalibrationDate = plan.CalibrationDate,
                    NextDueDate = plan.NextDueDate,
                    CalibrationType = plan.CalibrationType,
                    CalibrationAgency = plan.CalibrationAgency,
                    CertificateNo = plan.CertificateNo,
                    CalibrationResult = plan.CalibrationResult,
                    CalibrationCost = plan.CalibrationCost,

                    Source = "Calibration Update",
                    CertificatePath = plan.CertificatePath,
                    Remarks = plan.Remarks
                });
            }

            // Sort by latest calibration date.
            return history
                .OrderByDescending(x => x.CalibrationDate)
                .ToList();
        }

        public async Task<List<CalibrationHistoryResponseDto>> GetAllHistoryRecordsAsync(
            string plantCode)
        {
            var instruments =
                await _repository.GetInstrumentsByPlantAsync(plantCode);

            // Fetch all calibration records for this plant.
            var calibrationPlans =
                await _repository.GetCalibrationPlansByPlantAsync(plantCode);

            var history = new List<CalibrationHistoryResponseDto>();

            foreach (var plan in calibrationPlans)
            {
                var instrument = instruments.FirstOrDefault(x =>
                    x.PlantCode == plan.PlantCode &&
                    x.SrNo == plan.SrNo);

                if (instrument == null)
                    continue;

                history.Add(new CalibrationHistoryResponseDto
                {
                    InstrumentCode = instrument.IdCode,
                    Description = instrument.Description ?? string.Empty,

                    CalibrationDate = plan.CalibrationDate,
                    NextDueDate = plan.NextDueDate,
                    CalibrationType = plan.CalibrationType,
                    CalibrationAgency = plan.CalibrationAgency,
                    CertificateNo = plan.CertificateNo,
                    CalibrationResult = plan.CalibrationResult,
                    CalibrationCost = plan.CalibrationCost,

                    Source = "Calibration Update",
                    CertificatePath = plan.CertificatePath,
                    Remarks = plan.Remarks
                });
            }

            return history
                .OrderByDescending(x => x.CalibrationDate)
                .ToList();
        }



    }
}
