using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.Entities;
using Calibration_Management_System_Back.Models.DTOs.Instrument;

namespace Calibration_Management_System_Back.Services
{
    public class InstrumentTransferService : IInstrumentTransferService
    {
        private readonly IInstrumentTransferRepository _repository;

        public InstrumentTransferService(
            IInstrumentTransferRepository repository)
        {
            _repository = repository;
        }

        // GET TRANSFERABLE INSTRUMENTS
        public async Task<List<Instrument>> GetTransferableInstrumentsAsync(
            string plantCode)
        {
            if (string.IsNullOrWhiteSpace(plantCode))
                throw new ArgumentException("Plant code is required.");

            return await _repository.GetTransferableInstrumentsAsync(
                plantCode.Trim());
        }

        // GET DESTINATION PLANTS
        public async Task<List<string>> GetDestinationPlantsAsync(
            string sourcePlantCode)
        {
            if (string.IsNullOrWhiteSpace(sourcePlantCode))
                throw new ArgumentException("Source plant code is required.");

            return await _repository.GetDestinationPlantsAsync(
                sourcePlantCode.Trim());
        }

        // TRANSFER
        public async Task TransferAsync(
            InstrumentTransferDto dto,
            string fromPlantCode,
            string transferredBy)
        {
            if (dto == null)
                throw new ArgumentException("Transfer details are required.");

            if (dto.IdCodes == null || dto.IdCodes.Count == 0)
                throw new ArgumentException("Select at least one instrument.");

            if (string.IsNullOrWhiteSpace(fromPlantCode))
                throw new ArgumentException("Source plant code is required.");

            if (string.IsNullOrWhiteSpace(transferredBy))
                throw new ArgumentException("Employee code is required.");

            if (string.IsNullOrWhiteSpace(dto.ToPlantCode))
                throw new ArgumentException("Destination plant is required.");

            fromPlantCode = fromPlantCode.Trim();
            string toPlantCode = dto.ToPlantCode.Trim();

            if (string.Equals(
                fromPlantCode,
                toPlantCode,
                StringComparison.OrdinalIgnoreCase))
            {
                throw new ArgumentException(
                    "Source and destination plants cannot be the same.");
            }

            var idCodes = dto.IdCodes
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (idCodes.Count != dto.IdCodes.Count)
            {
                throw new ArgumentException(
                    "Invalid or duplicate Instrument IdCodes.");
            }

            await _repository.TransferAsync(
                idCodes,
                fromPlantCode,
                toPlantCode,
                transferredBy.Trim(),
                dto.Remarks?.Trim());
        }

        // GET TRANSFER HISTORY
        public async Task<List<InstrumentTransfer>> GetTransferHistoryAsync(
            string plantCode)
        {
            if (string.IsNullOrWhiteSpace(plantCode))
                throw new ArgumentException("Plant code is required.");

            return await _repository.GetTransferHistoryAsync(
                plantCode.Trim());
        }
    }
}