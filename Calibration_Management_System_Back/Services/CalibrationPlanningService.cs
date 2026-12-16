
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Model.DTOs.CalibrationPlanning;
using Calibration_Management_System_Back.Model.Entities;
using Microsoft.AspNetCore.Http;

namespace Calibration_Management_System_Back.Services
{
    public class CalibrationPlanningService : ICalibrationPlanningService
    {
        private readonly ICalibrationPlanningRepository _repository;
        private readonly IWebHostEnvironment _environment;

        public CalibrationPlanningService(
            ICalibrationPlanningRepository repository,
            IWebHostEnvironment environment)
        {
            _repository = repository;
            _environment = environment;
        }

        // Get active instruments and their latest calibration records.

        // Get active instruments and their last saved calibration records.
        public async Task<List<CalibrationPlanResponseDto>> GetAllAsync(
            string plantCode)
        {
            if (string.IsNullOrWhiteSpace(plantCode))
                throw new Exception("Plant code is required.");

            plantCode = plantCode.Trim();

            var instruments =
                await _repository.GetInstrumentsByPlantAsync(plantCode);

            var plans =
                await _repository.GetPlansByPlantAsync(plantCode);

            return instruments.Select(instrument =>
            {
                // Select the last saved record using CalibrationPlanId.
                var latestPlan = plans
                    .Where(x =>
                        x.PlantCode == instrument.PlantCode &&
                        x.SrNo == instrument.SrNo
                    )
                    .OrderByDescending(x => x.CalibrationPlanId)
                    .FirstOrDefault();

                return MapToResponse(
                    instrument,
                    null,
                    latestPlan);

            }).ToList();
        }


        // Get calibration record by its own primary key.
        // First check active instrument, then check scrapped instrument.
        public async Task<CalibrationPlanResponseDto?> GetByIdAsync(int id)
        {
            var plan = await _repository.GetByIdAsync(id);

            if (plan == null)
                return null;

            // Check active instrument.
            var instrument = await _repository.GetInstrumentBySrNoAsync(
                plan.PlantCode,
                plan.SrNo);

            InstrumentScrap? scrapInstrument = null;

            // If not active, check InstrumentScrap using permanent IdCode.
            if (instrument == null)
            {
                scrapInstrument =
                    await _repository.GetScrappedInstrumentByIdCodeAsync(
                        plan.IdCode);
            }

            return MapToResponse(
                instrument,
                scrapInstrument,
                plan);
        }

        // Create a new calibration record for an active instrument.
        public async Task<CalibrationPlanResponseDto> CreateAsync(
            string plantCode,
            CalibrationPlanCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(plantCode))
                throw new Exception("Plant code is required.");

            plantCode = plantCode.Trim();

            ValidateRequest(dto);

            var srNo = dto.SrNo.Trim();

            var instrument = await _repository.GetInstrumentBySrNoAsync(
                plantCode,
                srNo);

            if (instrument == null)
                throw new Exception("Active instrument not found.");

            string certificatePath = string.Empty;

            try
            {
                certificatePath = await SaveCertificateAsync(
                    dto.CertificateFile!);

                var plan = new CalibrationPlan
                {
                    // Preserve generated global instrument identity.
                    IdCode = instrument.IdCode,

                    PlantCode = instrument.PlantCode,
                    SrNo = instrument.SrNo,

                    CalibrationDate =
                        dto.CalibrationDate!.Value.Date,

                    CalibrationType =
                        NormalizeCalibrationType(dto.CalibrationType),

                    CalibrationAgency =
                        dto.CalibrationAgency!.Trim(),

                    CertificateNo =
                        dto.CertificateNo!.Trim(),

                    CalibrationResult =
                        NormalizeCalibrationResult(dto.CalibrationResult),

                    CalibrationCost = dto.CalibrationCost ?? 0,

                    NextDueDate =
                        dto.NextDueDate!.Value.Date,

                    Remarks = dto.Remarks?.Trim(),

                    CertificatePath = certificatePath,

                    CreatedAt = DateTime.Today
                };

                await _repository.AddAsync(plan);
                await _repository.SaveChangesAsync();

                return MapToResponse(
                    instrument,
                    null,
                    plan);
            }
            catch
            {
                // Remove uploaded PDF if database save fails.
                if (!string.IsNullOrWhiteSpace(certificatePath))
                    DeleteCertificate(certificatePath);

                throw;
            }
        }

