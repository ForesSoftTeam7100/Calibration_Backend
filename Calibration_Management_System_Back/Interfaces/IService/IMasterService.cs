using Calibration_Management_System_Back.Models.DTOs.NewFolder;

namespace Calibration_Management_System_Back.Interfaces.IService
{
    public interface IMasterService
    {
        Task<List<MasterResponseDto>> GetAllAsync();

        Task<MasterResponseDto?> GetByIdAsync(int id);

        Task<MasterResponseDto> AddAsync(MasterRequestDto dto);

        Task<MasterResponseDto?> UpdateAsync(
            int id,
            MasterRequestDto dto);

        Task<bool> DeleteAsync(int id);
    }
}
