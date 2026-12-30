using Calibration_Management_System_Back.Interface.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class CalibrationHistoryController : ControllerBase
    {
        private readonly ICalibrationHistoryService _service;
        private readonly ILogger<CalibrationHistoryController> _logger;

        public CalibrationHistoryController(
            ICalibrationHistoryService service,
            ILogger<CalibrationHistoryController> logger)
        {
            _service = service;
            _logger = logger;
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll([FromQuery] string plantCode)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(plantCode))
                {
                    return BadRequest("Plant code is required.");
                }

                var result = await _service.GetHistoryAsync(plantCode);

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching calibration history for Plant {PlantCode}", plantCode);

                return StatusCode(500, "Error fetching calibration history.");
            }
        }

        [HttpGet("GetHistoryReport")]
        public async Task<IActionResult> GetAllRecords([FromQuery] string plantCode)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(plantCode))
                {
                    return BadRequest("Plant code is required.");
                }

                var result = await _service.GetAllHistoryRecordsAsync(plantCode);

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error fetching all calibration records for Plant {PlantCode}",
                    plantCode
                );

                return StatusCode(500, "Error fetching all calibration records.");
            }
        }
    }
}