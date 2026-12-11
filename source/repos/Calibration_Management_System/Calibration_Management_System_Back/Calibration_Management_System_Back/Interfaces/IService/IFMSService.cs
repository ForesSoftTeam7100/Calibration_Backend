using Calibration_Management_System_Back.Models.DTOs;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface IFMSService
    {
        Task<List<DTOPlant>> GetPlantCodesAsync();
    }
}