        // Validate new calibration request.
        private static void ValidateRequest(
            CalibrationPlanCreateDto dto)
        {
            if (dto == null)
                throw new Exception("Calibration request is required.");

            if (string.IsNullOrWhiteSpace(dto.SrNo))
                throw new Exception("Please select a valid instrument.");

            if (!dto.CalibrationDate.HasValue)
                throw new Exception("Please select calibration date.");

            if (!dto.NextDueDate.HasValue)
                throw new Exception("Please select next due date.");

            if (dto.NextDueDate.Value.Date <=
                dto.CalibrationDate.Value.Date)
            {
                throw new Exception(
                    "Next due date must be after calibration date.");
            }

            var calibrationType =
                NormalizeCalibrationType(dto.CalibrationType);

            if (calibrationType != "Internal" &&
                calibrationType != "External")
            {
                throw new Exception("Invalid calibration type.");
            }

            var calibrationResult =
                NormalizeCalibrationResult(dto.CalibrationResult);

            if (calibrationResult != "OK" &&
                calibrationResult != "Rejected")
            {
                throw new Exception("Invalid calibration result.");
            }

            if (string.IsNullOrWhiteSpace(dto.CalibrationAgency))
                throw new Exception("Calibration agency is required.");

            if (string.IsNullOrWhiteSpace(dto.CertificateNo))
                throw new Exception("Certificate number is required.");

            if (dto.CalibrationCost < 0)
                throw new Exception("Calibration cost cannot be negative.");

            if (dto.CertificateFile == null ||
                dto.CertificateFile.Length == 0)
            {
                throw new Exception(
                    "Calibration PDF certificate is required.");
            }

            if (!Path.GetExtension(dto.CertificateFile.FileName)
                .Equals(".pdf", StringComparison.OrdinalIgnoreCase))
            {
                throw new Exception("Only PDF certificates are allowed.");
            }

            if (dto.CertificateFile.Length > 10 * 1024 * 1024)
                throw new Exception("PDF size cannot exceed 10 MB.");
        }

        // Normalize calibration type.
        private static string NormalizeCalibrationType(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return "External";

            var normalized = value.Trim();

            if (normalized.Equals(
                "Internal",
                StringComparison.OrdinalIgnoreCase))
            {
                return "Internal";
            }

            if (normalized.Equals(
                "External",
                StringComparison.OrdinalIgnoreCase))
            {
                return "External";
            }

            return normalized;
        }

        // Normalize calibration result.
        private static string NormalizeCalibrationResult(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return "OK";

            var normalized = value.Trim();

            if (normalized.Equals(
                "OK",
                StringComparison.OrdinalIgnoreCase))
            {
                return "OK";
            }

            if (normalized.Equals(
                "Rejected",
                StringComparison.OrdinalIgnoreCase))
            {
                return "Rejected";
            }

            return normalized;
        }

        // Save certificate PDF.
        private async Task<string> SaveCertificateAsync(
            IFormFile certificateFile)
        {
            var webRootPath = _environment.WebRootPath;

            if (string.IsNullOrWhiteSpace(webRootPath))
            {
                webRootPath = Path.Combine(
                    _environment.ContentRootPath,
                    "wwwroot");
            }

            var folderPath = Path.Combine(
                webRootPath,
                "uploads",
                "calibration-certificates");

            Directory.CreateDirectory(folderPath);

            var fileName = $"{Guid.NewGuid():N}.pdf";
            var fullPath = Path.Combine(folderPath, fileName);

            await using (var stream = new FileStream(
                fullPath,
                FileMode.Create,
                FileAccess.Write,
                FileShare.None))
            {
                await certificateFile.CopyToAsync(stream);
            }

            if (!File.Exists(fullPath))
            {
                throw new Exception(
                    "Calibration certificate could not be saved.");
            }

            return $"/uploads/calibration-certificates/{fileName}";
        }

        // Delete an uploaded certificate.
        private void DeleteCertificate(string certificatePath)
        {
            var webRootPath = _environment.WebRootPath;

            if (string.IsNullOrWhiteSpace(webRootPath))
            {
                webRootPath = Path.Combine(
                    _environment.ContentRootPath,
                    "wwwroot");
            }

            var fileName = Path.GetFileName(certificatePath);

            var fullPath = Path.Combine(
                webRootPath,
                "uploads",
                "calibration-certificates",
                fileName);

            if (File.Exists(fullPath))
                File.Delete(fullPath);
        }

