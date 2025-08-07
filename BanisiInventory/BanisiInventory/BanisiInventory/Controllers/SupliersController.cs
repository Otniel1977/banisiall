using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;


namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SuppliersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<SuppliersController> _logger;

        public SuppliersController(AppDbContext context, ILogger<SuppliersController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener todos los proveedores
        /// </summary>
        /// <returns>Lista de proveedores</returns>
        [HttpGet]
        public async Task<ActionResult<ApiResponse<object>>> GetSuppliers()
        {
            try
            {
                var suppliers = await _context.Suppliers
                    .Where(s => s.IsActive)
                    .Select(s => new
                    {
                        Id = s.Id,
                        Name = s.Name,
                        ContactName = s.ContactName,
                        Email = s.Email,
                        Phone = s.Phone,
                        Address = s.Address,
                        IsActive = s.IsActive,
                        ProductCount = s.ProductSuppliers.Count(ps => ps.IsActive)
                    })
                    .OrderBy(s => s.Name)
                    .ToListAsync();

                var result = new
                {
                    Suppliers = suppliers,
                    Count = suppliers.Count
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Proveedores obtenidos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo proveedores");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener un proveedor por ID
        /// </summary>
        /// <param name="id">ID del proveedor</param>
        /// <returns>Detalles del proveedor</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> GetSupplier(int id)
        {
            try
            {
                var supplier = await _context.Suppliers
                    .Include(s => s.ProductSuppliers)
                        .ThenInclude(ps => ps.Product)
                    .Where(s => s.Id == id && s.IsActive)
                    .Select(s => new
                    {
                        Id = s.Id,
                        Name = s.Name,
                        ContactName = s.ContactName,
                        Email = s.Email,
                        Phone = s.Phone,
                        Address = s.Address,
                        IsActive = s.IsActive,
                        Products = s.ProductSuppliers.Where(ps => ps.IsActive && ps.Product.IsActive).Select(ps => new
                        {
                            ProductId = ps.ProductId,
                            ProductName = ps.Product.Name,
                            Price = ps.Price,
                            Stock = ps.Stock,
                            LotNumber = ps.LotNumber
                        }).ToList(),
                        ProductCount = s.ProductSuppliers.Count(ps => ps.IsActive)
                    })
                    .FirstOrDefaultAsync();

                if (supplier == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Proveedor no encontrado"));
                }

                return Ok(ApiResponse<object>.SuccessResult(supplier, "Proveedor obtenido exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo proveedor con ID {SupplierId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener productos de un proveedor específico
        /// </summary>
        /// <param name="id">ID del proveedor</param>
        /// <returns>Lista de productos del proveedor</returns>
        [HttpGet("{id}/products")]
        public async Task<ActionResult<ApiResponse<object>>> GetSupplierProducts(int id)
        {
            try
            {
                var supplierExists = await _context.Suppliers.AnyAsync(s => s.Id == id && s.IsActive);
                if (!supplierExists)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Proveedor no encontrado"));
                }

                var products = await _context.ProductSuppliers
                    .Include(ps => ps.Product)
                    .Include(ps => ps.Supplier)
                    .Where(ps => ps.SupplierId == id && ps.IsActive && ps.Product.IsActive)
                    .Select(ps => new
                    {
                        ProductId = ps.ProductId,
                        ProductName = ps.Product.Name,
                        ProductSKU = ps.Product.SKU,
                        ProductCategory = ps.Product.Category,
                        Price = ps.Price,
                        Stock = ps.Stock,
                        LotNumber = ps.LotNumber,
                        MinimumStock = ps.MinimumStock,
                        LastUpdated = ps.LastUpdated
                    })
                    .OrderBy(p => p.ProductName)
                    .ToListAsync();

                var result = new
                {
                    SupplierId = id,
                    Products = products,
                    Count = products.Count
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Productos del proveedor obtenidos exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo productos del proveedor {SupplierId}", id);
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }
    }
}