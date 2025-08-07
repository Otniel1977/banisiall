using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using BanisiInventory.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// Entity Framework Configuration
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"),
    sqlOptions => sqlOptions.EnableRetryOnFailure(
        maxRetryCount: 3,
        maxRetryDelay: TimeSpan.FromSeconds(5),
        errorNumbersToAdd: null)));

// JWT Configuration
var jwtKey = builder.Configuration["Jwt:Key"] ?? "BanisiInventorySecretKey2024!@#$%";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "BanisiInventory.API";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "BanisiInventory.Users";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("BanisiCorsPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "http://localhost:4200", "http://localhost:8100") // React, Angular, Ionic
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Controllers
builder.Services.AddControllers();

// Swagger/OpenAPI Configuration
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Banisi Inventory API",
        Version = "v1",
        Description = "API para el sistema de inventario de productos de Banisi",
        Contact = new OpenApiContact
        {
            Name = "Banisi Development Team",
            Email = "dev@banisi.com"
        }
    });

    // JWT Authorization in Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement()
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                },
                Scheme = "oauth2",
                Name = "Bearer",
                In = ParameterLocation.Header,
            },
            new List<string>()
        }
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Banisi Inventory API v1");
        // c.RoutePrefix = string.Empty; // Comentado para usar /swagger
    });
}

app.UseHttpsRedirection();

// Enable CORS
app.UseCors("BanisiCorsPolicy");

// Authentication & Authorization
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Ensure database is created and seeded
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    try
    {
        logger.LogInformation("Verificando conexión a la base de datos...");

        // Verificar si la base de datos puede conectarse
        var canConnect = context.Database.CanConnect();
        logger.LogInformation("¿Puede conectar a la BD? {CanConnect}", canConnect);

        if (!canConnect)
        {
            logger.LogInformation("Creando base de datos...");
            context.Database.EnsureCreated();
            logger.LogInformation("Base de datos creada exitosamente!");
        }
        else
        {
            logger.LogInformation("Base de datos ya existe.");
        }

        // Verificar que hay datos
        var userCount = context.Users.Count();
        var productCount = context.Products.Count();
        logger.LogInformation("Usuarios: {UserCount}, Productos: {ProductCount}", userCount, productCount);

    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Error con la base de datos: {Message}", ex.Message);
        throw; // Re-throw para que aparezca el error
    }
}

app.Run();