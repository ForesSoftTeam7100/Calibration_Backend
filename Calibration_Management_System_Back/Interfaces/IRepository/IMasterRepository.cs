using Calibration_Management_System_Back.Model.Entities;

namespace Calibration_Management_System_Back.Interface.IRepository
{
    public interface IMasterRepository
    {
        Task<List<Master>> GetAllAsync();

        Task<Master?> GetByIdAsync(int id);

        Task<Master> AddAsync(Master master);

        Task<Master> UpdateAsync(Master master);

        Task<bool> DeleteAsync(int id);
    }
}