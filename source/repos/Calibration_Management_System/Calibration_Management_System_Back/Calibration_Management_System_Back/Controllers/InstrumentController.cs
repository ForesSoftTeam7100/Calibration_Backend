
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Models.DTOs.Instrument;
using Microsoft.AspNetCore.Mvc;
using System.Reflection;
using System.Text.Json;
using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class InstrumentController : ControllerBase
    {
        private readonly IInstrumentService _service;
        private readonly ILogger<InstrumentController> _logger;

        public InstrumentController(
            IInstrumentService service,
            ILogger<InstrumentController> logger)
        {
            _service = service;
            _logger = logger;
        }

        // GET: api/Instrument/GetAll?plantCode=7100
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string plantCode)
        {
            try
            {
                var result = await _service.GetAllAsync(plantCode);

                return Ok(new
                {
                    success = true,
                    message = "Instruments fetched successfully.",
                    data = result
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
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching instruments.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch instruments."
                });
            }
        }

        // GET: api/Instrument/GetBySrNo?plantCode=7100&srNo=1
        //[HttpGet]
        //public async Task<IActionResult> GetBySrNo(
        //    [FromQuery] string plantCode,
        //    [FromQuery] string srNo)
        //{
        //    try
        //    {
        //        var result = await _service.GetBySrNoAsync(plantCode, srNo);

        //        if (result == null)
        //        {
        //            return NotFound(new
        //            {
        //                success = false,
        //                message = "Instrument not found."
        //            });
        //        }

        //        return Ok(new
        //        {
        //            success = true,
        //            message = "Instrument fetched successfully.",
        //            data = result
        //        });
        //    }
        //    catch (ArgumentException ex)
        //    {
        //        return BadRequest(new
        //        {
        //            success = false,
        //            message = ex.Message
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex, "Error fetching instrument.");

        //        return StatusCode(500, new
        //        {
        //            success = false,
        //            message = "Unable to fetch instrument."
        //        });
        //    }
        //}

        // GET: api/Instrument/GetByIdCode?idCode=SG/TR/00001
        [HttpGet]
        public async Task<IActionResult> GetByIdCode(
            [FromQuery] string idCode)
        {
            try
            {
                var result = await _service.GetByIdCodeAsync(idCode);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Instrument not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Instrument fetched successfully.",
                    data = result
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
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching instrument by IdCode.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch instrument."
                });
            }
        }

        // POST: api/Instrument/Register
        [HttpPost]
        public async Task<IActionResult> Register(
            [FromBody] InstrumentCreateDto dto)
        {
            try
            {
                var result = await _service.CreateAsync(dto);

                return Ok(new
                {
                    success = true,
                    message = "Instrument registered successfully.",
                    data = result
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
                _logger.LogError(ex, "Error registering instrument.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to register instrument."
                });
            }
        }

        // PUT: api/Instrument/Update/7100/1
        [HttpPut("{plantCode}/{srNo}")]
        public async Task<IActionResult> Update(
            [FromRoute] string plantCode,
            [FromRoute] string srNo,
            [FromBody] InstrumentUpdateDto dto)
        {
            try
            {
                var result = await _service.UpdateAsync(
                    plantCode,
                    srNo,
                    dto);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Instrument not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Instrument updated successfully.",
                    data = result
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
                _logger.LogError(
                    ex,
                    "Error updating instrument for Plant {PlantCode}, SrNo {SrNo}.",
                    plantCode,
                    srNo);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to update instrument."
                });
            }
        }

        // POST: api/Instrument/Scrap
        [HttpPost]
        public async Task<IActionResult> Scrap(
            [FromBody] InstrumentScrapDto dto)
        {
            try
            {
                var result = await _service.ScrapAsync(dto);

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Instrument not found. Scrap operation cancelled."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Instrument scrapped successfully. Record moved to InstrumentScrap."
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
                _logger.LogError(ex, "Error scrapping instrument.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to scrap instrument."
                });
            }
        }

        // GET: api/Instrument/GetColumns
        [HttpGet]
        public IActionResult GetColumnsInstrument()
        {
            try
            {
                var columns = typeof(InstrumentResponseDto)
                    .GetProperties(BindingFlags.Public | BindingFlags.Instance)
                    .Select(property => new
                    {
                        key = JsonNamingPolicy.CamelCase.ConvertName(property.Name),

                        label = property.GetCustomAttribute<DisplayAttribute>()?.Name
                            ?? Regex.Replace(
                                property.Name,
                                "([a-z])([A-Z])",
                                "$1 $2").ToUpper(),

                        dataType = Nullable.GetUnderlyingType(property.PropertyType)
                            ?.Name ?? property.PropertyType.Name
                    })
                    .ToList();

                return Ok(new
                {
                    success = true,
                    message = "Instrument columns fetched successfully.",
                    data = columns
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching instrument columns.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to fetch instrument columns."
                });
            }
        }

        // GET: api/Instrument/GetNextSrNo/7100
        //[HttpGet("{plantCode}")]
        //public async Task<IActionResult> GetNextSrNo(
        //    [FromRoute] string plantCode)
        //{
        //    try
        //    {
        //        var nextSrNo = await _service.GetNextSrNoAsync(plantCode);

        //        return Ok(new
        //        {
        //            success = true,
        //            data = nextSrNo
        //        });
        //    }
        //    catch (ArgumentException ex)
        //    {
        //        return BadRequest(new
        //        {
        //            success = false,
        //            message = ex.Message
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex, "Error generating next SrNo.");

        //        return StatusCode(500, new
        //        {
        //            success = false,
        //            message = "Unable to generate next SrNo."
        //        });
        //    }
        //}

        // GET: api/Instrument/GetNextIdCode?gaugeType=SG/TR
        [HttpGet]
        public async Task<IActionResult> GetNextIdCode(
            [FromQuery] string gaugeType)
        {
            try
            {
                var result = await _service.GetNextIdCodeAsync(gaugeType);

                return Ok(new
                {
                    success = true,
                    message = "Next IdCode generated successfully.",
                    data = result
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
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating next IdCode.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Unable to generate next IdCode."
                });
            }
        }
        //// GET: api/Instrument/GetIdCodes?plantCode=7100
        //[HttpGet]
        //public async Task<IActionResult> GetIdCodes(
        //    [FromQuery] string plantCode)
        //{
        //    try
        //    {
        //        var result = await _service.GetIdCodesAsync(plantCode);

        //        return Ok(new
        //        {
        //            success = true,
        //            message = "Instrument ID Codes fetched successfully.",
        //            data = result
        //        });
        //    }
        //    catch (ArgumentException ex)
        //    {
        //        return BadRequest(new
        //        {
        //            success = false,
        //            message = ex.Message
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex, "Error fetching Instrument ID Codes.");

        //        return StatusCode(500, new
        //        {
        //            success = false,
        //            message = "Unable to fetch Instrument ID Codes."
        //        });
        //    }
        //}
    }
}
