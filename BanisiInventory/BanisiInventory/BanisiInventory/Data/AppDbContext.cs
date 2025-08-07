using Microsoft.EntityFrameworkCore;
using BanisiInventory.Models.Entities;

namespace BanisiInventory.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // DbSets - Tablas de la base de datos
        public DbSet<User> Users { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Supplier> Suppliers { get; set; }
        public DbSet<ProductSupplier> ProductSuppliers { get; set; }
        public DbSet<WishListItem> WishListItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuración de índices únicos
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.SKU)
                .IsUnique();

            // Configuración de la relación ProductSupplier (muchos a muchos con datos adicionales)
            modelBuilder.Entity<ProductSupplier>()
                .HasIndex(ps => new { ps.ProductId, ps.SupplierId })
                .IsUnique();

            // Configuración de WishList (un usuario no puede tener el mismo producto dos veces)
            modelBuilder.Entity<WishListItem>()
                .HasIndex(w => new { w.UserId, w.ProductId })
                .IsUnique();

            // Configuración de Order Number único
            modelBuilder.Entity<Order>()
                .HasIndex(o => o.OrderNumber)
                .IsUnique();

            // Configuración de decimales
            modelBuilder.Entity<ProductSupplier>()
                .Property(ps => ps.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.Total)
                .HasPrecision(18, 2);

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.UnitPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.TotalPrice)
                .HasPrecision(18, 2);

            // Seed Data - Datos iniciales
            SeedData(modelBuilder);
        }

        private void SeedData(ModelBuilder modelBuilder)
        {
            // Usuario Administrador por defecto
            modelBuilder.Entity<User>().HasData(new User
            {
                Id = 1,
                Username = "admin",
                Email = "admin@banisi.com",
                PasswordHash = "$2a$11$K8GJPAiNp3rqKDtP9Q7T1ORZ8QH4JzT.CyTWJ5K7RpvzQJ4uF8LvO", // password: admin123
                Role = "Admin",
                FullName = "Administrador del Sistema",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            });

            // Usuario Comprador por defecto
            modelBuilder.Entity<User>().HasData(new User
            {
                Id = 2,
                Username = "buyer1",
                Email = "buyer@banisi.com",
                PasswordHash = "$2a$11$K8GJPAiNp3rqKDtP9Q7T1ORZ8QH4JzT.CyTWJ5K7RpvzQJ4uF8LvO", // password: admin123
                Role = "Buyer",
                FullName = "Usuario Comprador",
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            });

            // Proveedores por defecto
            modelBuilder.Entity<Supplier>().HasData(
                new Supplier
                {
                    Id = 1,
                    Name = "Proveedor A",
                    ContactName = "Juan Pérez",
                    Email = "contacto@proveedora.com",
                    Phone = "555-0001",
                    Address = "Calle Principal 123",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Supplier
                {
                    Id = 2,
                    Name = "Proveedor B",
                    ContactName = "María García",
                    Email = "ventas@proveedorb.com",
                    Phone = "555-0002",
                    Address = "Avenida Central 456",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                },
                new Supplier
                {
                    Id = 3,
                    Name = "Proveedor N",
                    ContactName = "Carlos López",
                    Email = "info@proveedorn.com",
                    Phone = "555-0003",
                    Address = "Boulevard Norte 789",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                }
            );

            // Productos por defecto
            modelBuilder.Entity<Product>().HasData(
                new Product
                {
                    Id = 1,
                    Name = "Monitor 50 pulgadas 4K",
                    Description = "Monitor profesional 4K de 50 pulgadas con tecnología HDR",
                    SKU = "MON-50-4K-001",
                    Category = "Monitores",
                    Brand = "TechVision",
                    ImageUrl = "https://via.placeholder.com/300x300?text=Monitor+4K",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                },
                new Product
                {
                    Id = 2,
                    Name = "Equipo de Sonido 20000",
                    Description = "Sistema de sonido profesional con potencia de 20000W",
                    SKU = "SND-20000-002",
                    Category = "Audio",
                    Brand = "SoundPro",
                    ImageUrl = "https://via.placeholder.com/300x300?text=Equipo+Sonido",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                }
            );

            // Precios y stock por proveedor
            modelBuilder.Entity<ProductSupplier>().HasData(
                // Monitor 4K - Proveedor A
                new ProductSupplier
                {
                    Id = 1,
                    ProductId = 1,
                    SupplierId = 1,
                    Price = 250.00m,
                    Stock = 15,
                    LotNumber = "LOT-001-A",
                    MinimumStock = 5,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                },
                // Monitor 4K - Proveedor B
                new ProductSupplier
                {
                    Id = 2,
                    ProductId = 1,
                    SupplierId = 2,
                    Price = 300.00m,
                    Stock = 8,
                    LotNumber = "LOT-001-B",
                    MinimumStock = 3,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                },
                // Monitor 4K - Proveedor N
                new ProductSupplier
                {
                    Id = 3,
                    ProductId = 1,
                    SupplierId = 3,
                    Price = 200.00m,
                    Stock = 20,
                    LotNumber = "LOT-001-N",
                    MinimumStock = 10,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                },
                // Equipo de Sonido - Proveedor A
                new ProductSupplier
                {
                    Id = 4,
                    ProductId = 2,
                    SupplierId = 1,
                    Price = 150.00m,
                    Stock = 12,
                    LotNumber = "LOT-002-A",
                    MinimumStock = 5,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                },
                // Equipo de Sonido - Proveedor B
                new ProductSupplier
                {
                    Id = 5,
                    ProductId = 2,
                    SupplierId = 2,
                    Price = 200.00m,
                    Stock = 6,
                    LotNumber = "LOT-002-B",
                    MinimumStock = 2,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                },
                // Equipo de Sonido - Proveedor N
                new ProductSupplier
                {
                    Id = 6,
                    ProductId = 2,
                    SupplierId = 3,
                    Price = 100.00m,
                    Stock = 25,
                    LotNumber = "LOT-002-N",
                    MinimumStock = 8,
                    IsActive = true,
                    LastUpdated = DateTime.UtcNow
                }
            );
        }
    }
}
