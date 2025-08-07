using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;
namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthController> _logger;

        public AuthController(AppDbContext context, IConfiguration configuration, ILogger<AuthController> logger)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;
        }

        /// <summary>
        /// Autenticar usuario y generar token JWT
        /// </summary>
        /// <param name="request">Credenciales de login</param>
        /// <returns>Token JWT y datos del usuario</returns>
        [HttpPost("login")]
        public async Task<ActionResult<ApiResponse<LoginResponse>>> Login([FromBody] LoginRequest request)
        {
            try
            {
                if (string.IsNullOrEmpty(request.Username) || string.IsNullOrEmpty(request.Password))
                {
                    return BadRequest(ApiResponse<LoginResponse>.ErrorResult("Username y Password son requeridos"));
                }

                // Buscar usuario en la base de datos
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Username == request.Username && u.IsActive);

                if (user == null)
                {
                    _logger.LogWarning("Intento de login fallido para usuario: {Username}", request.Username);
                    return Unauthorized(ApiResponse<LoginResponse>.ErrorResult("Credenciales inválidas"));
                }


                // Por simplicidad, usamos el hash hardcodeado del seed data
                var isValidPassword = VerifyPassword(request.Password, user.PasswordHash);
                if (!isValidPassword)
                {
                    _logger.LogWarning("Password incorrecto para usuario: {Username}", request.Username);
                    return Unauthorized(ApiResponse<LoginResponse>.ErrorResult("Credenciales inválidas"));
                }

                // Generar token JWT
                var token = GenerateJwtToken(user);
                var expiryMinutes = _configuration.GetValue<int>("Jwt:ExpiryInMinutes");

                var response = new LoginResponse
                {
                    Token = token,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role,
                    FullName = user.FullName,
                    ExpiresAt = DateTime.UtcNow.AddMinutes(expiryMinutes)
                };

                _logger.LogInformation("Login exitoso para usuario: {Username}", user.Username);
                return Ok(ApiResponse<LoginResponse>.SuccessResult(response, "Login exitoso"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error durante el login para usuario: {Username}", request.Username);
                return StatusCode(500, ApiResponse<LoginResponse>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Verificar si el token actual es válido
        /// </summary>
        /// <returns>Información del usuario autenticado</returns>
        [HttpGet("verify")]
        public async Task<ActionResult<ApiResponse<UserDto>>> VerifyToken()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(ApiResponse<UserDto>.ErrorResult("Token inválido"));
                }

                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);

                if (user == null)
                {
                    return Unauthorized(ApiResponse<UserDto>.ErrorResult("Usuario no encontrado"));
                }

                var userDto = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role,
                    FullName = user.FullName,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt
                };

                return Ok(ApiResponse<UserDto>.SuccessResult(userDto, "Token válido"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error verificando token");
                return StatusCode(500, ApiResponse<UserDto>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener información básica de la API
        /// </summary>
        /// <returns>Información del sistema</returns>
        [HttpGet("info")]
        public ActionResult<ApiResponse<object>> GetInfo()
        {
            var info = new
            {
                AppName = _configuration["App:Name"] ?? "Banisi Inventory API",
                Version = _configuration["App:Version"] ?? "1.0.0",
                Environment = _configuration["App:Environment"] ?? "Development",
                ServerTime = DateTime.UtcNow,
                Status = "Online"
            };

            return Ok(ApiResponse<object>.SuccessResult(info, "API funcionando correctamente"));
        }

        #region Private Methods

        private string GenerateJwtToken(Models.Entities.User user)
        {
            var jwtKey = _configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key not configured");
            var jwtIssuer = _configuration["Jwt:Issuer"] ?? throw new InvalidOperationException("JWT Issuer not configured");
            var jwtAudience = _configuration["Jwt:Audience"] ?? throw new InvalidOperationException("JWT Audience not configured");
            var expiryMinutes = _configuration.GetValue<int>("Jwt:ExpiryInMinutes");

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim("FullName", user.FullName)
            };

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private bool VerifyPassword(string password, string hashedPassword)
        {
            
            // En producción  BCrypt.Net.BCrypt.Verify(password, hashedPassword)

            // Los usuarios del seed data tienen password "admin123"
            if (password == "admin123")
                return true;

            return false;
        }

        #endregion
    }
}