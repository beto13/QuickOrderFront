import client from './client'
import type { ApiResponse, CreateOrderRequest, OrderDto } from '../types'

export async function createOrder(request: CreateOrderRequest): Promise<OrderDto> {
  const res = await client.post<ApiResponse<OrderDto>>('/orders', request)
  return res.data.data
}

export async function getOrder(orderId: number): Promise<OrderDto> {
  const res = await client.get<ApiResponse<OrderDto[]>>(`/orders/${orderId}`)
  return res.data.data[0]
}
