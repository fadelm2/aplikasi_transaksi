package handler

import (
	"application-kasir-escream/internal/usecase"

	"github.com/gofiber/fiber/v2"
)

type TransactionHandler struct {
	transUsecase *usecase.TransactionUsecase
}

func NewTransactionHandler(transUsecase *usecase.TransactionUsecase) *TransactionHandler {
	return &TransactionHandler{transUsecase: transUsecase}
}

func (h *TransactionHandler) CreateTransaction(c *fiber.Ctx) error {
	var input usecase.CreateTransactionInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	// Get cashier ID from context (set by middleware)
	cashierID := c.Locals("user_id")
	if id, ok := cashierID.(float64); ok {
		input.CashierID = uint(id)
	}

	transaction, err := h.transUsecase.CreateTransaction(input)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusCreated).JSON(transaction)
}

func (h *TransactionHandler) GetTransactions(c *fiber.Ctx) error {
	transactions, err := h.transUsecase.GetTransactions()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(transactions)
}

func (h *TransactionHandler) GetTransactionByID(c *fiber.Ctx) error {
	id, err := c.ParamsInt("id")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid transaction ID"})
	}

	transaction, err := h.transUsecase.GetTransactionByID(uint(id))
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Transaction not found"})
	}

	return c.JSON(transaction)
}
