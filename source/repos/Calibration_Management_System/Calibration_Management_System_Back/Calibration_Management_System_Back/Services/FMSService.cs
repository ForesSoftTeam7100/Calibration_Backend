
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Interfaces.IRepository;
using Calibration_Management_System_Back.Models.DTOs;

namespace Calibration_Management_System_Back.Services
{
    public class FMSService : IFMSService
    {
        private readonly IFMSRepository _fmsRepository;
        private readonly ILogger<FMSService> _logger;

        public FMSService(
            IFMSRepository fmsRepository,
            ILogger<FMSService> logger)
        {
            _fmsRepository = fmsRepository;
            _logger = logger;
        }

        public async Task<List<DTOPlant>> GetPlantCodesAsync()
        {
            try
            {
                return await _fmsRepository.GetPlantCodesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error occurred in FMSService while fetching Plant Codes.");

                throw;
            }
        }
    }
}
