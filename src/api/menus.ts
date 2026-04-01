import client from './client'
import type { ApiResponse, MenuCategoryDto } from '../types'

// Obtiene el menú completo agrupado por categoría desde /api/menu/{menuId}
export async function getMenu(menuId: number): Promise<MenuCategoryDto[]> {
  const res = await client.get<ApiResponse<MenuCategoryDto[]>>(`/menu/${menuId}`)
  return res.data.data
}
