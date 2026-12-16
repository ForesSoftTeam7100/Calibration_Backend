using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interfaces.IRepository;
using Calibration_Management_System_Back.Models.DTOs;
using Microsoft.Data.SqlClient;
using System.Data;

namespace Calibration_Management_System_Back.Repositories
{
    public class FMSRepository : IFMSRepository
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<FMSRepository> _logger;

        public FMSRepository(
            IConfiguration configuration,
            ILogger<FMSRepository> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<List<DTOPlant>> GetPlantCodesAsync()
        {
            var plants = new List<DTOPlant>();

            string? connectionString =
                _configuration.GetConnectionString("FMSConnection");

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException(
                    "FMS connection string is not configured.");
            }

            try
            {
                await using var connection =
                    new SqlConnection(connectionString);

                await using var command =
                    new SqlCommand(
                        "dbo.usp_GetPlantCodes_v1",
                        connection);

                command.CommandType = CommandType.StoredProcedure;

                await connection.OpenAsync();

                await using var reader =
                    await command.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    plants.Add(new DTOPlant
                    {
                        PlantCode =
                            reader["PlantCode"]?.ToString() ?? string.Empty
                    });
                }

                return plants;
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error while fetching plant codes from FMS database.");

                throw;
            }
        }
    }
}