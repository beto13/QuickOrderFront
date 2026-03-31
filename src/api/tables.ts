import client from './client'
import type { ApiResponse, TableDto } from '../types'

// Obtiene los datos de una mesa por su número (el que viene en el QR)
export async function getTableByNumber(tableNumber: number): Promise<TableDto> {
  const res = await client.get<ApiResponse<TableDto>>(`/tables/by-number/${tableNumber}`)
  return res.data.data
}
