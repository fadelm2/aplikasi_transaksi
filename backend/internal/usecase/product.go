package usecase

import (
	"application-kasir-escream/internal/entity"
	"application-kasir-escream/internal/repository"
)

type ProductUsecase struct {
	productRepo *repository.ProductRepository
}

func NewProductUsecase(productRepo *repository.ProductRepository) *ProductUsecase {
	return &ProductUsecase{productRepo: productRepo}
}

func (u *ProductUsecase) CreateCategory(name string) error {
	category := &entity.Category{Name: name}
	return u.productRepo.CreateCategory(category)
}

func (u *ProductUsecase) GetCategories() ([]entity.Category, error) {
	return u.productRepo.FindAllCategories()
}

func (u *ProductUsecase) CreateProduct(product *entity.Product) error {
	return u.productRepo.CreateProduct(product)
}

func (u *ProductUsecase) GetProducts() ([]entity.Product, error) {
	return u.productRepo.FindAllProducts()
}

// Add Update/Delete as needed
