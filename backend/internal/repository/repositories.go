package repository

import (
	"application-kasir-escream/internal/entity"

	"gorm.io/gorm"
)

type UserRepository struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) Create(user *entity.User) error {
	return r.db.Create(user).Error
}

func (r *UserRepository) FindByUsername(username string) (*entity.User, error) {
	var user entity.User
	err := r.db.Where("username = ?", username).First(&user).Error
	return &user, err
}

func (r *UserRepository) FindByID(id uint) (*entity.User, error) {
	var user entity.User
	err := r.db.First(&user, id).Error
	return &user, err
}

type ProductRepository struct {
	db *gorm.DB
}

func NewProductRepository(db *gorm.DB) *ProductRepository {
	return &ProductRepository{db: db}
}

func (r *ProductRepository) CreateCategory(category *entity.Category) error {
	return r.db.Create(category).Error
}

func (r *ProductRepository) FindAllCategories() ([]entity.Category, error) {
	var categories []entity.Category
	err := r.db.Find(&categories).Error
	return categories, err
}

func (r *ProductRepository) CreateProduct(product *entity.Product) error {
	return r.db.Create(product).Error
}

func (r *ProductRepository) FindAllProducts() ([]entity.Product, error) {
	var products []entity.Product
	err := r.db.Preload("Category").Find(&products).Error
	return products, err
}

func (r *ProductRepository) UpdateProduct(product *entity.Product) error {
	return r.db.Save(product).Error
}

func (r *ProductRepository) DeleteProduct(id uint) error {
	return r.db.Delete(&entity.Product{}, id).Error
}

func (r *ProductRepository) FindProductByID(id uint) (*entity.Product, error) {
	var product entity.Product
	err := r.db.First(&product, id).Error
	return &product, err
}

type TransactionRepository struct {
	db *gorm.DB
}

func NewTransactionRepository(db *gorm.DB) *TransactionRepository {
	return &TransactionRepository{db: db}
}

func (r *TransactionRepository) Create(transaction *entity.Transaction) error {
	return r.db.Create(transaction).Error
}

func (r *TransactionRepository) FindAll() ([]entity.Transaction, error) {
	var transactions []entity.Transaction
	err := r.db.Preload("Cashier").Preload("Items").Preload("Items.Product").Order("payment_time desc").Find(&transactions).Error
	return transactions, err
}

func (r *TransactionRepository) FindByID(id uint) (*entity.Transaction, error) {
	var transaction entity.Transaction
	err := r.db.Preload("Cashier").Preload("Items").Preload("Items.Product").First(&transaction, id).Error
	return &transaction, err
}

// Add more filter methods as needed for reports
