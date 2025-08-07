using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;
using BanisiInventory.Models.Entities;

namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")] // Solo administradores
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<UsersController> _logger;

        public UsersController(AppDbContext context, ILogger<UsersController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener todos los usuarios (Solo Administradores)
        /// </summary>
        /// <param name="page">Número de página</param>
        /// <param name="pageSize">Tamaño de página</param>
        /// <returns>Lista de usuarios paginada</returns>
        [HttpGet]
        public async Task<ActionResult<ApiResponse<object>>> GetUsers(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                var query = _context.Users.Where(u => u.IsActive);

                var totalItems = await query.CountAsync();
                var totalPages = (int)Math.Ceiling((double)totalItems / pageSize);

                var users = await query
                    .OrderBy(u => u.Username)
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .Select(u => new
                    {
                        Id = u.Id,
                        Username = u.Username,
                        Email = u.Email,
                        Role = u.Role,
                        FullName = u.FullName,
                        IsActive = u.IsActive,
                        CreatedAt = u.CreatedAt,
                        OrderCount = u.Orders.Count(),
                        TotalSpent = u.Orders.Sum(o => o.Total),
                        WishListCount = u.WishListItems.Count()
                    })
                    .ToListAsync();

                var result = new
                {
                    Users = users,
                    Pagination = new
                    {
                        Page = page,
                        PageSize = pageSize,
                        TotalItems = totalItems,
                        TotalPages = totalPages,
                        HasPrevious = page > 1,
                        HasNext = page < totalPages
                    }
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Usuarios obtenidos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo usuarios");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener un usuario por ID (Solo Administradores)
        /// </summary>
        /// <param name="id">ID del usuario</param>
        /// <returns>Detalles del usuario</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> GetUser(int id)
        {
            try
            {
                var user = await _context.Users
                    .Include(u => u.Orders)
                    .Include(u => u.WishListItems)
                        .ThenInclude(w => w.Product)
                    .Where(u => u.Id == id && u.IsActive)
                    .Select(u => new
                    {
                        Id = u.Id,
                        Username = u.Username,
                        Email = u.Email,
                        Role = u.Role,
                        FullName = u.FullName,
                        IsActive = u.IsActive,
                        CreatedAt = u.CreatedAt,
                        OrderStats = new
                        {
                            TotalOrders = u.Orders.Count(),
                            TotalSpent = u.Orders.Sum(o => o.Total),
                            PendingOrders = u.Orders.Count(o => o.Status == "Pending"),
                            CompletedOrders = u.Orders.Count(o => o.Status == "Delivered"),
                            LastOrderDate = u.Orders.Any() ? (DateTime?)u.Orders.Max(o => o.OrderDate) : null
                        },
                        WishListStats = new
                        {
                            TotalItems = u.WishListItems.Count(),
                            RecentItems = u.WishListItems
                                .OrderByDescending(w => w.AddedAt)
                                .Take(5)
                                .Select(w => new
                                {
                                    ProductId = w.ProductId,
                                    ProductName = w.Product.Name,
                                    AddedAt = w.AddedAt
                                })
                        }
                    })
                    .FirstOrDefaultAsync();

                if (user == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Usuario no encontrado"));
                }

                return Ok(ApiResponse<object>.SuccessResult(user, "Usuario obtenido exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo usuario con ID {UserId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Crear un nuevo usuario (Solo Administradores)
        /// </summary>
        /// <param name="request">Datos del usuario</param>
        /// <returns>Usuario creado</returns>
        [HttpPost]
        public async Task<ActionResult<ApiResponse<object>>> CreateUser([FromBody] CreateUserRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                    return BadRequest(ApiResponse<object>.ErrorResult("Datos inválidos", errors));
                }

                // Verificar si el username ya existe
                var existingUsername = await _context.Users.AnyAsync(u => u.Username == request.Username);
                if (existingUsername)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El nombre de usuario ya existe"));
                }

                // Verificar si el email ya existe
                var existingEmail = await _context.Users.AnyAsync(u => u.Email == request.Email);
                if (existingEmail)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El email ya existe"));
                }

                var user = new User
                {
                    Username = request.Username,
                    Email = request.Email,
                    FullName = request.FullName,
                    Role = request.Role,
                    PasswordHash = "$2a$11$K8GJPAiNp3rqKDtP9Q7T1ORZ8QH4JzT.CyTWJ5K7RpvzQJ4uF8LvO", // admin123 por defecto
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                var result = new
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role,
                    FullName = user.FullName,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt
                };

                _logger.LogInformation("Usuario creado exitosamente: {Username} (ID: {UserId})", user.Username, user.Id);
                return CreatedAtAction(nameof(GetUser), new { id = user.Id },
                    ApiResponse<object>.SuccessResult(result, "Usuario creado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creando usuario");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Actualizar un usuario (Solo Administradores)
        /// </summary>
        /// <param name="id">ID del usuario</param>
        /// <param name="request">Datos actualizados del usuario</param>
        /// <returns>Usuario actualizado</returns>
        [HttpPut("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> UpdateUser(int id, [FromBody] UpdateUserRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                    return BadRequest(ApiResponse<object>.ErrorResult("Datos inválidos", errors));
                }

                var user = await _context.Users.FindAsync(id);
                if (user == null || !user.IsActive)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Usuario no encontrado"));
                }

                // Verificar si el username ya existe en otro usuario
                var existingUsername = await _context.Users
                    .AnyAsync(u => u.Username == request.Username && u.Id != id);
                if (existingUsername)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El nombre de usuario ya existe en otro usuario"));
                }

                // Verificar si el email ya existe en otro usuario
                var existingEmail = await _context.Users
                    .AnyAsync(u => u.Email == request.Email && u.Id != id);
                if (existingEmail)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El email ya existe en otro usuario"));
                }

                user.Username = request.Username;
                user.Email = request.Email;
                user.FullName = request.FullName;
                user.Role = request.Role;

                await _context.SaveChangesAsync();

                var result = new
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role,
                    FullName = user.FullName,
                    IsActive = user.IsActive
                };

                _logger.LogInformation("Usuario actualizado exitosamente: {Username} (ID: {UserId})", user.Username, user.Id);
                return Ok(ApiResponse<object>.SuccessResult(result, "Usuario actualizado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error actualizando usuario con ID {UserId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Desactivar un usuario (Solo Administradores)
        /// </summary>
        /// <param name="id">ID del usuario</param>
        /// <returns>Confirmación de desactivación</returns>
        [HttpPut("{id}/deactivate")]
        public async Task<ActionResult<ApiResponse<object>>> DeactivateUser(int id)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Usuario no encontrado"));
                }

                if (!user.IsActive)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El usuario ya está desactivado"));
                }

                user.IsActive = false;
                await _context.SaveChangesAsync();

                _logger.LogInformation("Usuario desactivado exitosamente: {Username} (ID: {UserId})", user.Username, user.Id);
                return Ok(ApiResponse<object>.SuccessResult(null, "Usuario desactivado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error desactivando usuario con ID {UserId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Reactivar un usuario (Solo Administradores)
        /// </summary>
        /// <param name="id">ID del usuario</param>
        /// <returns>Confirmación de reactivación</returns>
        [HttpPut("{id}/activate")]
        public async Task<ActionResult<ApiResponse<object>>> ActivateUser(int id)
        {
            try
            {
                var user = await _context.Users.FindAsync(id);
                if (user == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Usuario no encontrado"));
                }

                if (user.IsActive)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El usuario ya está activo"));
                }

                user.IsActive = true;
                await _context.SaveChangesAsync();

                _logger.LogInformation("Usuario reactivado exitosamente: {Username} (ID: {UserId})", user.Username, user.Id);
                return Ok(ApiResponse<object>.SuccessResult(null, "Usuario reactivado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error reactivando usuario con ID {UserId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }
    }
}