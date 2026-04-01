import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMenu } from '../api/menus'
import { useCartStore } from '../store/cartStore'
import LoadingSpinner from '../components/LoadingSpinner'
import type { SelectedModifier } from '../types'

export default function ProductPage() {
  const { menuId, menuProductId } = useParams<{ menuId: string; menuProductId: string }>()
  const navigate = useNavigate()
  const addItem = useCartStore(s => s.addItem)

  const [notes, setNotes] = useState('')
  const [selectedModifiers, setSelectedModifiers] = useState<Map<number, SelectedModifier[]>>(new Map())

  // Reutilizamos el caché del menú ya cargado — sin llamada extra al backend
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['menu', menuId],
    queryFn: () => getMenu(Number(menuId)),
    enabled: !!menuId,
  })

  const product = categories
    .flatMap(c => c.products)
    .find(p => p.id === Number(menuProductId))

  if (isLoading) return <LoadingSpinner />
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <p className="text-5xl">😕</p>
        <h1 className="text-xl font-bold">Producto no encontrado</h1>
        <button onClick={() => navigate(-1)} className="text-orange-500 font-semibold">Volver</button>
      </div>
    )
  }

  const handleAdd = () => {
    const allSelected = Array.from(selectedModifiers.values()).flat()
    addItem({
      menuProductId: product.id,
      productName: product.name,
      price: product.price,
      notes,
      selectedModifiers: allSelected,
    })
    navigate(-1)
  }

  return (
    <div className="min-h-screen bg-white pb-32">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 z-10 bg-white rounded-full px-3 py-2 shadow-md text-sm text-gray-600"
      >
        ← Volver
      </button>

      {product.imageUrl ? (
        <img src={product.imageUrl} alt={product.name} className="w-full h-56 object-cover" />
      ) : (
        <div className="w-full h-32 bg-orange-50" />
      )}

      <div className="px-4 pt-4">
        <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
        {product.description && (
          <p className="text-gray-500 mt-2">{product.description}</p>
        )}
        <p className="text-xl font-bold text-orange-500 mt-2">${product.price.toFixed(2)}</p>

        <div className="mt-6">
          <h2 className="font-semibold text-gray-900 mb-2">Notas (opcional)</h2>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Ej: sin cebolla, bien cocido..."
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:border-orange-400"
            rows={3}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <button
          onClick={handleAdd}
          className="w-full bg-orange-500 text-white rounded-2xl py-4 font-semibold text-lg hover:bg-orange-600 transition-colors"
        >
          Agregar al pedido — ${product.price.toFixed(2)}
        </button>
      </div>
    </div>
  )
}
