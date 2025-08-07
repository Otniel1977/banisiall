
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;
using BanisiInventory.Models.Entities;


namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Requiere autenticación para todos los endpoints
    public class WishListController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<WishListController> _logger;

        public WishListController(AppDbContext context, ILogger<WishListController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener la lista de deseos del usuario autenticado
        /// </summary>
        /// <returns>Lista de productos deseados</returns>
        [HttpGet]
        public async Task<ActionResult<ApiResponse<object>>> GetWishList()
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var wishListItems = await _context.WishListItems
                    .Include(w => w.Product)
                        .ThenInclude(p => p.ProductSuppliers)
                            .ThenInclude(ps => ps.Supplier)
                    .Where(w => w.UserId == userId && w.Product.IsActive)
                    .OrderByDescending(w => w.AddedAt)
                    .Select(w => new
                    {
                        Id = w.Id,
                        ProductId = w.ProductId,
                        AddedAt = w.AddedAt,
                        Product = new
                        {
                            Id = w.Product.Id,
                            Name = w.Product.Name,
                            Description = w.Product.Description,
                            SKU = w.Product.SKU,
                            Category = w.Product.Category,
                            Brand = w.Product.Brand,
                            ImageUrl = w.Product.ImageUrl,
                            MinPrice = w.Product.ProductSuppliers.Where(ps => ps.IsActive).Any()
                                ? w.Product.ProductSuppliers.Where(ps => ps.IsActive).Min(ps => ps.Price)
                                : 0,
                            MaxPrice = w.Product.ProductSuppliers.Where(ps => ps.IsActive).Any()
                                ? w.Product.ProductSuppliers.Where(ps => ps.IsActive).Max(ps => ps.Price)
                                : 0,
                            TotalStock = w.Product.ProductSuppliers.Where(ps => ps.IsActive).Sum(ps => ps.Stock),
                            BestPrice = w.Product.ProductSuppliers.Where(ps => ps.IsActive).Any()
                                ? w.Product.ProductSuppliers.Where(ps => ps.IsActive).OrderBy(ps => ps.Price).Select(ps => new
                                {
                                    Price = ps.Price,
                                    SupplierName = ps.Supplier.Name,
                                    Stock = ps.Stock
                                }).FirstOrDefault()
                                : null
                        }
                    })
                    .ToListAsync();

                var result = new
                {
                    WishListItems = wishListItems,
                    Count = wishListItems.Count,
                    TotalValue = wishListItems.Sum(w => w.Product.MinPrice)
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Lista de deseos obtenida exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo lista de deseos para usuario {UserId}", GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Agregar un producto a la lista de deseos
        /// </summary>
        /// <param name="request">Datos del producto a agregar</param>
        /// <returns>Confirmación de agregado</returns>
        [HttpPost]
        public async Task<ActionResult<ApiResponse<object>>> AddToWishList([FromBody] AddToWishListRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                // Verificar que el producto existe y está activo
                var product = await _context.Products.FindAsync(request.ProductId);
                if (product == null || !product.IsActive)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Producto no encontrado"));
                }

                // Verificar si ya está en la lista de deseos
                var existingItem = await _context.WishListItems
                    .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == request.ProductId);

                if (existingItem != null)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El producto ya está en tu lista de deseos"));
                }

                // Agregar a la lista de deseos
                var wishListItem = new WishListItem
                {
                    UserId = userId.Value,
                    ProductId = request.ProductId,
                    AddedAt = DateTime.UtcNow
                };

                _context.WishListItems.Add(wishListItem);
                await _context.SaveChangesAsync();

                var result = new
                {
                    Id = wishListItem.Id,
                    ProductId = wishListItem.ProductId,
                    ProductName = product.Name,
                    AddedAt = wishListItem.AddedAt
                };

                _logger.LogInformation("Producto {ProductName} agregado a lista de deseos para usuario {UserId}", product.Name, userId);
                return CreatedAtAction(nameof(GetWishList),
                    ApiResponse<object>.SuccessResult(result, "Producto agregado a la lista de deseos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error agregando producto {ProductId} a lista de deseos para usuario {UserId}", request.ProductId, GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Eliminar un producto de la lista de deseos
        /// </summary>
        /// <param name="productId">ID del producto a eliminar</param>
        /// <returns>Confirmación de eliminación</returns>
        [HttpDelete("{productId}")]
        public async Task<ActionResult<ApiResponse<object>>> RemoveFromWishList(int productId)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var wishListItem = await _context.WishListItems
                    .Include(w => w.Product)
                    .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == productId);

                if (wishListItem == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Producto no encontrado en la lista de deseos"));
                }

                _context.WishListItems.Remove(wishListItem);
                await _context.SaveChangesAsync();

                _logger.LogInformation("Producto {ProductName} eliminado de lista de deseos para usuario {UserId}", wishListItem.Product.Name, userId);
                return Ok(ApiResponse<object>.SuccessResult(null, "Producto eliminado de la lista de deseos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error eliminando producto {ProductId} de lista de deseos para usuario {UserId}", productId, GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Limpiar toda la lista de deseos
        /// </summary>
        /// <returns>Confirmación de limpieza</returns>
        [HttpDelete]
        public async Task<ActionResult<ApiResponse<object>>> ClearWishList()
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var wishListItems = await _context.WishListItems
                    .Where(w => w.UserId == userId)
                    .ToListAsync();

                if (wishListItems.Any())
                {
                    _context.WishListItems.RemoveRange(wishListItems);
                    await _context.SaveChangesAsync();
                }

                _logger.LogInformation("Lista de deseos limpiada para usuario {UserId}. {Count} productos eliminados", userId, wishListItems.Count);
                return Ok(ApiResponse<object>.SuccessResult(null, $"Lista de deseos limpiada. {wishListItems.Count} productos eliminados"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error limpiando lista de deseos para usuario {UserId}", GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Verificar si un producto está en la lista de deseos
        /// </summary>
        /// <param name="productId">ID del producto</param>
        /// <returns>Estado del producto en la lista</returns>
        [HttpGet("check/{productId}")]
        public async Task<ActionResult<ApiResponse<object>>> CheckWishListStatus(int productId)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var isInWishList = await _context.WishListItems
                    .AnyAsync(w => w.UserId == userId && w.ProductId == productId);

                var result = new
                {
                    ProductId = productId,
                    IsInWishList = isInWishList
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Estado verificado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error verificando estado de producto {ProductId} en lista de deseos para usuario {UserId}", productId, GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        #region Private Methods

        private int? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return null;
            }
            return userId;
        }

        #endregion
    }

    // Request DTOs
    public class AddToWishListRequest
    {
        public int ProductId { get; set; }
    }
}