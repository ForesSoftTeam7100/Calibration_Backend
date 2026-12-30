using Calibration_Management_System_Back.Model.Entities;
using Calibration_Management_System_Back.Models.DTOs.Instrument;

namespace Calibration_Management_System_Back.Interface.IServices
{
    public interface IInstrumentTransferService
    {
        Task<List<Instrument>> GetTransferableInstrumentsAsync(
            string plantCode);

        Task<List<string>> GetDestinationPlantsAsync(
            string sourcePlantCode);

        Task TransferAsync(
            InstrumentTransferDto dto,
            string fromPlantCode,
            string transferredBy);

        Task<List<InstrumentTransfer>> GetTransferHistoryAsync(
            string plantCode);
    }
}