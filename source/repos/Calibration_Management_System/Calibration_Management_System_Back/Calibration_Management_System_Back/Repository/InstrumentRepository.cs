
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Text.RegularExpressions;

namespace Calibration_Management_System_Back.Repository
{
    public class InstrumentRepository : IInstrumentRepository
    {
        private readonly AppDbContext _context;

        public InstrumentRepository(AppDbContext context)
        {
            _context = context;
        }

        // GET ALL ACTIVE INSTRUMENTS BY PLANT
        public async Task<List<Instrument>> GetAllAsync(string plantCode)
        {
            plantCode = plantCode.Trim();

            return await _context.Instruments
                .AsNoTracking()
                .Where(x => x.PlantCode == plantCode)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();
        }

        // GET ACTIVE INSTRUMENT BY PLANT CODE + SR NO
        // Tracking is required because this entity may be scrapped.
        public async Task<Instrument?> GetBySrNoAsync(
            string plantCode,
            string srNo)
        {
            plantCode = plantCode.Trim();
            srNo = srNo.Trim();

            return await _context.Instruments
                .FirstOrDefaultAsync(x =>
                    x.PlantCode == plantCode &&
                    x.SrNo == srNo);
        }

        // GET ACTIVE INSTRUMENT BY GLOBAL ID CODE
        public async Task<Instrument?> GetByIdCodeAsync(string idCode)
        {
            idCode = idCode.Trim();

            return await _context.Instruments
                .FirstOrDefaultAsync(x => x.IdCode == idCode);
        }

        // CHECK ID CODE IN ACTIVE + SCRAP TABLES
        public async Task<bool> IsIdCodeExistsAsync(
            string idCode,
            string? excludeIdCode = null)
        {
            idCode = idCode.Trim();
            excludeIdCode = string.IsNullOrWhiteSpace(excludeIdCode)
                ? null
                : excludeIdCode.Trim();

            var activeExists = await _context.Instruments
                .AnyAsync(x =>
                    x.IdCode == idCode &&
                    (excludeIdCode == null ||
                     x.IdCode != excludeIdCode));

            if (activeExists)
                return true;

            var scrapExists = await _context.InstrumentScraps
                .AnyAsync(x =>
                    x.IdCode == idCode &&
                    (excludeIdCode == null ||
                     x.IdCode != excludeIdCode));

            return scrapExists;
        }

        // CHECK PLANT-WISE SR NO IN ACTIVE + SCRAP TABLES
        public async Task<bool> IsSrNoExistsAsync(
            string plantCode,
            string srNo)
        {
            plantCode = plantCode.Trim();
            srNo = srNo.Trim();

            var activeExists = await _context.Instruments
                .AnyAsync(x =>
                    x.PlantCode == plantCode &&
                    x.SrNo == srNo);

            if (activeExists)
                return true;

            return await _context.InstrumentScraps
                .AnyAsync(x =>
                    x.PlantCode == plantCode &&
                    x.SrNo == srNo);
        }

        // ADD INSTRUMENT
        public async Task AddAsync(Instrument instrument)
        {
            await _context.Instruments.AddAsync(instrument);
        }

