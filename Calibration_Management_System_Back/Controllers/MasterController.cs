
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Calibration_Management_System_Back.Controllers
{
    //[Authorize]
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
        [HttpGet("Department")]
        public async Task<IActionResult> GetDepartment ()
        {
            var department = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                            x.Department != null &&
                            x.Department.Trim() != "")
                .Select(x => x.Department!.Trim())
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync();

            return Ok(department);
        }
        [HttpGet("Locations")]
        public async Task<IActionResult> GetLocation()
        {
            var location = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                x.Location != null &&
                x.Location.Trim() != "")
                .Select(x => x.Location!.Trim())
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync();
            return Ok(location);
        }
        // GET: api/Master/SubLocations?location=QA
        [HttpGet("SubLocations")]
        public async Task<IActionResult> GetSubLocations(
            [FromQuery] string department)
        {
            if (string.IsNullOrWhiteSpace(department))
                return BadRequest("Location is required.");

            var subLocations = await _context.Masters
                .AsNoTracking()
                .Where(x => 
                            x.Department == department &&
                            x.Sub_Location != null &&
                            x.Sub_Location.Trim() != "")
                .Select(x => x.Sub_Location!.Trim())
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
                master.Sub_Location = Clean(master.Sub_Location);
                master.InstrumentType = Clean(master.InstrumentType);
                master.Description = Clean(master.Description);

                master.Make = Clean(master.Make);
                master.Location = Clean(master.Location);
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
                    message = ex.Message,
                    innerException = ex.InnerException?.Message
                });
            }
        }

        // PUT: api/Master/Update/1
        [HttpPost("Update/{id:int}")]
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
                    Sub_Location = Clean(request.Sub_Location),
                    InstrumentType = Clean(request.InstrumentType),
                    Description = Clean(request.Description),
                    Make = Clean(request.Make),
                    Location = Clean(request.Location)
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
                master.Sub_Location = updated.Sub_Location;
                master.InstrumentType = updated.InstrumentType;
                master.Description = updated.Description;
                master.Make = updated.Make;
                master.Location = updated.Location;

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

        [HttpPost("Delete/{id:int}")]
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

        [HttpPost("Activate/{id:int}")]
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

            bool hasMake =
                !string.IsNullOrWhiteSpace(master.Make);

            bool hasLocation =
                !string.IsNullOrWhiteSpace(master.Location);

            bool hasDepartment =
                !string.IsNullOrWhiteSpace(master.Department);

            bool hasSubLocation =
                !string.IsNullOrWhiteSpace(master.Sub_Location);

            // Each independent master must be saved separately.
            int independentCount =
                (hasInstrumentType ? 1 : 0) +
                (hasMake ? 1 : 0) +
                (hasLocation ? 1 : 0) +
                (hasDepartment && !hasSubLocation ? 1 : 0);

            if (independentCount > 1)
                return "Each master category must be saved separately.";

            if (hasSubLocation && !hasDepartment)
                return "Department is required for Sub Location.";

            if (!hasInstrumentType &&
                !hasMake &&
                !hasLocation &&
                !hasDepartment)
            {
                return "Instrument Type, Make, Location or Department is required.";
            }

            // Check Department for Sub Location.
            if (hasDepartment && hasSubLocation)
            {
                string department = master.Department!.Trim();

                bool departmentExists = await _context.Masters.AnyAsync(x =>
                    x.IsActive &&
                    x.Department != null &&
                    x.Department.Trim() == department &&
                    (x.Sub_Location == null || x.Sub_Location.Trim() == "")
                );

                if (!departmentExists)
                    return "Selected Department does not exist.";
            }

            return null;
        }
        private async Task<bool> IsDuplicate(
     Master master,
     int? excludeId = null)
        {
            return await _context.Masters.AnyAsync(x =>
                (!excludeId.HasValue || x.Id != excludeId.Value) &&
                (
                    // Duplicate Instrument Type
                    (!string.IsNullOrEmpty(master.InstrumentType) &&
                     x.InstrumentType == master.InstrumentType) ||

                    // Duplicate Make
                    (!string.IsNullOrEmpty(master.Make) &&
                     x.Make == master.Make &&
                     x.InstrumentType == null &&
                     x.Location == null &&
                     x.Department == null &&
                     x.Sub_Location == null) ||

                    // Duplicate Independent Location
                    (!string.IsNullOrEmpty(master.Location) &&
                     x.Location == master.Location &&
                     x.InstrumentType == null &&
                     x.Make == null &&
                     x.Department == null &&
                     x.Sub_Location == null) ||

                    // Duplicate Department
                    (!string.IsNullOrEmpty(master.Department) &&
                     string.IsNullOrEmpty(master.Sub_Location) &&
                     x.Department == master.Department &&
                     x.Sub_Location == null) ||

                    // Duplicate Sub Location under same Department
                    (!string.IsNullOrEmpty(master.Department) &&
                     !string.IsNullOrEmpty(master.Sub_Location) &&
                     x.Department == master.Department &&
                     x.Sub_Location == master.Sub_Location)
                )
            );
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
        // GET: api/Master/GetDepartmentsWithIds
        [HttpGet("GetDepartmentsWithIds")]
        public async Task<IActionResult> GetDepartmentsWithIds()
        {
            var departments = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                    x.Department != null &&
                    x.Department.Trim() != "" &&
                    (x.Sub_Location == null || x.Sub_Location.Trim() == ""))
                .Select(x => new
                {
                    Id = x.Id,
                    Department = x.Department!.Trim()
                })
                .OrderBy(x => x.Department)
                .ToListAsync();

            return Ok(departments);
        }

        // GET: api/Master/GetLocationsWithIds?department=QA
        [HttpGet("GetLocationsWithIds")]
        public async Task<IActionResult> GetLocationsWithIds(
            [FromQuery] string department)
        {
            if (string.IsNullOrWhiteSpace(department))
                return BadRequest("Department is required.");

            var sublocations = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                    x.Department == department &&
                    x.Sub_Location != null &&
                    x.Sub_Location.Trim() != "")
                .Select(x => new
                {
                    Id = x.Id,
                    Department = x.Department!,
                    Sub_Location = x.Sub_Location!.Trim()
                })
                .OrderBy(x => x.Sub_Location)
                .ToListAsync();

            return Ok(sublocations);
        }

        // GET: api/Master/Makes
        [HttpGet("Makes")]
        public async Task<IActionResult> GetMakes()
        {
            var makes = await _context.Masters
                .AsNoTracking()
                .Where(x =>
                    x.Make != null &&
                    x.Make.Trim() != "" &&
                    x.InstrumentType == null &&
                    x.Location == null &&
                    x.Department == null &&
                    x.Sub_Location == null)
                .Select(x => new
                {
                    Id = x.Id,
                    Make = x.Make!.Trim()
                })
                .OrderBy(x => x.Make)
                .ToListAsync();

            return Ok(makes);
        }
    }
}
