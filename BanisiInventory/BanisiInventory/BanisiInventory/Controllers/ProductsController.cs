using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;
using BanisiInventory.Models.Entities;

namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(AppDbContext context, ILogger<ProductsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener todos los productos (con filtros opcionales)
        /// </summary>
        /// <param name="search">Búsqueda por nombre o descripción</param>
        /// <param name="category">Filtrar por categoría</param>
        /// <param name="minPrice">Precio mínimo</param>
        /// <param name="maxPrice">Precio máximo</param>
        /// <param name="page">Número de página</param>
        /// <param name="pageSize">Tamaño de página</param>
        /// <returns>Lista de productos paginada</returns>
        [HttpGet]
        public async Task<ActionResult<ApiResponse<object>>> GetProducts(
            [FromQuery] string? search = null,
            [FromQuery] string? category = null,
            [FromQuery] decimal? minPrice = null,
            [FromQuery] decimal? maxPrice = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                var query = _context.Products
                    .Include(p => p.ProductSuppliers)
                        .ThenInclude(ps => ps.Supplier)
                    .Where(p => p.IsActive);

                // Filtros
                if (!string.IsNullOrEmpty(search))
                {
                    query = query.Where(p => p.Name.Contains(search) || p.Description.Contains(search));
                }

                if (!string.IsNullOrEmpty(category))
                {
                    query = query.Where(p => p.Category == category);
                }

                // Para filtros de precio, necesitamos calcular el rango de precios de cada producto
                if (minPrice.HasValue || maxPrice.HasValue)
                {
                    query = query.Where(p => p.ProductSuppliers.Any(ps => ps.IsActive &&
                        (!minPrice.HasValue || ps.Price >= minPrice) &&
                        (!maxPrice.HasValue || ps.Price <= maxPrice)));
                }

                var totalItems = await query.CountAsync();
                var totalPages = (int)Math.Ceiling((double)totalItems / pageSize);

                var products = await query
                    .OrderBy(p => p.Name)
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .Select(p => new
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        SKU = p.SKU,
                        Category = p.Category,
                        Brand = p.Brand,
                        ImageUrl = p.ImageUrl,
                        IsActive = p.IsActive,
                        Suppliers = p.ProductSuppliers.Where(ps => ps.IsActive).Select(ps => new
                        {
                            Id = ps.Id,
                            SupplierId = ps.SupplierId,
                            SupplierName = ps.Supplier.Name,
                            Price = ps.Price,
                            Stock = ps.Stock,
                            LotNumber = ps.LotNumber
                        }).ToList(),
                        MinPrice = p.ProductSuppliers.Where(ps => ps.IsActive).Any()
                            ? p.ProductSuppliers.Where(ps => ps.IsActive).Min(ps => ps.Price)
                            : 0,
                        MaxPrice = p.ProductSuppliers.Where(ps => ps.IsActive).Any()
                            ? p.ProductSuppliers.Where(ps => ps.IsActive).Max(ps => ps.Price)
                            : 0,
                        TotalStock = p.ProductSuppliers.Where(ps => ps.IsActive).Sum(ps => ps.Stock)
                    })
                    .ToListAsync();

                var result = new
                {
                    Products = products,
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

                return Ok(ApiResponse<object>.SuccessResult(result, "Productos obtenidos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo productos");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener un producto por ID
        /// </summary>
        /// <param name="id">ID del producto</param>
        /// <returns>Detalles del producto</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> GetProduct(int id)
        {
            try
            {
                var product = await _context.Products
                    .Include(p => p.ProductSuppliers)
                        .ThenInclude(ps => ps.Supplier)
                    .Where(p => p.Id == id && p.IsActive)
                    .Select(p => new
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        SKU = p.SKU,
                        Category = p.Category,
                        Brand = p.Brand,
                        ImageUrl = p.ImageUrl,
                        IsActive = p.IsActive,
                        CreatedAt = p.CreatedAt,
                        UpdatedAt = p.UpdatedAt,
                        Suppliers = p.ProductSuppliers.Where(ps => ps.IsActive).Select(ps => new
                        {
                            Id = ps.Id,
                            SupplierId = ps.SupplierId,
                            SupplierName = ps.Supplier.Name,
                            Price = ps.Price,
                            Stock = ps.Stock,
                            LotNumber = ps.LotNumber,
                            MinimumStock = ps.MinimumStock,
                            LastUpdated = ps.LastUpdated
                        }).ToList(),
                        MinPrice = p.ProductSuppliers.Where(ps => ps.IsActive).Any()
                            ? p.ProductSuppliers.Where(ps => ps.IsActive).Min(ps => ps.Price)
                            : 0,
                        MaxPrice = p.ProductSuppliers.Where(ps => ps.IsActive).Any()
                            ? p.ProductSuppliers.Where(ps => ps.IsActive).Max(ps => ps.Price)
                            : 0,
                        TotalStock = p.ProductSuppliers.Where(ps => ps.IsActive).Sum(ps => ps.Stock)
                    })
                    .FirstOrDefaultAsync();

                if (product == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Producto no encontrado"));
                }

                return Ok(ApiResponse<object>.SuccessResult(product, "Producto obtenido exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo producto con ID {ProductId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Crear un nuevo producto (Solo Administradores)
        /// </summary>
        /// <param name="request">Datos del producto</param>
        /// <returns>Producto creado</returns>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<object>>> CreateProduct([FromBody] CreateProductRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                    return BadRequest(ApiResponse<object>.ErrorResult("Datos inválidos", errors));
                }

                // Verificar si el SKU ya existe
                var existingSku = await _context.Products.AnyAsync(p => p.SKU == request.SKU);
                if (existingSku)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El SKU ya existe"));
                }

                var product = new Product
                {
                    Name = request.Name,
                    Description = request.Description,
                    SKU = request.SKU,
                    Category = request.Category,
                    Brand = request.Brand,
                    ImageUrl = request.ImageUrl,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                var result = new
                {
                    Id = product.Id,
                    Name = product.Name,
                    Description = product.Description,
                    SKU = product.SKU,
                    Category = product.Category,
                    Brand = product.Brand,
                    ImageUrl = product.ImageUrl,
                    IsActive = product.IsActive,
                    CreatedAt = product.CreatedAt
                };

                _logger.LogInformation("Producto creado exitosamente: {ProductName} (ID: {ProductId})", product.Name, product.Id);
                return CreatedAtAction(nameof(GetProduct), new { id = product.Id },
                    ApiResponse<object>.SuccessResult(result, "Producto creado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creando producto");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Actualizar un producto existente (Solo Administradores)
        /// </summary>
        /// <param name="id">ID del producto</param>
        /// <param name="request">Datos actualizados del producto</param>
        /// <returns>Producto actualizado</returns>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<object>>> UpdateProduct(int id, [FromBody] UpdateProductRequest request)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                    return BadRequest(ApiResponse<object>.ErrorResult("Datos inválidos", errors));
                }

                var product = await _context.Products.FindAsync(id);
                if (product == null || !product.IsActive)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Producto no encontrado"));
                }

                // Verificar si el SKU ya existe en otro producto
                var existingSku = await _context.Products
                    .AnyAsync(p => p.SKU == request.SKU && p.Id != id);
                if (existingSku)
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El SKU ya existe en otro producto"));
                }

                product.Name = request.Name;
                product.Description = request.Description;
                product.SKU = request.SKU;
                product.Category = request.Category;
                product.Brand = request.Brand;
                product.ImageUrl = request.ImageUrl;
                product.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var result = new
                {
                    Id = product.Id,
                    Name = product.Name,
                    Description = product.Description,
                    SKU = product.SKU,
                    Category = product.Category,
                    Brand = product.Brand,
                    ImageUrl = product.ImageUrl,
                    IsActive = product.IsActive,
                    UpdatedAt = product.UpdatedAt
                };

                _logger.LogInformation("Producto actualizado exitosamente: {ProductName} (ID: {ProductId})", product.Name, product.Id);
                return Ok(ApiResponse<object>.SuccessResult(result, "Producto actualizado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error actualizando producto con ID {ProductId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Eliminar un producto (Soft delete - Solo Administradores)
        /// </summary>
        /// <param name="id">ID del producto</param>
        /// <returns>Confirmación de eliminación</returns>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<object>>> DeleteProduct(int id)
        {
            try
            {
                var product = await _context.Products.FindAsync(id);
                if (product == null || !product.IsActive)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Producto no encontrado"));
                }

                // Soft delete
                product.IsActive = false;
                product.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                _logger.LogInformation("Producto eliminado exitosamente: {ProductName} (ID: {ProductId})", product.Name, product.Id);
                return Ok(ApiResponse<object>.SuccessResult(null, "Producto eliminado exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error eliminando producto con ID {ProductId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener categorías disponibles
        /// </summary>
        /// <returns>Lista de categorías</returns>
        [HttpGet("categories")]
        public async Task<ActionResult<ApiResponse<List<string>>>> GetCategories()
        {
            try
            {
                var categories = await _context.Products
                    .Where(p => p.IsActive && !string.IsNullOrEmpty(p.Category))
                    .Select(p => p.Category)
                    .Distinct()
                    .OrderBy(c => c)
                    .ToListAsync();

                return Ok(ApiResponse<List<string>>.SuccessResult(categories, "Categorías obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo categorías");
                return StatusCode(500, ApiResponse<List<string>>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Búsqueda avanzada de productos
        /// </summary>
        /// <param name="query">Término de búsqueda</param>
        /// <returns>Productos que coinciden con la búsqueda</returns>
        [HttpGet("search")]
        public async Task<ActionResult<ApiResponse<object>>> SearchProducts([FromQuery] string query)
        {
            try
            {
                if (string.IsNullOrEmpty(query))
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("El término de búsqueda es requerido"));
                }

                var products = await _context.Products
                    .Include(p => p.ProductSuppliers)
                        .ThenInclude(ps => ps.Supplier)
                    .Where(p => p.IsActive &&
                        (p.Name.Contains(query) ||
                         p.Description.Contains(query) ||
                         p.SKU.Contains(query) ||
                         p.Category.Contains(query) ||
                         p.Brand.Contains(query)))
                    .Select(p => new
                    {
                        Id = p.Id,
                        Name = p.Name,
                        Description = p.Description,
                        SKU = p.SKU,
                        Category = p.Category,
                        Brand = p.Brand,
                        ImageUrl = p.ImageUrl,
                        MinPrice = p.ProductSuppliers.Where(ps => ps.IsActive).Any()
                            ? p.ProductSuppliers.Where(ps => ps.IsActive).Min(ps => ps.Price)
                            : 0,
                        TotalStock = p.ProductSuppliers.Where(ps => ps.IsActive).Sum(ps => ps.Stock)
                    })
                    .OrderBy(p => p.Name)
                    .ToListAsync();

                var result = new
                {
                    Query = query,
                    Products = products,
                    Count = products.Count
                };

                return Ok(ApiResponse<object>.SuccessResult(result, $"Búsqueda completada. {products.Count} productos encontrados"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error en búsqueda de productos con query: {Query}", query);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }
    }

    // Request DTOs
    public class CreateProductRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string SKU { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
    }

    public class UpdateProductRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string SKU { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
    }
}