        // Map active/scrapped instrument and calibration record.
        private static CalibrationPlanResponseDto MapToResponse(
            Instrument? instrument,
            InstrumentScrap? scrapInstrument,
            CalibrationPlan? plan)
        {
            string status;

            if (plan == null)
            {
                status = "Due";
            }
            else if (string.Equals(
                plan.CalibrationResult,
                "Rejected",
                StringComparison.OrdinalIgnoreCase))
            {
                status = "Rejected";
            }
            else
            {
                status = "Calibrated";
            }

            // Prefer active instrument details.
            // If unavailable, use scrapped instrument details.
            var description =
                instrument?.Description ??
                scrapInstrument?.Description ??
                "Instrument details unavailable";

            var make =
                instrument?.Make ??
                scrapInstrument?.Make ??
                "";

            var location =
                instrument?.Location ??
                scrapInstrument?.Location ??
                "";

            var frequency =
                instrument?.CalibrationFrequency ??
                scrapInstrument?.CalibrationFrequency;

            return new CalibrationPlanResponseDto
            {
                CalibrationPlanId = plan?.CalibrationPlanId ?? 0,

                // Historical identity comes from CalibrationPlan.
                PlantCode =
                    plan?.PlantCode ??
                    instrument?.PlantCode ??
                    scrapInstrument?.PlantCode ??
                    "",

                InstrumentCode =
                    plan?.IdCode ??
                    instrument?.IdCode ??
                    scrapInstrument?.IdCode ??
                    "",

                SrNo =
                    plan?.SrNo ??
                    instrument?.SrNo ??
                    scrapInstrument?.SrNo ??
                    "",

                Description = description,

                MakeType = make,

                Location = location,

                Frequency = frequency,

                Status = status,

                LastCalibration = plan?.CalibrationDate,

                DueDate = plan?.NextDueDate,

                CalibrationDate = plan?.CalibrationDate,

                CalibrationType = plan?.CalibrationType,

                CalibrationAgency = plan?.CalibrationAgency,

                CertificateNo = plan?.CertificateNo,

                CalibrationResult = plan?.CalibrationResult,

                CalibrationCost = plan?.CalibrationCost,

                NextDueDate = plan?.NextDueDate,

                Remarks = plan?.Remarks,

                CertificatePath = plan?.CertificatePath
            };
        }

