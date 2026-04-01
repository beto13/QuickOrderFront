import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMenu } from '../api/menus'
import ProductCard from '../components/ProductCard'
import CartButton from '../components/CartButton'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MenuPage() {
  const { menuId } = useParams<{ menuId: string }>()
  const navigate = useNavigate()
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)

  // El backend ya devuelve todo agrupado por categoría — una sola llamada
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['menu', menuId],
    queryFn: () => getMenu(Number(menuId)),
    enabled: !!menuId,
  })

  // Filtramos en el cliente (los datos ya están cargados, sin llamada extra)
  const visibleCategories = selectedCategoryId
    ? categories.filter(c => c.id === selectedCategoryId)
    : categories

  if (isLoading) return <LoadingSpinner text="Cargando menú..." />

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Menú</h1>
        </div>

        {/* Filtro de categorías */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3">
          <button
            onClick={() => setSelectedCategoryId(null)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategoryId === null
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Todos
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategoryId === cat.id
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Productos agrupados por categoría */}
      <div className="px-4 pt-4 space-y-6">
        {visibleCategories.map(cat => (
          <div key={cat.id}>
            <h2 className="text-lg font-semibold text-gray-700 mb-3">{cat.name}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {cat.products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={() => navigate(`/product/${menuId}/${product.id}`)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <p className="text-center text-gray-400 mt-20">No hay productos disponibles.</p>
      )}

      <CartButton />
    </div>
  )
}
