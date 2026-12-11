using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Interfaces.IService;
using Calibration_Management_System_Back.Model.Entities;
using Calibration_Management_System_Back.Models.DTOs.NewFolder;

namespace Calibration_Management_System_Back.Services
{
    public class MasterService : IMasterService
    {
        private readonly IMasterRepository _repository;

        public MasterService(IMasterRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<MasterResponseDto>> GetAllAsync()
        {
            var records = await _repository.GetAllAsync();

            return records.Select(MapToResponse).ToList();
        }

        public async Task<MasterResponseDto?> GetByIdAsync(int id)
        {
            var master = await _repository.GetByIdAsync(id);

            return master == null ? null : MapToResponse(master);
        }

        public async Task<MasterResponseDto> AddAsync(MasterRequestDto dto)
        {
            ValidateMaster(dto);

            var master = new Master
            {
                Department = Clean(dto.Department),
                Location = Clean(dto.Location),
                InstrumentType = Clean(dto.InstrumentType),
                Description = Clean(dto.Description)
            };

            var result = await _repository.AddAsync(master);

            return MapToResponse(result);
        }

        public async Task<MasterResponseDto?> UpdateAsync(
            int id,
            MasterRequestDto dto)
        {
            ValidateMaster(dto);

            var master = await _repository.GetByIdAsync(id);

            if (master == null)
                return null;

            master.Department = Clean(dto.Department);
            master.Location = Clean(dto.Location);
            master.InstrumentType = Clean(dto.InstrumentType);
            master.Description = Clean(dto.Description);

            var result = await _repository.UpdateAsync(master);

            return MapToResponse(result);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }

        private static void ValidateMaster(MasterRequestDto dto)
        {
            var hasGaugeType = !string.IsNullOrWhiteSpace(dto.InstrumentType);
            var hasLocation = !string.IsNullOrWhiteSpace(dto.Department);
            var hasSubLocation = !string.IsNullOrWhiteSpace(dto.Location);
            var hasDescription = !string.IsNullOrWhiteSpace(dto.Description);

            if (hasGaugeType && (hasLocation || hasSubLocation))
            {
                throw new ArgumentException(
                    "Gauge Type must be saved separately.");
            }

            if (hasSubLocation && !hasLocation)
            {
                throw new ArgumentException(
                    "Location is required for Sub Location.");
            }

            if (!hasGaugeType && !hasLocation)
            {
                throw new ArgumentException(
                    "Gauge Type or Location is required.");
            }
        }

        private static string? Clean(string? value)
        {
            return string.IsNullOrWhiteSpace(value)
                ? null
                : value.Trim();
        }

        private static MasterResponseDto MapToResponse(Master master)
        {
            return new MasterResponseDto
            {
                Id = master.Id,
                Department = master.Department,
                Location = master.Location,
                InstrumentType = master.InstrumentType,
                Description = master.Description,
                IsActive = master.IsActive
            };
        }
    }
}