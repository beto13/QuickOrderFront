// Estos tipos reflejan exactamente lo que devuelve el backend.
// Si el backend cambia un campo, TypeScript te avisará en todos los lugares donde se usa.

export interface MenuSummaryDto {
  id: number
  name: string
  description: string | null
}

export interface CategoryDto {
  id: number
  name: string
  displayOrder: number
}

// Producto dentro de una categoría del menú (respuesta de /api/menu/{id})
export interface MenuItemDto {
  id: number
  name: string
  description: string | null
  imageUrl: string | null
  price: number
  categoryId: number
  categoryName: string
}

export interface MenuCategoryDto {
  id: number
  name: string
  displayOrder: number
  products: MenuItemDto[]
}

export interface ModifierDto {
  id: number
  name: string
  extraPrice: number
  isAvailable: boolean
}

export interface ModifierGroupDto {
  id: number
  name: string
  isRequired: boolean
  minSelections: number
  maxSelections: number
  modifiers: ModifierDto[]
}

export interface ProductDetailDto {
  menuProduct: MenuProductDto
  modifierGroups: ModifierGroupDto[]
}

export interface TableDto {
  id: number
  number: string
  isActive: boolean
  menuId: number
}

// Lo que el cliente envía para crear una orden
export interface CreateOrderItemRequest {
  menuProductId: number
  quantity: number
  notes: string | null
  selectedModifierIds: number[]
}

export interface CreateOrderRequest {
  tableId: number
  menuId: number
  items: CreateOrderItemRequest[]
}

export interface OrderDto {
  id: number
  tableNumber: number
  menuName: string
  status: string
  createdAt: string
  items: OrderItemDto[]
}

export interface OrderItemDto {
  id: number
  productName: string
  quantity: number
  unitPrice: number
  notes: string | null
  modifiers: OrderItemModifierDto[]
}

export interface OrderItemModifierDto {
  modifierName: string
  extraPrice: number
}

// Respuesta genérica del backend: ApiResponse<T>
export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string | null
}

export interface PaginatedResponse<T> {
  items: T[]
  totalCount: number
  totalPages: number
  pageNumber: number
  pageSize: number
}

// Ítem en el carrito (estado local, no viene del backend)
export interface CartItem {
  menuProductId: number
  productName: string
  price: number
  quantity: number
  notes: string
  selectedModifiers: SelectedModifier[]
}

export interface SelectedModifier {
  modifierId: number
  modifierName: string
  extraPrice: number
  groupId: number
}
