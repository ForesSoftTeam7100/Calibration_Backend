
using Calibration_Management_System_Back.Models.DTOs.Instrument;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface IInstrumentService
    {
        // Get all instruments plant-wise
        Task<List<InstrumentResponseDto>> GetAllAsync(string plantCode);

        // Get instrument using PlantCode + SrNo
        Task<InstrumentResponseDto?> GetBySrNoAsync(
            string plantCode,
            string srNo);

        // Get instrument using globally unique IdCode
        Task<InstrumentResponseDto?> GetByIdCodeAsync(
            string idCode);

        // Register instrument with backend-generated IdCode
        Task<InstrumentResponseDto> CreateAsync(
            InstrumentCreateDto dto);

        // Update instrument (IdCode will remain unchanged)
        Task<InstrumentResponseDto?> UpdateAsync(
            string plantCode,
            string srNo,
            InstrumentUpdateDto dto);

        // Move instrument to InstrumentScrap table
        Task<bool> ScrapAsync(
            InstrumentScrapDto dto);

        // Get next plant-wise SrNo
        Task<string> GetNextSrNoAsync(
            string plantCode);

        // Get IdCodes plant-wise
        Task<List<string>> GetIdCodesAsync(
            string plantCode);

        Task<string> GetNextIdCodeAsync(string gaugeType);
    }
}