        // GENERATE GLOBAL ID CODE + PLANT-WISE SR NO
        // AND INSERT IN ONE SERIALIZABLE TRANSACTION
        public async Task<Instrument> CreateWithGeneratedIdAsync(
            Instrument instrument,
            string prefix)
        {
            if (instrument == null)
                throw new ArgumentNullException(nameof(instrument));

            if (string.IsNullOrWhiteSpace(instrument.PlantCode))
                throw new ArgumentException("Plant code is required.");

            if (string.IsNullOrWhiteSpace(prefix))
                throw new ArgumentException("Instrument ID prefix is required.");

            instrument.PlantCode = instrument.PlantCode.Trim();
            prefix = prefix.Trim();

            // Expected format: SG/TR/
            if (!prefix.EndsWith('/'))
                prefix += "/";

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                // ==========================================
                // 1. GET ACTIVE ID CODES FOR THIS PREFIX
                // ==========================================

                var activeCodes = await _context.Instruments
                    .Where(x => x.IdCode.StartsWith(prefix))
                    .Select(x => x.IdCode)
                    .ToListAsync();

                // ==========================================
                // 2. GET SCRAP ID CODES FOR THIS PREFIX
                // ==========================================

                var scrapCodes = await _context.InstrumentScraps
                    .Where(x => x.IdCode.StartsWith(prefix))
                    .Select(x => x.IdCode)
                    .ToListAsync();

                // ==========================================
                // 3. FIND HIGHEST EXISTING ID SEQUENCE
                // ==========================================

                var maxIdNumber = activeCodes
                    .Concat(scrapCodes)
                    .Select(GetNumericSuffix)
                    .DefaultIfEmpty(0)
                    .Max();

                if (maxIdNumber >= 99999)
                {
                    throw new InvalidOperationException(
                        "ID Code sequence limit reached for this Instrument Type.");
                }

                // ==========================================
                // 4. GENERATE GLOBAL ID CODE
                // ==========================================

                instrument.IdCode =
                    $"{prefix}{(maxIdNumber + 1):D5}";

                // ==========================================
                // 5. GET ACTIVE SR NOS FOR THIS PLANT
                // ==========================================

                var activeSrNos = await _context.Instruments
                    .Where(x => x.PlantCode == instrument.PlantCode)
                    .Select(x => x.SrNo)
                    .ToListAsync();

                // ==========================================
                // 6. GET SCRAP SR NOS FOR THIS PLANT
                // ==========================================

                var scrapSrNos = await _context.InstrumentScraps
                    .Where(x => x.PlantCode == instrument.PlantCode)
                    .Select(x => x.SrNo)
                    .ToListAsync();

                // ==========================================
                // 7. FIND HIGHEST PLANT-WISE SR NO
                // ==========================================

                var maxSrNo = activeSrNos
                    .Concat(scrapSrNos)
                    .Select(GetNumericSuffix)
                    .DefaultIfEmpty(0)
                    .Max();

                if (maxSrNo == int.MaxValue)
                {
                    throw new InvalidOperationException(
                        "Plant-wise SrNo sequence limit reached.");
                }

                // ==========================================
                // 8. GENERATE PLANT-WISE SR NO
                // ==========================================

                instrument.SrNo = (maxSrNo + 1).ToString();

                // ==========================================
                // 9. INSERT INSTRUMENT
                // ==========================================

                await _context.Instruments.AddAsync(instrument);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return instrument;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // UPDATE INSTRUMENT
        public Task UpdateAsync(Instrument instrument)
        {
            _context.Instruments.Update(instrument);

            return Task.CompletedTask;
        }

        // MOVE ACTIVE INSTRUMENT TO SCRAP TABLE
        // Both operations happen in one transaction.
        public async Task ScrapAsync(
            Instrument instrument,
            InstrumentScrap scrap)
        {
            if (instrument == null)
                throw new ArgumentNullException(nameof(instrument));

            if (scrap == null)
                throw new ArgumentNullException(nameof(scrap));

            // Ensure both entities represent the same instrument.
            if (instrument.IdCode != scrap.IdCode ||
                instrument.PlantCode != scrap.PlantCode ||
                instrument.SrNo != scrap.SrNo)
            {
                throw new InvalidOperationException(
                    "Scrap record identity does not match the active instrument.");
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                // Verify the instrument is still active in database.
                var activeExists = await _context.Instruments
                    .AnyAsync(x => x.IdCode == instrument.IdCode);

                if (!activeExists)
                {
                    throw new InvalidOperationException(
                        "Active instrument not found. It may already be scrapped.");
                }

                // Prevent reuse or duplicate scrap identity.
                var scrapExists = await _context.InstrumentScraps
                    .AnyAsync(x =>
                        x.IdCode == instrument.IdCode ||
                        (x.PlantCode == instrument.PlantCode &&
                         x.SrNo == instrument.SrNo));

                if (scrapExists)
                {
                    throw new InvalidOperationException(
                        "This instrument already exists in Scrap records.");
                }

                // Insert complete instrument details into Scrap table.
                await _context.InstrumentScraps.AddAsync(scrap);

                // Remove the active instrument.
                _context.Instruments.Remove(instrument);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // SAVE CHANGES
        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }

        // PREVIEW NEXT PLANT-WISE SR NO
        // Actual SrNo is generated transactionally during Create.
        public async Task<string> GetNextSrNoAsync(string plantCode)
        {
            plantCode = plantCode.Trim();

            var activeNumbers = await _context.Instruments
                .Where(x => x.PlantCode == plantCode)
                .Select(x => x.SrNo)
                .ToListAsync();

            var scrapNumbers = await _context.InstrumentScraps
                .Where(x => x.PlantCode == plantCode)
                .Select(x => x.SrNo)
                .ToListAsync();

            var lastSrNo = activeNumbers
                .Concat(scrapNumbers)
                .Select(GetNumericSuffix)
                .DefaultIfEmpty(0)
                .Max();

            return (lastSrNo + 1).ToString();
        }

        // GET ACTIVE ID CODES PLANT-WISE
        public async Task<List<string>> GetIdCodesAsync(string plantCode)
        {
            plantCode = plantCode.Trim();

            return await _context.Instruments
                .AsNoTracking()
                .Where(x =>
                    x.PlantCode == plantCode &&
                    x.IdCode != "")
                .Select(x => x.IdCode)
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync();
        }

        // EXTRACT NUMERIC SUFFIX
        // Supports:
        // 01
        // 001
        // 001A
        // SG/TR/00001
        private static int GetNumericSuffix(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return 0;

            var lastPart = value.Split('/').LastOrDefault();

            if (string.IsNullOrWhiteSpace(lastPart))
                return 0;

            var match = Regex.Match(
                lastPart,
                @"^(?<number>\d+)[A-Za-z]*$");

            if (!match.Success)
                return 0;

            return int.TryParse(
                match.Groups["number"].Value,
                out var number)
                ? number
                : 0;
        }
        // PREVIEW NEXT GLOBAL ID CODE BY INSTRUMENT TYPE
        public async Task<string> GetNextIdCodeAsync(string prefix)
        {
            if (string.IsNullOrWhiteSpace(prefix))
                throw new ArgumentException("Instrument ID prefix is required.");

            prefix = prefix.Trim();

            if (!prefix.EndsWith('/'))
                prefix += "/";

            // Get active IdCodes
            var activeCodes = await _context.Instruments
                .AsNoTracking()
                .Where(x => x.IdCode.StartsWith(prefix))
                .Select(x => x.IdCode)
                .ToListAsync();

            // Get scrapped IdCodes
            var scrapCodes = await _context.InstrumentScraps
                .AsNoTracking()
                .Where(x => x.IdCode.StartsWith(prefix))
                .Select(x => x.IdCode)
                .ToListAsync();

            // Find highest sequence from both tables
            var maxIdNumber = activeCodes
                .Concat(scrapCodes)
                .Select(GetNumericSuffix)
                .DefaultIfEmpty(0)
                .Max();

            if (maxIdNumber >= 99999)
            {
                throw new InvalidOperationException(
                    "ID Code sequence limit reached for this Instrument Type.");
            }

            // Generate preview IdCode
            return $"{prefix}{(maxIdNumber + 1):D5}";
        }
    }
}
