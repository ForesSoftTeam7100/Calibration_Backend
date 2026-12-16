using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Models.DTOs;

namespace Calibration_Management_System_Back.Interfaces.IRepository
{
    public interface IFMSRepository
    {
        Task<List<DTOPlant>> GetPlantCodesAsync();
    }
}