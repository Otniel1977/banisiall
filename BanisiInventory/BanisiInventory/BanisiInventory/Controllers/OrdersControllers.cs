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
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<OrdersController> _logger;

        public OrdersController(AppDbContext context, ILogger<OrdersController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener todas las órdenes del usuario autenticado
        /// </summary>
        /// <param name="page">Número de página</param>
        /// <param name="pageSize">Tamaño de página</param>
        /// <returns>Lista de órdenes paginada</returns>
        [HttpGet]
        public async Task<ActionResult<ApiResponse<object>>> GetOrders(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var query = _context.Orders
                    .Include(o => o.OrderItems)
                        .ThenInclude(oi => oi.Product)
                    .Where(o => o.UserId == userId);

                var totalItems = await query.CountAsync();
                var totalPages = (int)Math.Ceiling((double)totalItems / pageSize);

                var orders = await query
                    .OrderByDescending(o => o.OrderDate)
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .Select(o => new
                    {
                        Id = o.Id,
                        OrderNumber = o.OrderNumber,
                        Status = o.Status,
                        Total = o.Total,
                        OrderDate = o.OrderDate,
                        ShippedDate = o.ShippedDate,
                        DeliveredDate = o.DeliveredDate,
                        ItemCount = o.OrderItems.Count,
                        Items = o.OrderItems.Select(oi => new
                        {
                            Id = oi.Id,
                            ProductId = oi.ProductId,
                            ProductName = oi.Product.Name,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            TotalPrice = oi.TotalPrice
                        }).ToList()
                    })
                    .ToListAsync();

                var result = new
                {
                    Orders = orders,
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

                return Ok(ApiResponse<object>.SuccessResult(result, "Órdenes obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo órdenes para usuario {UserId}", GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener una orden específica por ID
        /// </summary>
        /// <param name="id">ID de la orden</param>
        /// <returns>Detalles de la orden</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponse<object>>> GetOrder(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var order = await _context.Orders
                    .Include(o => o.OrderItems)
                        .ThenInclude(oi => oi.Product)
                    .Where(o => o.Id == id && o.UserId == userId)
                    .Select(o => new
                    {
                        Id = o.Id,
                        OrderNumber = o.OrderNumber,
                        Status = o.Status,
                        Total = o.Total,
                        OrderDate = o.OrderDate,
                        ShippedDate = o.ShippedDate,
                        DeliveredDate = o.DeliveredDate,
                        ShippingAddress = o.ShippingAddress,
                        Notes = o.Notes,
                        Items = o.OrderItems.Select(oi => new
                        {
                            Id = oi.Id,
                            ProductId = oi.ProductId,
                            ProductName = oi.Product.Name,
                            ProductSKU = oi.Product.SKU,
                            ProductImageUrl = oi.Product.ImageUrl,
                            SupplierId = oi.SupplierId,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            TotalPrice = oi.TotalPrice
                        }).ToList()
                    })
                    .FirstOrDefaultAsync();

                if (order == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Orden no encontrada"));
                }

                return Ok(ApiResponse<object>.SuccessResult(order, "Orden obtenida exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo orden {OrderId} para usuario {UserId}", id, GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Crear una nueva orden
        /// </summary>
        /// <param name="request">Datos de la orden</param>
        /// <returns>Orden creada</returns>
        [HttpPost]
        public async Task<ActionResult<ApiResponse<object>>> CreateOrder([FromBody] CreateOrderRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                if (!request.Items.Any())
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("La orden debe tener al menos un producto"));
                }

                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    // Generar número de orden único
                    var orderNumber = await GenerateOrderNumber();

                    var order = new Order
                    {
                        UserId = userId.Value,
                        OrderNumber = orderNumber,
                        Status = "Pending",
                        OrderDate = DateTime.UtcNow,
                        ShippingAddress = request.ShippingAddress,
                        Notes = request.Notes,
                        Total = 0 // Se calculará después
                    };

                    _context.Orders.Add(order);
                    await _context.SaveChangesAsync();

                    decimal totalAmount = 0;
                    var orderItems = new List<OrderItem>();

                    // Procesar cada item de la orden
                    foreach (var item in request.Items)
                    {
                        // Verificar disponibilidad del producto con el proveedor específico
                        var productSupplier = await _context.ProductSuppliers
                            .Include(ps => ps.Product)
                            .FirstOrDefaultAsync(ps => ps.ProductId == item.ProductId &&
                                                     ps.SupplierId == item.SupplierId &&
                                                     ps.IsActive);

                        if (productSupplier == null)
                        {
                            await transaction.RollbackAsync();
                            return BadRequest(ApiResponse<object>.ErrorResult($"Producto con ID {item.ProductId} no disponible con el proveedor especificado"));
                        }

                        if (productSupplier.Stock < item.Quantity)
                        {
                            await transaction.RollbackAsync();
                            return BadRequest(ApiResponse<object>.ErrorResult($"Stock insuficiente para {productSupplier.Product.Name}. Disponible: {productSupplier.Stock}, Solicitado: {item.Quantity}"));
                        }

                        // Crear item de orden
                        var orderItem = new OrderItem
                        {
                            OrderId = order.Id,
                            ProductId = item.ProductId,
                            SupplierId = item.SupplierId,
                            Quantity = item.Quantity,
                            UnitPrice = productSupplier.Price,
                            TotalPrice = productSupplier.Price * item.Quantity
                        };

                        orderItems.Add(orderItem);
                        totalAmount += orderItem.TotalPrice;

                        // Actualizar stock
                        productSupplier.Stock -= item.Quantity;
                        productSupplier.LastUpdated = DateTime.UtcNow;
                    }

                    // Agregar items a la orden
                    _context.OrderItems.AddRange(orderItems);

                    // Actualizar total de la orden
                    order.Total = totalAmount;

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    // Cargar la orden completa para la respuesta
                    var createdOrder = await _context.Orders
                        .Include(o => o.OrderItems)
                            .ThenInclude(oi => oi.Product)
                        .Where(o => o.Id == order.Id)
                        .Select(o => new
                        {
                            Id = o.Id,
                            OrderNumber = o.OrderNumber,
                            Status = o.Status,
                            Total = o.Total,
                            OrderDate = o.OrderDate,
                            ItemCount = o.OrderItems.Count,
                            Items = o.OrderItems.Select(oi => new
                            {
                                ProductName = oi.Product.Name,
                                Quantity = oi.Quantity,
                                UnitPrice = oi.UnitPrice,
                                TotalPrice = oi.TotalPrice
                            }).ToList()
                        })
                        .FirstAsync();

                    _logger.LogInformation("Orden {OrderNumber} creada exitosamente para usuario {UserId} con total {Total}", orderNumber, userId, totalAmount);
                    return CreatedAtAction(nameof(GetOrder), new { id = order.Id },
                        ApiResponse<object>.SuccessResult(createdOrder, "Orden creada exitosamente"));
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creando orden para usuario {UserId}", GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Cancelar una orden (solo si está en estado Pending)
        /// </summary>
        /// <param name="id">ID de la orden</param>
        /// <returns>Confirmación de cancelación</returns>
        [HttpPut("{id}/cancel")]
        public async Task<ActionResult<ApiResponse<object>>> CancelOrder(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var order = await _context.Orders
                    .Include(o => o.OrderItems)
                    .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);

                if (order == null)
                {
                    return NotFound(ApiResponse<object>.ErrorResult("Orden no encontrada"));
                }

                if (order.Status != "Pending")
                {
                    return BadRequest(ApiResponse<object>.ErrorResult("Solo se pueden cancelar órdenes en estado 'Pending'"));
                }

                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    // Restaurar stock
                    foreach (var item in order.OrderItems)
                    {
                        var productSupplier = await _context.ProductSuppliers
                            .FirstOrDefaultAsync(ps => ps.ProductId == item.ProductId && ps.SupplierId == item.SupplierId);

                        if (productSupplier != null)
                        {
                            productSupplier.Stock += item.Quantity;
                            productSupplier.LastUpdated = DateTime.UtcNow;
                        }
                    }

                    // Cambiar estado de la orden
                    order.Status = "Cancelled";

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    _logger.LogInformation("Orden {OrderNumber} cancelada exitosamente para usuario {UserId}", order.OrderNumber, userId);
                    return Ok(ApiResponse<object>.SuccessResult(null, "Orden cancelada exitosamente"));
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error cancelando orden {OrderId} para usuario {UserId}", id, GetCurrentUserId());
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener estadísticas de órdenes del usuario
        /// </summary>
        /// <returns>Estadísticas de órdenes</returns>
        [HttpGet("stats")]
        public async Task<ActionResult<ApiResponse<object>>> GetOrderStats()
        {
            try
            {
                var userId = GetCurrentUserId();
                if (userId == null)
                {
                    return Unauthorized(ApiResponse<object>.ErrorResult("Usuario no autenticado"));
                }

                var stats = await _context.Orders
                    .Where(o => o.UserId == userId)
                    .GroupBy(o => 1)
                    .Select(g => new
                    {
                        TotalOrders = g.Count(),
                        TotalSpent = g.Sum(o => o.Total),
                        PendingOrders = g.Count(o => o.Status == "Pending"),
                        CompletedOrders = g.Count(o => o.Status == "Delivered"),
                        CancelledOrders = g.Count(o => o.Status == "Cancelled"),
                        AverageOrderValue = g.Any() ? g.Average(o => o.Total) : 0m,
                        LastOrderDate = g.Any() ? (DateTime?)g.Max(o => o.OrderDate) : null
                    })
                    .FirstOrDefaultAsync();

                // Si no hay datos, crear objeto con valores por defecto
                if (stats == null)
                {
                    var defaultStats = new
                    {
                        TotalOrders = 0,
                        TotalSpent = 0m,
                        PendingOrders = 0,
                        CompletedOrders = 0,
                        CancelledOrders = 0,
                        AverageOrderValue = 0m,
                        LastOrderDate = (DateTime?)null
                    };
                    return Ok(ApiResponse<object>.SuccessResult(defaultStats, "Estadísticas obtenidas exitosamente"));
                }

                return Ok(ApiResponse<object>.SuccessResult(stats, "Estadísticas obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo estadísticas de órdenes para usuario {UserId}", GetCurrentUserId());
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

        private async Task<string> GenerateOrderNumber()
        {
            var date = DateTime.UtcNow;
            var prefix = $"ORD-{date:yyyyMM}";

            var lastOrder = await _context.Orders
                .Where(o => o.OrderNumber.StartsWith(prefix))
                .OrderByDescending(o => o.OrderNumber)
                .Select(o => o.OrderNumber)
                .FirstOrDefaultAsync();

            int sequence = 1;
            if (lastOrder != null)
            {
                var lastSequence = lastOrder.Substring(prefix.Length + 1);
                if (int.TryParse(lastSequence, out int lastSeq))
                {
                    sequence = lastSeq + 1;
                }
            }

            return $"{prefix}-{sequence:D4}";
        }

        #endregion
    }

    // Request DTOs
    public class CreateOrderRequest
    {
        public string ShippingAddress { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public List<CreateOrderItemRequest> Items { get; set; } = new List<CreateOrderItemRequest>();
    }

    public class CreateOrderItemRequest
    {
        public int ProductId { get; set; }
        public int SupplierId { get; set; }
        public int Quantity { get; set; }
    }
}