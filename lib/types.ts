export type UserRole = 'admin' | 'employee'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  category: string
  is_available: boolean
  created_at: string
  updated_at: string
}

export interface Sale {
  id: string
  employee_id: string
  total_amount: number
  amount_paid: number
  change_amount: number
  payment_method: string
  created_at: string
}

export interface SaleItem {
  id: string
  sale_id: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export interface SaleWithItems extends Sale {
  sale_items: SaleItem[]
  users?: User
}

export interface CartItem {
  product: Product
  quantity: number
}
