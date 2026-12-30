using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Models.DTOs.Instrument;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class InstrumentTransferController : ControllerBase
    {
        private readonly IInstrumentTransferService _service;
        private readonly ILogger<InstrumentTransferController> _logger;

        public InstrumentTransferController(
            IInstrumentTransferService service,
            ILogger<InstrumentTransferController> logger)
        {
            _service = service;
            _logger = logger;
        }

        // GET: api/InstrumentTransfer/GetTransferableInstruments?plantCode=7100
        [HttpGet]
        public async Task<IActionResult> GetTransferableInstruments(
            [FromQuery] string? plantCode)
        {
            try
            {
                string? loggedInPlant = User.FindFirst("plantCode")?.Value;

                bool isSuperAdmin =
                    User.FindFirst("isSuperAdmin")?.Value == "True";

                string? selectedPlant = isSuperAdmin
                    ? plantCode
                    : loggedInPlant;

                if (string.IsNullOrWhiteSpace(selectedPlant))
                    return BadRequest(new
                    {
                        success = false,
                        message = "Plant code is required."
                    });

                var result =
                    await _service.GetTransferableInstrumentsAsync(selectedPlant);

                return Ok(new
                {
                    success = true,
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching transferable instruments.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch transferable instruments."
                });
            }
        }

        // GET: api/InstrumentTransfer/GetDestinationPlants
        [HttpGet]
        public async Task<IActionResult> GetDestinationPlants()
        {
            try
            {
                string? plantCode = User.FindFirst("plantCode")?.Value;

                if (string.IsNullOrWhiteSpace(plantCode))
                    return Unauthorized();

                var result =
                    await _service.GetDestinationPlantsAsync(plantCode);

                return Ok(new
                {
                    success = true,
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching destination plants.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch destination plants."
                });
            }
        }


        // POST: api/InstrumentTransfer/Transfer
        [HttpPost]
        public async Task<IActionResult> Transfer(
            [FromBody] InstrumentTransferDto dto)
        {
            try
            {
                bool isSuperAdmin =
                    User.FindFirst("isSuperAdmin")?.Value
                        ?.Equals("true", StringComparison.OrdinalIgnoreCase) == true;

                bool hasTransferPermission =
                    User.FindFirst("Transfer_Item")?.Value == "1";

                if (!isSuperAdmin && !hasTransferPermission)
                {
                    return StatusCode(403, new
                    {
                        success = false,
                        message = "You do not have permission to transfer instruments."
                    });
                }

                string? loggedInPlant =
                    User.FindFirst("plantCode")?.Value;

                string? fromPlantCode = isSuperAdmin
                    ? dto.FromPlantCode?.Trim()
                    : loggedInPlant?.Trim();

                string? transferredBy =
                    User.FindFirst(ClaimTypes.Name)?.Value;

                if (string.IsNullOrWhiteSpace(fromPlantCode) ||
                    string.IsNullOrWhiteSpace(transferredBy))
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid logged-in user information."
                    });
                }

                // Normal user cannot transfer from another plant
                if (!isSuperAdmin &&
                    !string.Equals(
                        dto.FromPlantCode?.Trim(),
                        loggedInPlant?.Trim(),
                        StringComparison.OrdinalIgnoreCase))
                {
                    return Forbid();
                }

                await _service.TransferAsync(
                    dto,
                    fromPlantCode,
                    transferredBy);

                return Ok(new
                {
                    success = true,
                    message = "Instrument transferred successfully."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error transferring instruments.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to transfer instruments."
                });
            }
        }

        // GET: api/InstrumentTransfer/GetTransferHistory?plantCode=7100
        [HttpGet]
        public async Task<IActionResult> GetTransferHistory(
            [FromQuery] string? plantCode)
        {
            try
            {
                string? loggedInPlant =
                    User.FindFirst("plantCode")?.Value;

                bool isSuperAdmin =
                    User.FindFirst("isSuperAdmin")?.Value == "True";

                string? selectedPlant = isSuperAdmin
                    ? plantCode
                    : loggedInPlant;

                if (string.IsNullOrWhiteSpace(selectedPlant))
                    return BadRequest(new
                    {
                        success = false,
                        message = "Plant code is required."
                    });

                var result =
                    await _service.GetTransferHistoryAsync(selectedPlant);

                return Ok(new
                {
                    success = true,
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching transfer history.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch transfer history."
                });
            }
        }
    }
}