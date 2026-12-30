
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Collections.Generic;
namespace Calibration_Management_System_Back.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthController> _logger;
        private readonly IWebHostEnvironment _environment;

        public AuthController(
    IConfiguration configuration,
    ILogger<AuthController> logger,
    IWebHostEnvironment environment)
        {
            _configuration = configuration;
            _logger = logger;
            _environment = environment;
        }


        [AllowAnonymous]
        [HttpPost("ExchangeLaunchToken")]
        public IActionResult ExchangeLaunchToken(
            [FromBody] LaunchTokenRequest request)
        {
            try
            {
                if (request == null ||
                    string.IsNullOrWhiteSpace(request.LaunchToken))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Launch token is required."
                    });
                }

                // 1. Validate FMS launch token
                string launchSecret = _configuration["Jwt:LaunchSecretKey"]!;

                var launchKey = Convert.FromBase64String(launchSecret);

                var tokenHandler = new JwtSecurityTokenHandler();

                var validationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(launchKey),
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                };

                var principal = tokenHandler.ValidateToken(
                    request.LaunchToken,
                    validationParameters,
                    out SecurityToken validatedToken
                );

                // 2. Verify token purpose
                string? purpose = principal.FindFirst("purpose")?.Value;

                if (purpose != "calibration-launch")
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid launch token purpose."
                    });
                }

                // 3. Read verified FMS user details
                string? empCode = principal.FindFirst(ClaimTypes.Name)?.Value;
                string? plantCode = principal.FindFirst("plantCode")?.Value;
                string? userName = principal.FindFirst("userName")?.Value;
                string? superAdmin = principal.FindFirst("isSuperAdmin")?.Value;

                if (string.IsNullOrWhiteSpace(empCode) ||
                    string.IsNullOrWhiteSpace(plantCode))
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Invalid user information."
                    });
                }

                bool isSuperAdmin =
                    string.Equals(superAdmin, "True",
                        StringComparison.OrdinalIgnoreCase);

                // 4. Read permissions from verified FMS launch token
                string[] permissionKeys =
                {
            "Calibration",
            "Master",
            "Registration",
            "Add_Calibration",
            "Report",
             "Transfer_Item"
        };

                var permissions = new Dictionary<string, bool>();

                foreach (string key in permissionKeys)
                {
                    permissions[key] =
                        isSuperAdmin ||
                        principal.FindFirst(key)?.Value == "1";
                }

                // 5. Ensure user has Calibration application access
                if (!permissions["Calibration"])
                {
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Calibration access denied."
                    });
                }

                // 6. Generate Calibration's own JWT
                string jwtSecret = _configuration["Jwt:SecretKey"]!;

                var jwtKey = Convert.FromBase64String(jwtSecret);

                var claims = new List<Claim>
        {
            new Claim(ClaimTypes.Name, empCode),
            new Claim("plantCode", plantCode),
            new Claim("userName", userName ?? ""),
            new Claim("isSuperAdmin", isSuperAdmin.ToString()),
            new Claim("module", "Calibration")
        };

                // Add all permissions to Calibration JWT
                foreach (var permission in permissions)
                {
                    claims.Add(new Claim(
                        permission.Key,
                        permission.Value ? "1" : "0"
                    ));
                }

                var credentials = new SigningCredentials(
                    new SymmetricSecurityKey(jwtKey),
                    SecurityAlgorithms.HmacSha256
                );

                var jwt = new JwtSecurityToken(
                    claims: claims,
                    expires: DateTime.UtcNow.AddHours(1),
                    signingCredentials: credentials
                );

                string accessToken = tokenHandler.WriteToken(jwt);

                return Ok(new
                {
                    success = true,
                    accessToken,
                    expiresInSeconds = 3600,
                    user = new
                    {
                        empCode,
                        plantCode,
                        userName,
                        isSuperAdmin
                    },
                    permissions
                });
            }
            catch (SecurityTokenExpiredException ex)
            {
                _logger.LogError(ex, "FMS launch token expired.");

                return Unauthorized(new
                {
                    success = false,
                    message = "FMS launch token expired."
                });
            }
            catch (SecurityTokenInvalidSignatureException ex)
            {
                _logger.LogError(ex, "FMS launch token signature is invalid.");

                return Unauthorized(new
                {
                    success = false,
                    message = "FMS launch token signature is invalid."
                });
            }
            catch (SecurityTokenException ex)
            {
                _logger.LogError(ex, "FMS launch token validation error.");

                return Unauthorized(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [AllowAnonymous]
        [HttpPost("LocalLogin")]
        public IActionResult LocalLogin()
        {
            // Never allow local login in production
            if (!_environment.IsDevelopment())
            {
                return NotFound();
            }

            string jwtSecret = _configuration["Jwt:SecretKey"]!;

            var jwtKey = Convert.FromBase64String(jwtSecret);

            // Development user details
            string empCode = "550";
            string plantCode = "7200";
            string userName = "Local Developer";

            bool isSuperAdmin = true;

            var claims = new[]
            {
        new Claim(ClaimTypes.Name, empCode),
        new Claim("plantCode", plantCode),
        new Claim("userName", userName),
        new Claim("isSuperAdmin", isSuperAdmin.ToString()),
        new Claim("module", "Calibration")
    };

            var credentials = new SigningCredentials(
                new SymmetricSecurityKey(jwtKey),
                SecurityAlgorithms.HmacSha256
            );

            var jwt = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials
            );

            string accessToken =
                new JwtSecurityTokenHandler().WriteToken(jwt);

            return Ok(new
            {
                success = true,
                accessToken,
                expiresInSeconds = 3600,

                user = new
                {
                    empCode,
                    plantCode,
                    userName,
                    isSuperAdmin
                },

                permissions = new Dictionary<string, bool>
    {
        { "Calibration", true },
        { "Master", true },
        { "Registration", true },
        { "Add_Calibration", true },
        { "Report", true },
        { "Transfer_Item", true }
    }
            });
        }
    }

    public class LaunchTokenRequest
    {
        public string LaunchToken { get; set; } = string.Empty;
    }


}
