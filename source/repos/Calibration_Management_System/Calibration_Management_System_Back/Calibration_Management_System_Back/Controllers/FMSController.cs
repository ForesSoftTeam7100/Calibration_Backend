
using Calibration_Management_System_Back.Interface.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class FMSController : ControllerBase
    {
        private readonly IFMSService _fmsService;
        private readonly ILogger<FMSController> _logger;

        public FMSController(
            IFMSService fmsService,
            ILogger<FMSController> logger)
        {
            _fmsService = fmsService;
            _logger = logger;
        }

        [HttpGet("GetPlantCodes")]
        public async Task<IActionResult> GetPlantCodes()
        {
            try
            {
                var plants = await _fmsService.GetPlantCodesAsync();

                if (plants == null || plants.Count == 0)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "No Plant Codes found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Plant Codes fetched successfully.",
                    data = plants
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error occurred while fetching Plant Codes.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while fetching Plant Codes."
                });
            }
        }
    }
}
