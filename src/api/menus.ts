import client from './client'
import type { ApiResponse, PaginatedResponse, MenuProductDto, ProductDetailDto } from '../types'

// Obtiene todos los productos de un menú, opcionalmente filtrados por categoría
export async function getMenuProducts(menuId: number, categoryId?: number): Promise<MenuProductDto[]> {
  const params = categoryId ? { categoryId } : {}
  const res = await client.get<ApiResponse<PaginatedResponse<MenuProductDto>>>(
    `/menus/${menuId}/products`,
    { params: { ...params, pageSize: 100 } }
  )
  return res.data.data.items
}

// Obtiene los grupos de modificadores de un producto dentro de un menú
export async function getProductDetail(menuId: number, menuProductId: number): Promise<ProductDetailDto> {
  const res = await client.get<ApiResponse<ProductDetailDto>>(
    `/menus/${menuId}/products/${menuProductId}`
  )
  return res.data.data
}
