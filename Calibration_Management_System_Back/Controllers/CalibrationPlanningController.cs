
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Reflection;
using System.Text.RegularExpressions;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class CalibrationPlanningController : ControllerBase
    {
        private readonly ICalibrationPlanningService _service;
        private readonly ILogger<CalibrationPlanningController> _logger;

        public CalibrationPlanningController(
            ICalibrationPlanningService service,
            ILogger<CalibrationPlanningController> logger)
        {
            _service = service;
            _logger = logger;
        }

        // GET: api/CalibrationPlanning/GetAll?plantCode=7100
        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll(
            [FromQuery] string plantCode)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(plantCode))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Plant code is required."
                    });
                }

                var result = await _service.GetAllAsync(plantCode);

                return Ok(new
                {
                    success = true,
                    message = "Planning instruments fetched successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error fetching calibration planning data for plant {PlantCode}.",
                    plantCode);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch calibration planning data."
                });
            }
        }

        // GET: api/CalibrationPlanning/GetById/1
        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                if (id <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid calibration plan ID."
                    });
                }

                var result = await _service.GetByIdAsync(id);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Calibration record not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Calibration record fetched successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error fetching calibration record {Id}.",
                    id);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch calibration record."
                });
            }
        }

        // POST: api/CalibrationPlanning/Create?plantCode=7100
        [HttpPost("Create")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Create(
            [FromQuery] string plantCode,
            [FromForm] CalibrationPlanCreateDto dto)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(plantCode))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Plant code is required."
                    });
                }

                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Please provide valid calibration details.",
                        errors = ModelState
                    });
                }

                var result = await _service.CreateAsync(plantCode, dto);

                return Ok(new
                {
                    success = true,
                    message = "Calibration details saved successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error saving calibration details for plant {PlantCode}.",
                    plantCode);

                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // PUT: api/CalibrationPlanning/Update/4?plantCode=7100
        [HttpPost("Update/{id}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Update(
            int id,
            [FromQuery] string plantCode,
            [FromForm] CalibrationPlanUpdateDto dto)
        {
            try
            {
                if (id <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid calibration plan ID."
                    });
                }

                if (string.IsNullOrWhiteSpace(plantCode))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Plant code is required."
                    });
                }

                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Please provide valid calibration details.",
                        errors = ModelState
                    });
                }

                var result = await _service.UpdateAsync(
                    id,
                    plantCode,
                    dto);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Calibration record not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Calibration details updated successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Error updating calibration record {Id}.",
                    id);

                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [HttpGet("GetColumnsCalibration")]
        public IActionResult GetColumns()
        {
            try
            {
                var columns = typeof(CalibrationPlan)
                    .GetProperties(BindingFlags.Public | BindingFlags.Instance)
                    .Where(property =>
                        property.PropertyType.IsValueType ||
                        property.PropertyType == typeof(string))
                    .Select(property => new
                    {
                        key = char.ToLowerInvariant(property.Name[0])
                            + property.Name.Substring(1),

                        label = Regex.Replace(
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
                    message = "Calibration plan table columns fetched successfully.",
                    data = columns
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
