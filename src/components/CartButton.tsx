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
        className="w-full bg-yellow-400 text-black rounded-sm py-4 px-6 flex justify-between items-center shadow-lg hover:bg-yellow-300 transition-colors"
      >
        <span className="bg-black text-yellow-400 rounded-sm px-2 py-1 text-sm font-black">
          {itemCount}
        </span>
        <span className="font-black uppercase tracking-wide text-sm">Ver pedido</span>
        <span className="font-black">${total().toLocaleString('es-AR')}</span>
      </button>
    </div>
  )
}
