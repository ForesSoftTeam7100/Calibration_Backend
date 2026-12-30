using Calibration_Management_System_Back.Model.Entities;

namespace Calibration_Management_System_Back.Interface.IRepository
{
    public interface IInstrumentTransferRepository
    {
        Task<List<Instrument>> GetTransferableInstrumentsAsync(string plantCode);

        Task<List<string>> GetDestinationPlantsAsync(string sourcePlantCode);

        Task TransferAsync(
            List<string> idCodes,
            string fromPlantCode,
            string toPlantCode,
            string transferredBy,
            string? remarks);

        Task<List<InstrumentTransfer>> GetTransferHistoryAsync(string plantCode);
    }
}