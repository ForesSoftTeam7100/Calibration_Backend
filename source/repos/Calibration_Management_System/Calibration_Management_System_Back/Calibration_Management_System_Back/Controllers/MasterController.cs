
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class MasterController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<MasterController> _logger;

        public MasterController(
            AppDbContext context,
            ILogger<MasterController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/Master/GaugeTypes
        [HttpGet("GaugeTypes")]
        public async Task<IActionResult> GetGaugeTypes()
        {
            var gaugeTypes = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                    x.IsActive &&
                    x.InstrumentType != null &&
                    x.InstrumentType.Trim() != "")
                .Select(x => new
                {
                    InstrumentType = x.InstrumentType!.Trim(),
                    Description = x.Description
                })
                .Distinct()
                .OrderBy(x => x.InstrumentType)
                .ToListAsync();

            return Ok(gaugeTypes);
        }
        // GET: api/Master/Locations
        [HttpGet("Locations")]
        public async Task<IActionResult> GetLocations()
        {
            var locations = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                            x.Department != null &&
                            x.Department.Trim() != "")
                .Select(x => x.Department!.Trim())
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync();

            return Ok(locations);
        }

        // GET: api/Master/SubLocations?location=QA
        [HttpGet("SubLocations")]
        public async Task<IActionResult> GetSubLocations(
            [FromQuery] string location)
        {
            if (string.IsNullOrWhiteSpace(location))
                return BadRequest("Location is required.");

            var subLocations = await _context.Masters
                .AsNoTracking()
                .Where(x => 
                            x.Department == location &&
                            x.Location != null &&
                            x.Location.Trim() != "")
                .Select(x => x.Location!.Trim())
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync();

            return Ok(subLocations);
        }

        // GET: api/Master/GetAll
        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var records = await _context.Masters
                    .AsNoTracking()
                    .OrderBy(x => x.Id)
                    .ToListAsync();

                return Ok(new
                {
                    success = true,
                    data = records
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching master records.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching master records."
                });
            }
        }

        // POST: api/Master/Add
        [HttpPost("Add")]
        public async Task<IActionResult> Add([FromBody] Master master)
        {
            try
            {
                var validation = await ValidateMaster(master);

                if (validation != null)
                    return BadRequest(new { success = false, message = validation });

                master.Id = 0;

                master.Department = Clean(master.Department);
                master.Location = Clean(master.Location);
                master.InstrumentType = Clean(master.InstrumentType);
                master.Description = Clean(master.Description);
                var exists = await IsDuplicate(master);

                if (exists)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "This master record already exists."
                    });
                }

                _context.Masters.Add(master);
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Master record added successfully.",
                    data = master
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding master record.");

                return StatusCode(500, new
                {
                    success = false,
                    message = "Error adding master record."
                });
            }
        }

        // PUT: api/Master/Update/1
        [HttpPut("Update/{id:int}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] Master request)
        {
            try
            {
                var master = await _context.Masters
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (master == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Master record not found."
                    });
                }

                var validation = await ValidateMaster(request);

                if (validation != null)
                    return BadRequest(new { success = false, message = validation });

                var updated = new Master
                {
                    Id = id,
                    Department = Clean(request.Department),
                    Location = Clean(request.Location),
                    InstrumentType = Clean(request.InstrumentType),
                    Description = Clean(request.Description)
                };

                if (await IsDuplicate(updated, id))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "This master record already exists."
                    });
                }

                master.Department = updated.Department;
                master.Location = updated.Location;
                master.InstrumentType = updated.InstrumentType;
                master.Description = updated.Description;

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Master record updated successfully.",
                    data = master
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating master record {Id}.", id);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Error updating master record."
                });
            }
        }

        // DELETE: api/Master/Delete/1
        // Soft delete: IsActive = false

        [HttpDelete("Delete/{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var master = await _context.Masters
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (master == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Master record not found."
                    });
                }

                if (string.IsNullOrWhiteSpace(master.InstrumentType))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Only Instrument Types can be deactivated here."
                    });
                }

                master.IsActive = false;

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Instrument Type deactivated successfully.",
                    data = master
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deactivating master record {Id}.", id);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Error deactivating Instrument Type."
                });
            }
        }

        // PUT: api/Master/Activate/1

        [HttpPut("Activate/{id:int}")]
        public async Task<IActionResult> Activate(int id)
        {
            try
            {
                var master = await _context.Masters
                    .FirstOrDefaultAsync(x => x.Id == id);

                if (master == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Master record not found."
                    });
                }

                if (string.IsNullOrWhiteSpace(master.InstrumentType))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Only Instrument Types can be activated here."
                    });
                }

                master.IsActive = true;

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Instrument Type activated successfully.",
                    data = master
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error activating master record {Id}.", id);

                return StatusCode(500, new
                {
                    success = false,
                    message = "Error activating Instrument Type."
                });
            }
        }
        // COMMON VALIDATION

        private async Task<string?> ValidateMaster(Master master)
        {
            bool hasInstrumentType =
                !string.IsNullOrWhiteSpace(master.InstrumentType);

            bool hasDepartment =
                !string.IsNullOrWhiteSpace(master.Department);

            bool hasSubLocation =
                !string.IsNullOrWhiteSpace(master.Location);

            if (hasInstrumentType && (hasDepartment || hasSubLocation))
                return "Instrument Type must be saved separately.";

            if (hasSubLocation && !hasDepartment)
                return "Department is required for Sub Location.";

            if (!hasInstrumentType && !hasDepartment)
                return "Instrument Type or Department is required.";

            if (hasDepartment && hasSubLocation)
            {
                string department = master.Department!.Trim();

                bool departmentExists = await _context.Masters.AnyAsync(x =>
                    x.Department == department &&
                    (x.Location == null || x.Location == ""));

                if (!departmentExists)
                    return "Selected Department does not exist.";
            }

            return null;
        }

        private async Task<bool> IsDuplicate(Master master, int? excludeId = null)
        {
            return await _context.Masters.AnyAsync(x =>
                (!excludeId.HasValue || x.Id != excludeId.Value) &&
                (
                    (!string.IsNullOrEmpty(master.InstrumentType) &&
                     x.InstrumentType == master.InstrumentType) ||

                    (!string.IsNullOrEmpty(master.Department) &&
                     string.IsNullOrEmpty(master.Location) &&
                     x.Department == master.Department &&
                     (x.Location == null || x.Location == "")) ||

                    (!string.IsNullOrEmpty(master.Department) &&
                     !string.IsNullOrEmpty(master.Location) &&
                     x.Department == master.Department &&
                     x.Location == master.Location)
                ));
        }

        private static string? Clean(string? value)
        {
            return string.IsNullOrWhiteSpace(value)
                ? null
                : value.Trim();
        }

        // GET: api/Master/GaugeTypes
        [HttpGet("GetInstrumentTypes")]
        public async Task<IActionResult> GetInstrumentTypes()
        {
            var gaugeTypes = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                    x.InstrumentType != null &&
                    x.InstrumentType.Trim() != "")
                .Select(x => new
                {
                    Id = x.Id,
                    InstrumentType = x.InstrumentType!.Trim(),
                    Description = x.Description,
                    IsActive = x.IsActive
                })
                .OrderBy(x => x.InstrumentType)
                .ToListAsync();

            return Ok(gaugeTypes);
        }
    }
}
