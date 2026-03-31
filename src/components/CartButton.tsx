// Este componente flota en la pantalla y muestra cuántos ítems hay en el carrito.
// Usa el store de Zustand directamente — no necesita que el padre le pase nada.

import { useCartStore } from '../store/cartStore'
import { useNavigate } from 'react-router-dom'

export default function CartButton() {
  // `useCartStore` es un hook: una función que empieza con `use`.
  // React re-renderiza este componente automáticamente cuando `items` cambia.
  const items = useCartStore(s => s.items)
  const total = useCartStore(s => s.total)
  const navigate = useNavigate()

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  if (itemCount === 0) return null

  return (
    <div className="fixed bottom-6 left-4 right-4 z-50">
      <button
        onClick={() => navigate('/cart')}
        className="w-full bg-orange-500 text-white rounded-2xl py-4 px-6 flex justify-between items-center shadow-lg hover:bg-orange-600 transition-colors"
      >
        <span className="bg-orange-400 rounded-lg px-2 py-1 text-sm font-bold">
          {itemCount}
        </span>
        <span className="font-semibold">Ver pedido</span>
        <span className="font-bold">${total().toFixed(2)}</span>
      </button>
    </div>
  )
}