        // Update an existing calibration record.
        public async Task<CalibrationPlanResponseDto?> UpdateAsync(
            int id,
            string plantCode,
            CalibrationPlanUpdateDto dto)
        {
            if (string.IsNullOrWhiteSpace(plantCode))
                throw new Exception("Plant code is required.");

            if (dto == null)
                throw new Exception("Calibration update request is required.");

            plantCode = plantCode.Trim();

            // 1. Get existing calibration record.
            var existingPlan = await _repository.GetByIdAsync(id);

            if (existingPlan == null ||
                !string.Equals(
                    existingPlan.PlantCode,
                    plantCode,
                    StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            // 2. Validate request.
            if (dto.CalibrationDate == default)
                throw new Exception("Please select calibration date.");

            if (dto.NextDueDate == default)
                throw new Exception("Please select next due date.");

            if (dto.NextDueDate.Date <= dto.CalibrationDate.Date)
            {
                throw new Exception(
                    "Next due date must be after calibration date.");
            }

            if (string.IsNullOrWhiteSpace(dto.CalibrationAgency))
                throw new Exception("Calibration agency is required.");

            if (string.IsNullOrWhiteSpace(dto.CertificateNo))
                throw new Exception("Certificate number is required.");

            if (dto.CalibrationCost < 0)
                throw new Exception("Calibration cost cannot be negative.");

            var calibrationType =
                NormalizeCalibrationType(dto.CalibrationType);

            if (calibrationType != "Internal" &&
                calibrationType != "External")
            {
                throw new Exception("Invalid calibration type.");
            }

            var calibrationResult =
                NormalizeCalibrationResult(dto.CalibrationResult);

            if (calibrationResult != "OK" &&
                calibrationResult != "Rejected")
            {
                throw new Exception("Invalid calibration result.");
            }

            // 3. Check whether Calibration Date has changed.
            bool isDateChanged =
                existingPlan.CalibrationDate.Date !=
                dto.CalibrationDate.Date;

            // 4. Validate PDF only if a new file is provided.
            if (dto.CertificateFile != null)
            {
                if (dto.CertificateFile.Length == 0)
                    throw new Exception("Uploaded PDF is empty.");

                if (!Path.GetExtension(dto.CertificateFile.FileName)
                    .Equals(".pdf", StringComparison.OrdinalIgnoreCase))
                {
                    throw new Exception("Only PDF certificates are allowed.");
                }

                if (dto.CertificateFile.Length > 10 * 1024 * 1024)
                    throw new Exception("PDF size cannot exceed 10 MB.");
            }

            // Instrument may not exist in active table after scrap.
            var instrument = await _repository.GetInstrumentBySrNoAsync(
                existingPlan.PlantCode,
                existingPlan.SrNo);

            InstrumentScrap? scrapInstrument = null;

            if (instrument == null)
            {
                scrapInstrument =
                    await _repository.GetScrappedInstrumentByIdCodeAsync(
                        existingPlan.IdCode);
            }

            string? newCertificatePath = null;
            string? oldCertificatePath = null;

            try
            {
                // CASE 1: Calibration Date changed.
                // Create a new calibration history record.
                if (isDateChanged)
                {
                    // Upload a new PDF only when the user selects one.
                    if (dto.CertificateFile != null)
                    {
                        newCertificatePath =
                            await SaveCertificateAsync(dto.CertificateFile);
                    }

                    // Otherwise retain the existing certificate path.
                    var certificatePath =
                        !string.IsNullOrWhiteSpace(newCertificatePath)
                            ? newCertificatePath
                            : existingPlan.CertificatePath;

                    // Require a certificate only when neither exists.
                    if (string.IsNullOrWhiteSpace(certificatePath))
                    {
                        throw new Exception(
                            "Please upload the calibration certificate.");
                    }

                    var newPlan = new CalibrationPlan
                    {
                        IdCode = existingPlan.IdCode,
                        PlantCode = existingPlan.PlantCode,
                        SrNo = existingPlan.SrNo,

                        CalibrationDate = dto.CalibrationDate.Date,
                        NextDueDate = dto.NextDueDate.Date,

                        CalibrationType = calibrationType,
                        CalibrationAgency = dto.CalibrationAgency.Trim(),
                        CertificateNo = dto.CertificateNo.Trim(),
                        CalibrationResult = calibrationResult,
                        CalibrationCost = dto.CalibrationCost,

                        Remarks = dto.Remarks?.Trim(),

                        CertificatePath = certificatePath,

                        CreatedAt = DateTime.Today
                    };

                    await _repository.AddAsync(newPlan);
                    await _repository.SaveChangesAsync();

                    return MapToResponse(
                        instrument,
                        scrapInstrument,
                        newPlan);
                }
                // CASE 2: Calibration Date is unchanged.
                // Update the existing calibration record.
                if (dto.CertificateFile != null)
                {
                    newCertificatePath =
                        await SaveCertificateAsync(dto.CertificateFile);

                    oldCertificatePath = existingPlan.CertificatePath;

                    existingPlan.CertificatePath = newCertificatePath;
                }

                existingPlan.CalibrationDate = dto.CalibrationDate.Date;
                existingPlan.NextDueDate = dto.NextDueDate.Date;

                existingPlan.CalibrationType = calibrationType;
                existingPlan.CalibrationAgency =
                    dto.CalibrationAgency.Trim();

                existingPlan.CertificateNo = dto.CertificateNo.Trim();
                existingPlan.CalibrationResult = calibrationResult;
                existingPlan.CalibrationCost = dto.CalibrationCost;

                existingPlan.Remarks = dto.Remarks?.Trim();

                // Do not change existingPlan.IdCode.
                await _repository.SaveChangesAsync();

                // Delete old PDF only after successful database update.
                if (!string.IsNullOrWhiteSpace(oldCertificatePath))
                    DeleteCertificate(oldCertificatePath);

                return MapToResponse(
                    instrument,
                    scrapInstrument,
                    existingPlan);
            }
            catch
            {
                // Delete only the newly uploaded PDF if operation fails.
                if (!string.IsNullOrWhiteSpace(newCertificatePath))
                    DeleteCertificate(newCertificatePath);

                throw;
            }
        }
    }
}
