using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Text.RegularExpressions;

namespace Calibration_Management_System_Back.Repository
{
    public class InstrumentTransferRepository : IInstrumentTransferRepository
    {
        private readonly AppDbContext _context;

        public InstrumentTransferRepository(AppDbContext context)
        {
            _context = context;
        }

        // GET TRANSFERABLE INSTRUMENTS
        public async Task<List<Instrument>> GetTransferableInstrumentsAsync(
            string plantCode)
        {
            return await _context.Instruments
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .OrderBy(x => x.SrNo)
                .ToListAsync();
        }

        // GET DESTINATION PLANTS
        public async Task<List<string>> GetDestinationPlantsAsync(
            string sourcePlantCode)
        {
            var activePlants = await _context.Instruments
                .AsNoTracking()
                .Where(x => x.PlantCode != sourcePlantCode)
                .Select(x => x.PlantCode)
                .Distinct()
                .ToListAsync();

            var scrapPlants = await _context.InstrumentScraps
                .AsNoTracking()
                .Where(x => x.PlantCode != sourcePlantCode)
                .Select(x => x.PlantCode)
                .Distinct()
                .ToListAsync();

            return activePlants
                .Concat(scrapPlants)
                .Distinct()
                .OrderBy(x => x)
                .ToList();
        }

        // TRANSFER INSTRUMENTS
        public async Task TransferAsync(
            List<string> idCodes,
            string fromPlantCode,
            string toPlantCode,
            string transferredBy,
            string? remarks)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var instruments = await _context.Instruments
                    .Where(x =>
                        idCodes.Contains(x.IdCode) &&
                        x.PlantCode == fromPlantCode)
                    .ToListAsync();

                if (instruments.Count != idCodes.Count)
                {
                    throw new InvalidOperationException(
                        "One or more instruments were not found in the source plant.");
                }

                // GET DESTINATION ACTIVE SR NOS
                var activeSrNos = await _context.Instruments
                    .Where(x => x.PlantCode == toPlantCode)
                    .Select(x => x.SrNo)
                    .ToListAsync();

                // GET DESTINATION SCRAP SR NOS
                var scrapSrNos = await _context.InstrumentScraps
                    .Where(x => x.PlantCode == toPlantCode)
                    .Select(x => x.SrNo)
                    .ToListAsync();

                int maxSrNo = activeSrNos
                    .Concat(scrapSrNos)
                    .Select(GetNumericSuffix)
                    .DefaultIfEmpty(0)
                    .Max();

                foreach (var instrument in instruments)
                {
                    if (maxSrNo == int.MaxValue)
                    {
                        throw new InvalidOperationException(
                            "Destination plant SrNo sequence limit reached.");
                    }

                    var oldPlantCode = instrument.PlantCode;
                    var oldSrNo = instrument.SrNo;

                    maxSrNo++;

                    string newSrNo = maxSrNo.ToString();

                    // UPDATE INSTRUMENT
                    instrument.PlantCode = toPlantCode;
                    instrument.SrNo = newSrNo;

                    // UPDATE ALL CALIBRATION PLAN RECORDS
                    var calibrationPlans = await _context.CalibrationPlans
                        .Where(x => x.IdCode == instrument.IdCode)
                        .ToListAsync();

                    foreach (var plan in calibrationPlans)
                    {
                        plan.PlantCode = toPlantCode;
                        plan.SrNo = newSrNo;
                    }

                    // SAVE TRANSFER HISTORY
                    var transfer = new InstrumentTransfer
                    {
                        IdCode = instrument.IdCode,
                        FromPlantCode = oldPlantCode,
                        ToPlantCode = toPlantCode,
                        TransferredBy = transferredBy,
                        Remarks = remarks,
                        TransferDate = DateTime.UtcNow
                    };

                    await _context.InstrumentTransfers.AddAsync(transfer);
                }

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // GET TRANSFER HISTORY
        public async Task<List<InstrumentTransfer>> GetTransferHistoryAsync(
            string plantCode)
        {
            return await _context.InstrumentTransfers
                .AsNoTracking()
                .Where(x =>
                    x.FromPlantCode == plantCode ||
                    x.ToPlantCode == plantCode)
                .OrderByDescending(x => x.TransferDate)
                .ToListAsync();
        }

        // GET NUMERIC SR NO
        private static int GetNumericSuffix(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return 0;

            var match = Regex.Match(value, @"^\d+$");

            return match.Success &&
                   int.TryParse(value, out int number)
                ? number
                : 0;
        }
    }
}