// Pantalla de seguimiento del pedido.
// Hace polling cada 10 segundos para refrescar el estado (alternativa simple a SignalR).
// El estado viene como string del backend: "Pending", "InProgress", "Ready", "Delivered"

import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getOrder } from '../api/orders'

const STATUS_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  Pending: { label: 'Recibido', emoji: '⏳', color: 'text-yellow-600 bg-yellow-50' },
  InProgress: { label: 'En preparación', emoji: '👨‍🍳', color: 'text-blue-600 bg-blue-50' },
  Ready: { label: 'Listo para servir', emoji: '✅', color: 'text-green-600 bg-green-50' },
  Delivered: { label: 'Entregado', emoji: '🎉', color: 'text-gray-600 bg-gray-50' },
}

export default function OrderStatusPage() {
  const { orderId } = useParams<{ orderId: string }>()

  // `refetchInterval` hace que React Query llame a `queryFn` automáticamente cada N ms.
  // Es la forma más simple de polling — sin WebSockets ni SignalR en el cliente.
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(Number(orderId)),
    refetchInterval: 10_000, // refresca cada 10 segundos
    enabled: !!orderId,
  })

  if (isLoading || !order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    )
  }

  const status = STATUS_CONFIG[order.status] ?? STATUS_CONFIG['Pending']
  const isDone = order.status === 'Delivered'

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-md mx-auto space-y-6">
        {/* Estado actual */}
        <div className={`rounded-3xl p-8 text-center ${status.color}`}>
          <p className="text-6xl mb-4">{status.emoji}</p>
          <h1 className="text-2xl font-bold">{status.label}</h1>
          <p className="mt-2 text-sm opacity-70">Pedido #{order.id} · Mesa {order.tableNumber}</p>
        </div>

        {/* Indicador de progreso */}
        <div className="flex justify-between items-center bg-white rounded-2xl px-6 py-4 shadow-sm">
          {Object.entries(STATUS_CONFIG).map(([key, cfg], i, arr) => {
            const statuses = Object.keys(STATUS_CONFIG)
            const currentIndex = statuses.indexOf(order.status)
            const stepIndex = statuses.indexOf(key)
            const isActive = stepIndex <= currentIndex

            return (
              <div key={key} className="flex items-center">
                <div className={`flex flex-col items-center ${isActive ? 'opacity-100' : 'opacity-30'}`}>
                  <span className="text-xl">{cfg.emoji}</span>
                  <span className="text-xs text-gray-500 mt-1 text-center leading-tight w-16">{cfg.label}</span>
                </div>
                {i < arr.length - 1 && (
                  <div className={`w-6 h-0.5 mx-1 ${stepIndex < currentIndex ? 'bg-orange-400' : 'bg-gray-200'}`} />
                )}
              </div>
            )
          })}
        </div>

        {/* Detalle del pedido */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-3">Detalle del pedido</h2>
          <div className="space-y-3">
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <span className="font-medium">{item.quantity}x {item.productName}</span>
                  {item.modifiers.length > 0 && (
                    <p className="text-gray-400 text-xs">
                      {item.modifiers.map(m => m.modifierName).join(', ')}
                    </p>
                  )}
                  {item.notes && <p className="text-gray-400 text-xs italic">"{item.notes}"</p>}
                </div>
                <span className="text-gray-700">${(item.unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {!isDone && (
          <p className="text-center text-xs text-gray-400">
            Actualizando automáticamente cada 10 segundos...
          </p>
        )}
      </div>
    </div>
  )
}
