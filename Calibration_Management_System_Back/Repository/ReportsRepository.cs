
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.DTOs.Reports;
using Calibration_Management_System_Back.Models.DTOs;
using Calibration_Management_System_Back.Models.DTOs.NewFolder;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Repository
{
    public class ReportsRepository : IReportsRepository
    {
        private readonly AppDbContext _context;

        public ReportsRepository(AppDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // CALIBRATION REPORT
        // Source: CalibrationPlan + Instrument
        // ==========================================

        public async Task<List<CalibrationReportDto>> GetCalibrationReportsAsync(
            string? plantCode,
            string? result,
            DateTime? fromDate,
            DateTime? toDate,
            string? search)
        {
            var query =
                from instrument in _context.Instruments.AsNoTracking()
                join plan in _context.CalibrationPlans.AsNoTracking()
                    on new
                    {
                        instrument.PlantCode,
                        instrument.SrNo
                    }
                    equals new
                    {
                        plan.PlantCode,
                        plan.SrNo
                    }
                select new
                {
                    Instrument = instrument,
                    Plan = plan
                };

            // Plant Filter
            if (!string.IsNullOrWhiteSpace(plantCode) &&
                plantCode != "All")
            {
                query = query.Where(x =>
                    x.Plan.PlantCode == plantCode);
            }

            // Calibration Result Filter
            if (!string.IsNullOrWhiteSpace(result) &&
                result != "All")
            {
                query = query.Where(x =>
                    x.Plan.CalibrationResult == result);
            }

            // From Date Filter
            if (fromDate.HasValue)
            {
                var startDate = fromDate.Value.Date;

                query = query.Where(x =>
                    x.Plan.CalibrationDate >= startDate);
            }

            // To Date Filter
            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(x =>
                    x.Plan.CalibrationDate < endDate);
            }

            // Search Filter
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.Instrument.IdCode.Contains(search) ||
                    x.Instrument.SrNo.Contains(search) ||
                    x.Instrument.Description.Contains(search) ||
                    (x.Instrument.Make ?? "").Contains(search) ||
                    (x.Instrument.ModelNo ?? "").Contains(search) ||
                    (x.Instrument.SerialNo ?? "").Contains(search) ||
                    x.Plan.CertificateNo.Contains(search) ||
                    x.Plan.CalibrationAgency.Contains(search));
            }

            return await query
                .OrderByDescending(x => x.Plan.CalibrationDate)
                .ThenByDescending(x => x.Plan.CalibrationPlanId)
                .Select(x => new CalibrationReportDto
                {
                    CalibrationPlanId = x.Plan.CalibrationPlanId,
                    IdCode = x.Plan.IdCode,
                    PlantCode = x.Plan.PlantCode,
                    SrNo = x.Plan.SrNo,

                    CalibrationDate = x.Plan.CalibrationDate,
                    CalibrationType = x.Plan.CalibrationType,
                    CalibrationAgency = x.Plan.CalibrationAgency,
                    CertificateNo = x.Plan.CertificateNo,
                    CalibrationResult = x.Plan.CalibrationResult,
                    CalibrationCost = x.Plan.CalibrationCost,
                    NextDueDate = x.Plan.NextDueDate,
                    Remarks = x.Plan.Remarks,
                    CertificatePath = x.Plan.CertificatePath,
                    CreatedAt = x.Plan.CreatedAt
                })
                .ToListAsync();
        }


        // ==========================================
        // INSTRUMENT CALIBRATION REGISTER
        // Source: Instrument
        // Filters use latest CalibrationPlan
        // ==========================================

        public async Task<List<InstrumentCalibrationRegisterDto>>
            GetInstrumentCalibrationRegisterAsync(
                string? plantCode,
                string? result,
                DateTime? fromDate,
                DateTime? toDate,
                string? search)
        {
            var query = _context.Instruments
                .AsNoTracking()
                .Select(instrument => new
                {
                    Instrument = instrument,

                    LatestPlan = _context.CalibrationPlans
                        .AsNoTracking()
                        .Where(plan =>
                            plan.PlantCode == instrument.PlantCode &&
                            plan.SrNo == instrument.SrNo)
                        .OrderByDescending(plan => plan.CalibrationDate)
                        .ThenByDescending(plan => plan.CalibrationPlanId)
                        .FirstOrDefault()
                });

            // Plant Filter
            if (!string.IsNullOrWhiteSpace(plantCode) &&
                plantCode != "All")
            {
                query = query.Where(x =>
                    x.Instrument.PlantCode == plantCode);
            }

            // Result Filter
            if (!string.IsNullOrWhiteSpace(result) &&
                result != "All")
            {
                query = query.Where(x =>
                    x.LatestPlan != null &&
                    x.LatestPlan.CalibrationResult == result);
            }

            // From Date Filter
            if (fromDate.HasValue)
            {
                var startDate = fromDate.Value.Date;

                query = query.Where(x =>
                    x.LatestPlan != null &&
                    x.LatestPlan.CalibrationDate >= startDate);
            }

            // To Date Filter
            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(x =>
                    x.LatestPlan != null &&
                    x.LatestPlan.CalibrationDate < endDate);
            }

            // Search Filter
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.Instrument.PlantCode.Contains(search) ||
                    x.Instrument.SrNo.Contains(search) ||
                    x.Instrument.IdCode.Contains(search) ||
                    x.Instrument.Description.Contains(search) ||
                    (x.Instrument.Make ?? "").Contains(search) ||
                    (x.Instrument.ModelNo ?? "").Contains(search) ||
                    (x.Instrument.SerialNo ?? "").Contains(search) ||
                    (x.Instrument.Department ?? "").Contains(search) ||
                    (x.Instrument.Location ?? "").Contains(search));
            }

            return await query
                .OrderBy(x => x.Instrument.PlantCode)
                .ThenBy(x => x.Instrument.SrNo)
                .Select(x => new InstrumentCalibrationRegisterDto
                {
                    // Instrument Table Fields

                    IdCode = x.Instrument.IdCode,
                    PlantCode = x.Instrument.PlantCode,
                    SrNo = x.Instrument.SrNo,
                    InstrumentType = x.Instrument.InstrumentType,
                    Description = x.Instrument.Description,

                    Make = x.Instrument.Make,
                    ModelNo = x.Instrument.ModelNo,
                    SerialNo = x.Instrument.SerialNo,
                    Range = x.Instrument.Range,
                    LeastCount = x.Instrument.LeastCount,
                    //Unit = x.Instrument.Unit,
                    Quantity = x.Instrument.Quantity,

                    Department = x.Instrument.Department,
                    Location = x.Instrument.Location,

                    ProcessRange = x.Instrument.ProcessRange,
                    ProcessTolerance = x.Instrument.ProcessTolerance,
                    AcceptanceCriteria = x.Instrument.AcceptanceCriteria,
                    CalibrationFrequency = x.Instrument.CalibrationFrequency,

                    ReferenceStandard = x.Instrument.ReferenceStandard,
                    Remarks = x.Instrument.Remarks,
                    OldIDCode = x.Instrument.OldIDCode,

                    CreatedAt = x.Instrument.CreatedAt
                })
                .ToListAsync();
        }


        // ==========================================
        // COMBINED INSTRUMENT REPORT
        // Source: Instrument + CalibrationPlan
        // ==========================================


        public async Task<List<CombinedInstrumentReportDto>> GetCombinedInstrumentReportAsync(
            string? plantCode,
            string? result,
            DateTime? fromDate,
            DateTime? toDate,
            string? search)
        {
            // Get each instrument with only its latest calibration plan
            var query =
                from instrument in _context.Instruments

                let latestPlan = _context.CalibrationPlans
                    .Where(plan =>
                        plan.PlantCode == instrument.PlantCode &&
                        plan.SrNo == instrument.SrNo
                    )
                    .OrderByDescending(plan => plan.CalibrationDate)
                    .ThenByDescending(plan => plan.CalibrationPlanId)
                    .FirstOrDefault()

                select new
                {
                    Instrument = instrument,
                    Plan = latestPlan
                };

            // Plant filter
            if (!string.IsNullOrWhiteSpace(plantCode))
            {
                query = query.Where(x =>
                    x.Instrument.PlantCode == plantCode
                );
            }

            // Calibration result filter
            if (!string.IsNullOrWhiteSpace(result))
            {
                query = query.Where(x =>
                    x.Plan != null &&
                    x.Plan.CalibrationResult == result
                );
            }

            // From date filter
            if (fromDate.HasValue)
            {
                query = query.Where(x =>
                    x.Plan != null &&
                    x.Plan.CalibrationDate >= fromDate.Value
                );
            }

            // To date filter
            if (toDate.HasValue)
            {
                query = query.Where(x =>
                    x.Plan != null &&
                    x.Plan.CalibrationDate <= toDate.Value
                );
            }

            // Search filter
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.Instrument.IdCode.Contains(search) ||
                    x.Instrument.PlantCode.Contains(search) ||
                    x.Instrument.SrNo.Contains(search) ||
                    x.Instrument.Description.Contains(search) ||
                    x.Instrument.InstrumentType.Contains(search) ||
                    (x.Plan != null &&
                        (
                            x.Plan.CalibrationAgency.Contains(search) ||
                            x.Plan.CertificateNo.Contains(search)
                        ))
                );
            }

            // Map to Combined DTO
            var data = await query
                .OrderBy(x => x.Instrument.PlantCode)
                .ThenBy(x => x.Instrument.SrNo)
                .Select(x => new CombinedInstrumentReportDto
                {
                    // Instrument fields
                    IdCode = x.Instrument.IdCode,
                    PlantCode = x.Instrument.PlantCode,
                    SrNo = x.Instrument.SrNo,
                    InstrumentType = x.Instrument.InstrumentType,
                    Description = x.Instrument.Description,
                    Make = x.Instrument.Make,
                    ModelNo = x.Instrument.ModelNo,
                    SerialNo = x.Instrument.SerialNo,
                    Range = x.Instrument.Range,
                    LeastCount = x.Instrument.LeastCount,
                    //Unit = x.Instrument.Unit,
                    Quantity = x.Instrument.Quantity,
                    Department = x.Instrument.Department,
                    Location = x.Instrument.Location,
                    ProcessRange = x.Instrument.ProcessRange,
                    ProcessTolerance = x.Instrument.ProcessTolerance,
                    AcceptanceCriteria = x.Instrument.AcceptanceCriteria,
                    CalibrationFrequency = x.Instrument.CalibrationFrequency,
                    ReferenceStandard = x.Instrument.ReferenceStandard,
                    Remarks = x.Instrument.Remarks,
                    OldIDCode = x.Instrument.OldIDCode,
                    CreatedAt = x.Instrument.CreatedAt,

                    // Latest Calibration Plan fields
                    CalibrationPlanId = x.Plan != null
                        ? x.Plan.CalibrationPlanId
                        : null,

                    CalibrationDate = x.Plan != null
                        ? x.Plan.CalibrationDate
                        : null,

                    CalibrationType = x.Plan != null
                        ? x.Plan.CalibrationType
                        : null,

                    CalibrationAgency = x.Plan != null
                        ? x.Plan.CalibrationAgency
                        : null,

                    CertificateNo = x.Plan != null
                        ? x.Plan.CertificateNo
                        : null,

                    CalibrationResult = x.Plan != null
                        ? x.Plan.CalibrationResult
                        : null,

                    CalibrationCost = x.Plan != null
                        ? x.Plan.CalibrationCost
                        : null,

                    NextDueDate = x.Plan != null
                        ? x.Plan.NextDueDate
                        : null,

                    CertificatePath = x.Plan != null
                        ? x.Plan.CertificatePath
                        : null
                })
                .ToListAsync();

            return data;
        }
        
        public async Task<List<ScrapReportDto>> GetScrapReportAsync(
            string? plantCode,
            DateTime? fromDate,
            DateTime? toDate,
            string? search)
        {
            var query = _context.InstrumentScraps
                .AsNoTracking()
                .AsQueryable();

            // Plant Filter
            if (!string.IsNullOrWhiteSpace(plantCode) &&
                plantCode != "All")
            {
                query = query.Where(x =>
                    x.PlantCode == plantCode);
            }

            // Scrap From Date Filter
            if (fromDate.HasValue)
            {
                var startDate = fromDate.Value.Date;

                query = query.Where(x =>
                    x.ScrappedAt >= startDate);
            }

            // Scrap To Date Filter
            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);

                query = query.Where(x =>
                    x.ScrappedAt < endDate);
            }

            // Search Filter
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.IdCode.Contains(search) ||
                    (x.OldIDCode ?? "").Contains(search) ||
                    x.PlantCode.Contains(search) ||
                    x.SrNo.Contains(search) ||
                    x.InstrumentType.Contains(search) ||
                    x.Description.Contains(search) ||
                    (x.Make ?? "").Contains(search) ||
                    (x.ModelNo ?? "").Contains(search) ||
                    (x.SerialNo ?? "").Contains(search) ||
                    (x.Department ?? "").Contains(search) ||
                    (x.Location ?? "").Contains(search) ||
                    (x.Sub_Location ?? "").Contains(search) ||
                    (x.ScrappedBy ?? "").Contains(search) ||
                    (x.ScrapReason ?? "").Contains(search)
                );
            }

            return await query
                .OrderByDescending(x => x.ScrappedAt)
                .Select(x => new ScrapReportDto
                {
                    IdCode = x.IdCode,
                    OldIDCode = x.OldIDCode,

                    PlantCode = x.PlantCode,
                    SrNo = x.SrNo,

                    InstrumentType = x.InstrumentType,
                    Description = x.Description,

                    Make = x.Make,
                    ModelNo = x.ModelNo,
                    SerialNo = x.SerialNo,

                    Range = x.Range,
                    LeastCount = x.LeastCount,
                   
                    Quantity = x.Quantity,

                    Department = x.Department,
                    Location = x.Location,
                    Sub_Location = x.Sub_Location,

                    ProcessRange = x.ProcessRange,
                    ProcessTolerance = x.ProcessTolerance,
                    AcceptanceCriteria = x.AcceptanceCriteria,
                    CalibrationFrequency = x.CalibrationFrequency,

                    ReferenceStandard = x.ReferenceStandard,
                    Remarks = x.Remarks,

                    CreatedAt = x.CreatedAt,
                    ScrappedAt = x.ScrappedAt,

                    ScrappedBy = x.ScrappedBy,
                    ScrapReason = x.ScrapReason
                })
                .ToListAsync();
        }
    }
}
