// Pantalla del carrito: review antes de confirmar.
// El usuario puede ajustar cantidades o quitar ítems antes de enviar.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { createOrder } from '../api/orders'
import { useCartStore } from '../store/cartStore'
import type { CreateOrderRequest } from '../types'

export default function CartPage() {
  const navigate = useNavigate()
  const { items, tableId, menuId, updateQuantity, removeItem, clearCart, total } = useCartStore()
  const [error, setError] = useState<string | null>(null)

  // `useMutation` es para operaciones que modifican datos (POST, PUT, DELETE).
  // A diferencia de `useQuery`, no se ejecuta automáticamente — vos llamás `mutate(datos)`.
  const { mutate: submitOrder, isPending } = useMutation({
    mutationFn: (req: CreateOrderRequest) => createOrder(req),
    onSuccess: (order) => {
      clearCart()
      navigate(`/order/${order.id}`)
    },
    onError: () => setError('No se pudo enviar el pedido. Intentá de nuevo.'),
  })

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="text-xl font-bold">Tu pedido está vacío</h1>
        <button
          onClick={() => navigate(-1)}
          className="text-orange-500 font-semibold"
        >
          Volver al menú
        </button>
      </div>
    )
  }

  const handleConfirm = () => {
    if (!tableId || !menuId) return
    setError(null)
    submitOrder({
      tableId,
      menuId,
      items: items.map(item => ({
        menuProductId: item.menuProductId,
        quantity: item.quantity,
        notes: item.notes || null,
        selectedModifierIds: item.selectedModifiers.map(m => m.modifierId),
      })),
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-36">
      <div className="bg-white px-4 py-4 shadow-sm sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-gray-500 text-sm mb-1">
          ← Seguir eligiendo
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Tu pedido</h1>
      </div>

      <div className="px-4 pt-4 space-y-3">
        {items.map(item => {
          const modifiersPrice = item.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0)
          const unitTotal = item.price + modifiersPrice

          return (
            <div key={item.menuProductId} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.productName}</h3>
                  {item.selectedModifiers.length > 0 && (
                    <p className="text-sm text-gray-500 mt-0.5">
                      {item.selectedModifiers.map(m => m.modifierName).join(', ')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-xs text-gray-400 mt-0.5 italic">"{item.notes}"</p>
                  )}
                </div>
                <p className="font-bold text-gray-900 ml-4">${(unitTotal * item.quantity).toFixed(2)}</p>
              </div>

              {/* Control de cantidad */}
              <div className="flex items-center gap-4 mt-3">
                <button
                  onClick={() => updateQuantity(item.menuProductId, item.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200"
                >
                  −
                </button>
                <span className="font-semibold w-4 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.menuProductId, item.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-200"
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item.menuProductId)}
                  className="ml-auto text-sm text-red-400 hover:text-red-600"
                >
                  Quitar
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {error && (
        <p className="mx-4 mt-4 text-center text-red-500 text-sm">{error}</p>
      )}

      {/* Resumen y confirmar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4 space-y-3">
        <div className="flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>${total().toFixed(2)}</span>
        </div>
        <button
          onClick={handleConfirm}
          disabled={isPending}
          className="w-full bg-orange-500 text-white rounded-2xl py-4 font-semibold text-lg disabled:opacity-50 hover:bg-orange-600 transition-colors"
        >
          {isPending ? 'Enviando pedido...' : 'Confirmar pedido'}
        </button>
      </div>
    </div>
  )
}
