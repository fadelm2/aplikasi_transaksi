package main

import (
	"application-kasir-escream/config"
	"application-kasir-escream/internal/entity"
	"application-kasir-escream/internal/handler"
	"application-kasir-escream/internal/repository"
	"application-kasir-escream/internal/usecase"
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	// 1. Setup Config & DB
	config.ConnectDB()

	// Auto Migrate
	err := config.DB.AutoMigrate(
		&entity.User{},
		&entity.Category{},
		&entity.Product{},
		&entity.Transaction{},
		&entity.TransactionItem{},
	)
	if err != nil {
		log.Fatal("Database migration failed:", err)
	}

	// 2. Setup Repositories
	userRepo := repository.NewUserRepository(config.DB)
	productRepo := repository.NewProductRepository(config.DB)
	transRepo := repository.NewTransactionRepository(config.DB)

	// 3. Setup Usecases
	authUsecase := usecase.NewAuthUsecase(userRepo)
	productUsecase := usecase.NewProductUsecase(productRepo)
	transUsecase := usecase.NewTransactionUsecase(transRepo, productRepo)

	// 4. Setup Handlers
	authHandler := handler.NewAuthHandler(authUsecase)
	productHandler := handler.NewProductHandler(productUsecase)
	transHandler := handler.NewTransactionHandler(transUsecase)

	// 5. Setup Fiber
	app := fiber.New()
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:3000,http://192.168.1.11:5173/ ",
		AllowHeaders: "Content-Type, Authorization",
	}))
	// 6. Routes
	api := app.Group("/api")

	// Auth
	api.Post("/login", authHandler.Login)
	api.Post("/register", authHandler.Register)

	// Protected Routes
	v1 := api.Group("/v1", handler.Protected())

	// Products
	v1.Get("/categories", productHandler.GetCategories)
	v1.Post("/categories", handler.AdminOnly(), productHandler.CreateCategory)
	v1.Get("/products", productHandler.GetProducts)
	v1.Post("/products", handler.AdminOnly(), productHandler.CreateProduct)

	// Transactions
	v1.Post("/transactions", transHandler.CreateTransaction)   // Cashier
	v1.Get("/transactions", transHandler.GetTransactions)      // Admin & Cashier (Recent Transactions)
	v1.Get("/transactions/:id", transHandler.GetTransactionByID) // Reprint

	// Start server
	log.Fatal(app.Listen(":3000"))
}
