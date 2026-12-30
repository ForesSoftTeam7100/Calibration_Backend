
using Calibration_Management_System_Back.Data;
using Calibration_Management_System_Back.Interface.IRepository;
using Calibration_Management_System_Back.Interface.IServices;
using Calibration_Management_System_Back.Interfaces.IRepository;
using Calibration_Management_System_Back.Interfaces.IService;
using Calibration_Management_System_Back.Repositories;
using Calibration_Management_System_Back.Repository;
using Calibration_Management_System_Back.Services;

using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

// Create Web Application Builder FIRST
var builder = WebApplication.CreateBuilder(args);

// Read Calibration JWT Secret
var jwtSecret = builder.Configuration["Jwt:SecretKey"];

if (string.IsNullOrWhiteSpace(jwtSecret))
{
    throw new InvalidOperationException(
        "JWT SecretKey is missing from appsettings.json."
    );
}

// Convert Base64 Secret into bytes
var jwtKey = Convert.FromBase64String(jwtSecret);

// Database Connection
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    ));

// FMS Dependency Injection
builder.Services.AddScoped<IFMSRepository, FMSRepository>();
builder.Services.AddScoped<IFMSService, FMSService>();

// Instrument Dependency Injection
builder.Services.AddScoped<IInstrumentRepository, InstrumentRepository>();
builder.Services.AddScoped<IInstrumentService, InstrumentService>();

// Calibration Planning Dependency Injection
builder.Services.AddScoped<
    ICalibrationPlanningRepository,
    CalibrationPlanningRepository>();

builder.Services.AddScoped<
    ICalibrationPlanningService,
    CalibrationPlanningService>();

// Calibration History Dependency Injection
builder.Services.AddScoped<ICalibrationHistoryRepository, CalibrationHistoryRepository>();

builder.Services.AddScoped<ICalibrationHistoryService, CalibrationHistoryService>();

// Master Dependency Injection
builder.Services.AddScoped<IMasterRepository, MasterRepository>();
builder.Services.AddScoped<IMasterService, MasterService>();

// Reports Dependency Injection
builder.Services.AddScoped<IReportsRepository, ReportsRepository>();
builder.Services.AddScoped<IReportsService, ReportsService>();
// Instrument Transfer Dependency Injection
builder.Services.AddScoped<
    IInstrumentTransferRepository,
    InstrumentTransferRepository>();

builder.Services.AddScoped<
    IInstrumentTransferService,
    InstrumentTransferService>();

// JWT Authentication
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,

            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(jwtKey),

            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
       policy.WithOrigins("http://localhost:5173")
       //policy.WithOrigins("http://192.168.20.70:45")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Controllers and Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Build Application
var app = builder.Build();

// Swagger Configuration
// Swagger Configuration
app.UseSwagger();
app.UseSwaggerUI();
// Middleware Configuration
app.UseCors("AllowReactApp");

app.UseStaticFiles();

// Authentication must execute before Authorization
app.UseAuthentication();
app.UseAuthorization();

// Map Controllers
app.MapControllers();

// Run Application
app.Run();
