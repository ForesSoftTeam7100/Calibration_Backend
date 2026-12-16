
using Calibration_Management_System_Back.Model.Entities;

namespace Calibration_Management_System_Back.Interface.IRepository
{
    public interface IInstrumentRepository
    {
        Task<List<Instrument>> GetAllAsync(string plantCode);

        Task<Instrument?> GetBySrNoAsync(
            string plantCode,
            string srNo);

        Task<Instrument?> GetByIdCodeAsync(string idCode);

        Task<bool> IsIdCodeExistsAsync(
            string idCode,
            string? excludeIdCode = null);

        Task<bool> IsSrNoExistsAsync(
            string plantCode,
            string srNo);

        Task AddAsync(Instrument instrument);

        Task<Instrument> CreateWithGeneratedIdAsync(
            Instrument instrument,
            string prefix);

        Task UpdateAsync(Instrument instrument);

        Task ScrapAsync(
            Instrument instrument,
            InstrumentScrap scrap);

        Task SaveChangesAsync();

        Task<string> GetNextSrNoAsync(string plantCode);
        Task<string> GetNextIdCodeAsync(string prefix);
        Task<List<string>> GetIdCodesAsync(string plantCode);
    }
}
