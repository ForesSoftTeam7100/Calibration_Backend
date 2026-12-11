
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Repository
{
    public class CalibrationPlanningRepository : ICalibrationPlanningRepository
    {
        private readonly AppDbContext _context;

        public CalibrationPlanningRepository(AppDbContext context)
        {
            _context = context;
        }

        // Get active instruments for selected plant.
        public async Task<List<Instrument>> GetInstrumentsByPlantAsync(
            string plantCode)
        {
            return await _context.Instruments
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .OrderBy(x => x.SrNo)
                .ToListAsync();
        }

        // Get all calibration records for selected plant.
        public async Task<List<CalibrationPlan>> GetPlansByPlantAsync(
            string plantCode)
        {
            return await _context.CalibrationPlans
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .OrderByDescending(x => x.CalibrationDate)
                .ThenByDescending(x => x.CalibrationPlanId)
                .ToListAsync();
        }

        // Get calibration record by primary key.
        // Tracking is required because UpdateAsync modifies this entity.
        public async Task<CalibrationPlan?> GetByIdAsync(int id)
        {
            return await _context.CalibrationPlans
                .FirstOrDefaultAsync(x =>
                    x.CalibrationPlanId == id);
        }

        // Get only active instrument.
        // Used when creating a new calibration.
        public async Task<Instrument?> GetInstrumentBySrNoAsync(
            string plantCode,
            string srNo)
        {
            return await _context.Instruments
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.PlantCode == plantCode &&
                    x.SrNo == srNo);
        }

        // Get scrapped instrument using its permanent IdCode.
        // Used to display historical instrument details.
        public async Task<InstrumentScrap?> GetScrappedInstrumentByIdCodeAsync(
            string idCode)
        {
            return await _context.InstrumentScraps
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.IdCode == idCode);
        }

        // Add a new calibration record.
        public async Task AddAsync(CalibrationPlan plan)
        {
            await _context.CalibrationPlans.AddAsync(plan);
        }

        // Save database changes.
        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
