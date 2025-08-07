using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using BanisiInventory.Data;
using BanisiInventory.Models.DTOs;

namespace BanisiInventory.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StatsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ILogger<StatsController> _logger;

        public StatsController(AppDbContext context, ILogger<StatsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Obtener estadísticas generales del dashboard
        /// </summary>
        /// <returns>Estadísticas del sistema</returns>
        [HttpGet("dashboard")]
        public async Task<ActionResult<ApiResponse<object>>> GetDashboardStats()
        {
            try
            {
                var userRole = GetCurrentUserRole();
                var isAdmin = userRole == "Admin";

                // Estadísticas básicas
                var totalProducts = await _context.Products.CountAsync(p => p.IsActive);
                var totalSuppliers = await _context.Suppliers.CountAsync(s => s.IsActive);
                var totalUsers = isAdmin ? await _context.Users.CountAsync(u => u.IsActive) : 0;

                // Estadísticas de órdenes
                var orderStats = await _context.Orders
                    .GroupBy(o => 1)
                    .Select(g => new
                    {
                        TotalOrders = g.Count(),
                        PendingOrders = g.Count(o => o.Status == "Pending"),
                        CompletedOrders = g.Count(o => o.Status == "Delivered"),
                        TotalRevenue = g.Sum(o => o.Total),
                        AverageOrderValue = g.Average(o => o.Total)
                    })
                    .FirstOrDefaultAsync();

                // Productos con bajo stock
                var lowStockProducts = await _context.ProductSuppliers
                    .Include(ps => ps.Product)
                    .Include(ps => ps.Supplier)
                    .Where(ps => ps.IsActive && ps.Product.IsActive && ps.Stock <= ps.MinimumStock)
                    .Select(ps => new
                    {
                        ProductId = ps.ProductId,
                        ProductName = ps.Product.Name,
                        SupplierName = ps.Supplier.Name,
                        CurrentStock = ps.Stock,
                        MinimumStock = ps.MinimumStock
                    })
                    .Take(10)
                    .ToListAsync();

                // Productos más vendidos (top 5)
                var topProducts = await _context.OrderItems
                    .Include(oi => oi.Product)
                    .Where(oi => oi.Product.IsActive)
                    .GroupBy(oi => new { oi.ProductId, oi.Product.Name })
                    .Select(g => new
                    {
                        ProductId = g.Key.ProductId,
                        ProductName = g.Key.Name,
                        TotalSold = g.Sum(oi => oi.Quantity),
                        TotalRevenue = g.Sum(oi => oi.TotalPrice)
                    })
                    .OrderByDescending(p => p.TotalSold)
                    .Take(5)
                    .ToListAsync();

                // Ventas por mes (últimos 6 meses)
                var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
                var salesByMonth = await _context.Orders
                    .Where(o => o.OrderDate >= sixMonthsAgo)
                    .GroupBy(o => new { Year = o.OrderDate.Year, Month = o.OrderDate.Month })
                    .Select(g => new
                    {
                        Year = g.Key.Year,
                        Month = g.Key.Month,
                        OrderCount = g.Count(),
                        Revenue = g.Sum(o => o.Total)
                    })
                    .OrderBy(s => s.Year).ThenBy(s => s.Month)
                    .ToListAsync();

                var result = new
                {
                    Overview = new
                    {
                        TotalProducts = totalProducts,
                        TotalSuppliers = totalSuppliers,
                        TotalUsers = totalUsers,
                        TotalOrders = orderStats?.TotalOrders ?? 0,
                        PendingOrders = orderStats?.PendingOrders ?? 0,
                        CompletedOrders = orderStats?.CompletedOrders ?? 0,
                        TotalRevenue = orderStats?.TotalRevenue ?? 0,
                        AverageOrderValue = orderStats?.AverageOrderValue ?? 0
                    },
                    LowStockProducts = lowStockProducts,
                    TopProducts = topProducts,
                    SalesByMonth = salesByMonth.Select(s => new
                    {
                        Period = $"{s.Year}-{s.Month:D2}",
                        OrderCount = s.OrderCount,
                        Revenue = s.Revenue
                    })
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Estadísticas del dashboard obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo estadísticas del dashboard");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener estadísticas de productos
        /// </summary>
        /// <returns>Estadísticas de productos</returns>
        [HttpGet("products")]
        public async Task<ActionResult<ApiResponse<object>>> GetProductStats()
        {
            try
            {
                // Productos por categoría
                var productsByCategory = await _context.Products
                    .Where(p => p.IsActive)
                    .GroupBy(p => p.Category)
                    .Select(g => new
                    {
                        Category = g.Key,
                        Count = g.Count(),
                        AveragePrice = g.SelectMany(p => p.ProductSuppliers.Where(ps => ps.IsActive))
                                      .Any() ? g.SelectMany(p => p.ProductSuppliers.Where(ps => ps.IsActive))
                                                .Average(ps => ps.Price) : 0
                    })
                    .OrderByDescending(c => c.Count)
                    .ToListAsync();

                // Productos por marca
                var productsByBrand = await _context.Products
                    .Where(p => p.IsActive && !string.IsNullOrEmpty(p.Brand))
                    .GroupBy(p => p.Brand)
                    .Select(g => new
                    {
                        Brand = g.Key,
                        Count = g.Count()
                    })
                    .OrderByDescending(b => b.Count)
                    .Take(10)
                    .ToListAsync();

                // Distribución de precios
                var priceDistribution = await _context.ProductSuppliers
                    .Where(ps => ps.IsActive && ps.Product.IsActive)
                    .GroupBy(ps =>
                        ps.Price < 100 ? "0-99" :
                        ps.Price < 500 ? "100-499" :
                        ps.Price < 1000 ? "500-999" :
                        "1000+")
                    .Select(g => new
                    {
                        PriceRange = g.Key,
                        Count = g.Count()
                    })
                    .ToListAsync();

                // Stock total por proveedor
                var stockBySupplier = await _context.ProductSuppliers
                    .Include(ps => ps.Supplier)
                    .Where(ps => ps.IsActive && ps.Product.IsActive)
                    .GroupBy(ps => new { ps.SupplierId, ps.Supplier.Name })
                    .Select(g => new
                    {
                        SupplierId = g.Key.SupplierId,
                        SupplierName = g.Key.Name,
                        TotalStock = g.Sum(ps => ps.Stock),
                        ProductCount = g.Count(),
                        AveragePrice = g.Average(ps => ps.Price)
                    })
                    .OrderByDescending(s => s.TotalStock)
                    .ToListAsync();

                var result = new
                {
                    ProductsByCategory = productsByCategory,
                    ProductsByBrand = productsByBrand,
                    PriceDistribution = priceDistribution,
                    StockBySupplier = stockBySupplier
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Estadísticas de productos obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo estadísticas de productos");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        /// <summary>
        /// Obtener estadísticas de ventas (Solo Administradores)
        /// </summary>
        /// <returns>Estadísticas de ventas</returns>
        [HttpGet("sales")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ApiResponse<object>>> GetSalesStats()
        {
            try
            {
                var now = DateTime.UtcNow;
                var thisMonth = new DateTime(now.Year, now.Month, 1);
                var lastMonth = thisMonth.AddMonths(-1);
                var thisYear = new DateTime(now.Year, 1, 1);

                // Ventas del mes actual
                var thisMonthSales = await _context.Orders
                    .Where(o => o.OrderDate >= thisMonth)
                    .GroupBy(o => 1)
                    .Select(g => new
                    {
                        OrderCount = g.Count(),
                        Revenue = g.Sum(o => o.Total),
                        AverageOrderValue = g.Average(o => o.Total)
                    })
                    .FirstOrDefaultAsync();

                // Ventas del mes pasado
                var lastMonthSales = await _context.Orders
                    .Where(o => o.OrderDate >= lastMonth && o.OrderDate < thisMonth)
                    .GroupBy(o => 1)
                    .Select(g => new
                    {
                        OrderCount = g.Count(),
                        Revenue = g.Sum(o => o.Total)
                    })
                    .FirstOrDefaultAsync();

                // Ventas por día (últimos 30 días)
                var thirtyDaysAgo = now.AddDays(-30);
                var dailySales = await _context.Orders
                    .Where(o => o.OrderDate >= thirtyDaysAgo)
                    .GroupBy(o => o.OrderDate.Date)
                    .Select(g => new
                    {
                        Date = g.Key,
                        OrderCount = g.Count(),
                        Revenue = g.Sum(o => o.Total)
                    })
                    .OrderBy(s => s.Date)
                    .ToListAsync();

                // Top clientes (por total gastado)
                var topCustomers = await _context.Orders
                    .Include(o => o.User)
                    .GroupBy(o => new { o.UserId, o.User.Username, o.User.FullName })
                    .Select(g => new
                    {
                        UserId = g.Key.UserId,
                        Username = g.Key.Username,
                        FullName = g.Key.FullName,
                        TotalOrders = g.Count(),
                        TotalSpent = g.Sum(o => o.Total),
                        AverageOrderValue = g.Average(o => o.Total)
                    })
                    .OrderByDescending(c => c.TotalSpent)
                    .Take(10)
                    .ToListAsync();

                // Cálculo de crecimiento
                var revenueGrowth = lastMonthSales?.Revenue > 0
                    ? ((thisMonthSales?.Revenue ?? 0) - (lastMonthSales?.Revenue ?? 0)) / (lastMonthSales?.Revenue ?? 1) * 100
                    : 0;

                var orderGrowth = lastMonthSales?.OrderCount > 0
                    ? ((double)(thisMonthSales?.OrderCount ?? 0) - (lastMonthSales?.OrderCount ?? 0)) / (lastMonthSales?.OrderCount ?? 1) * 100
                    : 0;

                var result = new
                {
                    Overview = new
                    {
                        ThisMonthRevenue = thisMonthSales?.Revenue ?? 0,
                        ThisMonthOrders = thisMonthSales?.OrderCount ?? 0,
                        ThisMonthAverageOrder = thisMonthSales?.AverageOrderValue ?? 0,
                        LastMonthRevenue = lastMonthSales?.Revenue ?? 0,
                        LastMonthOrders = lastMonthSales?.OrderCount ?? 0,
                        RevenueGrowth = revenueGrowth,
                        OrderGrowth = orderGrowth
                    },
                    DailySales = dailySales,
                    TopCustomers = topCustomers
                };

                return Ok(ApiResponse<object>.SuccessResult(result, "Estadísticas de ventas obtenidas exitosamente"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obteniendo estadísticas de ventas");
                return StatusCode(500, ApiResponse<object>.ErrorResult("Error interno del servidor"));
            }
        }

        #region Private Methods

        private string? GetCurrentUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value;
        }

        #endregion
    }
}