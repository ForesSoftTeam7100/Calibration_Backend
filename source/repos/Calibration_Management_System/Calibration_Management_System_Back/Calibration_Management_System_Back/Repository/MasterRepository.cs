using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Repository
{
    public class MasterRepository : IMasterRepository
    {
        private readonly AppDbContext _context;

        public MasterRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Master>> GetAllAsync()
        {
            return await _context.Masters
                .AsNoTracking()
                .OrderBy(x => x.Id)
                .ToListAsync();
        }

        public async Task<Master?> GetByIdAsync(int id)
        {
            return await _context.Masters
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<Master> AddAsync(Master master)
        {
            await _context.Masters.AddAsync(master);
            await _context.SaveChangesAsync();

            return master;
        }

        public async Task<Master> UpdateAsync(Master master)
        {
            _context.Masters.Update(master);
            await _context.SaveChangesAsync();

            return master;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var master = await GetByIdAsync(id);

            if (master == null)
                return false;

            _context.Masters.Remove(master);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}