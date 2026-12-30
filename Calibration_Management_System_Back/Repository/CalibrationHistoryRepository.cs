
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Repository
{
    public class CalibrationHistoryRepository : ICalibrationHistoryRepository
    {
        private readonly AppDbContext _context;

        public CalibrationHistoryRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Instrument>> GetInstrumentsByPlantAsync(
            string plantCode)
        {
            return await _context.Instruments
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .ToListAsync();
        }

        public async Task<List<CalibrationPlan>> GetCalibrationPlansByPlantAsync(
            string plantCode)
        {
            return await _context.CalibrationPlans
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .OrderByDescending(x => x.CalibrationDate)
                .ThenByDescending(x => x.CalibrationPlanId)
                .ToListAsync();
        }
       
    }
}
