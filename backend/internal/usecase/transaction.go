package usecase

import (
	"application-kasir-escream/internal/entity"
	"application-kasir-escream/internal/repository"
	"errors"
	"time"
)

type TransactionUsecase struct {
	transRepo   *repository.TransactionRepository
	productRepo *repository.ProductRepository
}

func NewTransactionUsecase(transRepo *repository.TransactionRepository, productRepo *repository.ProductRepository) *TransactionUsecase {
	return &TransactionUsecase{transRepo: transRepo, productRepo: productRepo}
}

type CreateTransactionInput struct {
	CashierID    uint                   `json:"cashier_id"`
	CashAmount   float64                `json:"cash_amount"`
	CustomerName string                 `json:"customer_name"`
	Items        []TransactionItemInput `json:"items"`
}

type TransactionItemInput struct {
	ProductID uint `json:"product_id"`
	Quantity  int  `json:"quantity"`
}

func (u *TransactionUsecase) CreateTransaction(input CreateTransactionInput) (*entity.Transaction, error) {
	var totalAmount float64
	var items []entity.TransactionItem

	for _, itemInput := range input.Items {
		product, err := u.productRepo.FindProductByID(itemInput.ProductID)
		if err != nil {
			return nil, errors.New("product not found: " + err.Error())
		}

		if product.HasStock {
			if product.Stock < itemInput.Quantity {
				return nil, errors.New("insufficient stock for product: " + product.Name)
			}
			// Decrement stock
			product.Stock -= itemInput.Quantity
			if err := u.productRepo.UpdateProduct(product); err != nil {
				return nil, err
			}
		}

		subTotal := product.Price * float64(itemInput.Quantity)
		totalAmount += subTotal

		items = append(items, entity.TransactionItem{
			ProductID: product.ID,
			Quantity:  itemInput.Quantity,
			Price:     product.Price,
			SubTotal:  subTotal,
		})
	}

	if input.CashAmount < totalAmount {
		return nil, errors.New("insufficient cash amount")
	}

	transaction := &entity.Transaction{
		CashierID:    input.CashierID,
		CustomerName: input.CustomerName,
		TotalAmount:  totalAmount,
		CashAmount:   input.CashAmount,
		ChangeAmount: input.CashAmount - totalAmount,
		PaymentTime:  time.Now(),
		Items:        items,
	}

	if err := u.transRepo.Create(transaction); err != nil {
		return nil, err
	}

	return transaction, nil
}

func (u *TransactionUsecase) GetTransactions() ([]entity.Transaction, error) {
	return u.transRepo.FindAll()
}

func (u *TransactionUsecase) GetTransactionByID(id uint) (*entity.Transaction, error) {
	return u.transRepo.FindByID(id)
}
