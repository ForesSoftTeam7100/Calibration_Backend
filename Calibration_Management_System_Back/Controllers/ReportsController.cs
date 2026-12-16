using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.DTOs.Reports;
using Calibration_Management_System_Back.Models.DTOs.NewFolder;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Calibration_Management_System_Back.Controllers
{
    //[Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly IReportsService _service;
        private readonly ILogger<ReportsController> _logger;

        public ReportsController(
            IReportsService service,
            ILogger<ReportsController> logger)
        {
            _service = service;
            _logger = logger;
        }

      
        [HttpGet("InstrumentCalibrationRegister")]
        public async Task<IActionResult> GetInstrumentCalibrationRegister(
    [FromQuery] string? plantCode,
    [FromQuery] string? result,
    [FromQuery] DateTime? fromDate,
    [FromQuery] DateTime? toDate,
    [FromQuery] string? search)
        {
            try
            {
                if (fromDate.HasValue &&
                    toDate.HasValue &&
                    fromDate.Value.Date > toDate.Value.Date)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "From Date cannot be greater than To Date."
                    });
                }

                var reports =
                    await _service.GetInstrumentCalibrationRegisterAsync(
                        plantCode,
                        result,
                        fromDate,
                        toDate,
                        search);

                return Ok(new
                {
                    success = true,
                    data = reports,
                    totalRecords = reports.Count
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error while generating instrument calibration register.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to generate instrument calibration register."
                });
            }
        }
        [HttpGet("CombinedInstrumentReport")]
        public async Task<IActionResult> GetCombinedInstrumentReport(
      [FromQuery] string? plantCode,
      [FromQuery] string? result,
      [FromQuery] DateTime? fromDate,
      [FromQuery] DateTime? toDate,
      [FromQuery] string? search)
        {
            try
            {
                // Get report data
                var data = await _service.GetCombinedInstrumentReportAsync(
                    plantCode,
                    result,
                    fromDate,
                    toDate,
                    search
                );

                // Get dynamic columns from Combined DTO
                var columns = typeof(CombinedInstrumentReportDto)
                    .GetProperties()
                    .Select(property => new
                    {
                        key = char.ToLowerInvariant(property.Name[0])
                            + property.Name.Substring(1),

                        label = System.Text.RegularExpressions.Regex.Replace(
                            property.Name,
                            "([a-z])([A-Z])",
                            "$1 $2"
                        ).ToUpper(),

                        dataType = (
                            Nullable.GetUnderlyingType(property.PropertyType)
                            ?? property.PropertyType
                        ).Name
                    })
                    .ToList();

                return Ok(new
                {
                    success = true,
                    message = "Combined instrument report generated successfully.",
                    columns = columns,
                    data = data,
                    totalRecords = data.Count,
                    totalCost = data.Sum(x => x.CalibrationCost ?? 0)
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error while generating Combined Instrument Report"
                );

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to generate combined instrument report.",
                    error = ex.Message
                });
            }
        }
        [HttpGet("ScrapReport")]
        public async Task<IActionResult> GetScrapReport(
    [FromQuery] string? plantCode,
    [FromQuery] DateTime? fromDate,
    [FromQuery] DateTime? toDate,
    [FromQuery] string? search)
        {
            try
            {
                if (fromDate.HasValue &&
                    toDate.HasValue &&
                    fromDate.Value.Date > toDate.Value.Date)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "From Date cannot be greater than To Date."
                    });
                }

                var data = await _service.GetScrapReportAsync(
                    plantCode,
                    fromDate,
                    toDate,
                    search
                );

                var columns = typeof(ScrapReportDto)
                    .GetProperties()
                    .Select(property => new
                    {
                        key = char.ToLowerInvariant(property.Name[0])
                            + property.Name.Substring(1),

                        label = System.Text.RegularExpressions.Regex.Replace(
                            property.Name,
                            "([a-z])([A-Z])",
                            "$1 $2"
                        ).ToUpper(),

                        dataType = (
                            Nullable.GetUnderlyingType(property.PropertyType)
                            ?? property.PropertyType
                        ).Name
                    })
                    .ToList();

                return Ok(new
                {
                    success = true,
                    message = "Scrap report generated successfully.",
                    columns,
                    data,
                    totalRecords = data.Count
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while generating Scrap Report.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to generate scrap report."
                });
            }
        }

    }
}