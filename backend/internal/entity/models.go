package entity

import (
	"time"

	"gorm.io/gorm"
)

type Role string

const (
	RoleAdmin   Role = "admin"
	RoleCashier Role = "cashier"
)

type User struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	Username  string         `gorm:"unique;not null" json:"username"`
	Password  string         `gorm:"not null" json:"-"`
	Role      Role           `gorm:"type:text;default:'cashier'" json:"role"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type Category struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	Name      string         `gorm:"unique;not null" json:"name"`
	Products  []Product      `json:"products,omitempty"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type Product struct {
	ID         uint           `gorm:"primaryKey" json:"id"`
	CategoryID uint           `json:"category_id"`
	Category   Category       `json:"category"`
	Name       string         `gorm:"not null" json:"name"`
	Price      float64        `gorm:"not null" json:"price"`
	Stock      int            `json:"stock"`
	HasStock   bool           `json:"has_stock"` // If false, stock is infinite (e.g. services)
	Image      string         `json:"image"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}

type Transaction struct {
	ID           uint              `gorm:"primaryKey" json:"id"`
	CashierID    uint              `json:"cashier_id"`
	Cashier      User              `json:"cashier"`
	CustomerName string            `json:"customer_name"`
	TotalAmount  float64           `json:"total_amount"`
	CashAmount   float64           `json:"cash_amount"`
	ChangeAmount float64           `json:"change_amount"`
	PaymentTime  time.Time         `json:"payment_time"`
	Items        []TransactionItem `json:"items"`
	CreatedAt    time.Time         `json:"created_at"`
	UpdatedAt    time.Time         `json:"updated_at"`
	DeletedAt    gorm.DeletedAt    `gorm:"index" json:"-"`
}

type TransactionItem struct {
	ID            uint        `gorm:"primaryKey" json:"id"`
	TransactionID uint        `json:"transaction_id"`
	ProductID     uint        `json:"product_id"`
	Product       Product     `json:"product"`
	Quantity      int         `json:"quantity"`
	Price         float64     `json:"price"` // Snapshot of price at time of transaction
	SubTotal      float64     `json:"sub_total"`
	CreatedAt     time.Time   `json:"created_at"`
	UpdatedAt     time.Time   `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}
