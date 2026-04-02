import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getOrder } from '../api/orders'
import { useCartStore } from '../store/cartStore'

const STEPS = [
  { key: 'Pending',       label: 'Recibido',        icon: '🕐' },
  { key: 'InPreparation', label: 'En preparación',  icon: '👨‍🍳' },
  { key: 'Ready',         label: 'Listo',            icon: '✅' },
  { key: 'Delivered',     label: 'Entregado',        icon: '🎉' },
]

export default function OrderStatusPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const menuId = useCartStore(s => s.menuId)

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(Number(orderId)),
    refetchInterval: 10_000,
    enabled: !!orderId,
  })

  if (isLoading || !order) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="w-10 h-10 border-4 border-yellow-200 border-t-yellow-400 rounded-full animate-spin" />
      </div>
    )
  }

  const currentIndex = STEPS.findIndex(s => s.key === order.status)
  const currentStep = STEPS[currentIndex] ?? STEPS[0]
  const isDone = order.status === 'Delivered'

  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* Header amarillo */}
      <div className="bg-yellow-400 px-5 pt-10 pb-8">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/60 mb-1">
          Mesa {order.tableNumber} · Pedido #{order.id}
        </p>
        <h1 className="text-3xl font-black text-black uppercase leading-tight">
          Seguimiento
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-3xl">{currentStep.icon}</span>
          <span className="text-lg font-black text-black">{currentStep.label}</span>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="px-5 py-6">
        <div className="flex items-center">
          {STEPS.map((step, i) => {
            const done = i <= currentIndex
            const isLast = i === STEPS.length - 1
            return (
              <div key={step.key} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition-colors ${
                    done ? 'bg-yellow-400 text-black' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wide text-center w-14 leading-tight ${
                    done ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
                {!isLast && (
                  <div className={`flex-1 h-0.5 mb-4 mx-1 transition-colors ${
                    i < currentIndex ? 'bg-yellow-400' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Separador */}
      <div className="mx-5 border-t-2 border-gray-900 mb-6" />

      {/* Detalle del pedido */}
      <div className="px-5 flex-1">
        <div className="flex items-center justify-between mb-4">
          <span className="bg-yellow-400 text-black text-[10px] font-black uppercase tracking-widest px-3 py-1.5">
            Detalle
          </span>
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
            Precio
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {(order.items ?? []).map((item, i) => (
            <div key={i} className="flex items-start justify-between py-4 gap-4">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">
                  <span className="text-yellow-500 font-black mr-1">{item.quantity}×</span>
                  {item.productName}
                </p>
                {item.notes && (
                  <p className="text-xs text-gray-400 mt-0.5 italic">"{item.notes}"</p>
                )}
              </div>
              <p className="text-sm font-bold text-gray-900 shrink-0 tabular-nums">
                ${(item.unitPrice * item.quantity).toLocaleString('es-AR')}
              </p>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="border-t-2 border-gray-900 pt-4 mt-2 flex justify-between items-center">
          <span className="font-black text-gray-900 uppercase tracking-wide text-sm">Total</span>
          <span className="font-black text-gray-900 text-lg tabular-nums">
            ${(order.items ?? []).reduce((sum, i) => sum + i.unitPrice * i.quantity, 0).toLocaleString('es-AR')}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-6 mt-4">
        {!isDone ? (
          <p className="text-center text-xs text-gray-400 mb-4">
            Actualizando cada 10 segundos...
          </p>
        ) : (
          menuId && (
            <button
              onClick={() => navigate(`/menu/${menuId}`)}
              className="w-full bg-yellow-400 text-black rounded-sm py-4 font-black text-base uppercase tracking-wide hover:bg-yellow-300 transition-colors"
            >
              Volver al menú
            </button>
          )
        )}
      </div>

    </div>
  )
}
