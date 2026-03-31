// Pantalla principal del menú: muestra categorías y productos.
// El usuario puede filtrar por categoría y tap en un producto para ver detalle.

import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMenuProducts } from '../api/menus'
import ProductCard from '../components/ProductCard'
import CartButton from '../components/CartButton'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MenuPage() {
  const { menuId } = useParams<{ menuId: string }>()
  const navigate = useNavigate()
  // `useState` es el hook básico de React para estado local del componente.
  // Devuelve [valorActual, funcionParaCambiar]. Cuando cambia, el componente se re-renderiza.
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['menu-products', menuId, selectedCategory],
    queryFn: () => getMenuProducts(Number(menuId), selectedCategory ?? undefined),
    enabled: !!menuId,
  })

  // Derivamos las categorías únicas del listado de productos.
  // `reduce` construye un Map para evitar duplicados, luego lo convertimos a array.
  const categories = Array.from(
    products.reduce((map, p) => {
      if (!map.has(p.categoryId)) map.set(p.categoryId, p.categoryName)
      return map
    }, new Map<number, string>())
  ).map(([id, name]) => ({ id, name }))

  if (isLoading) return <LoadingSpinner text="Cargando menú..." />

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Menú</h1>
        </div>

        {/* Filtro de categorías — scroll horizontal en mobile */}
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === null
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid de productos */}
      <div className="px-4 pt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {products.map(product => (
          // `key` es obligatorio en listas: ayuda a React a identificar qué cambió
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => navigate(`/product/${menuId}/${product.id}`)}
          />
        ))}
      </div>

      {products.length === 0 && (
        <p className="text-center text-gray-400 mt-20">No hay productos disponibles.</p>
      )}

      {/* Botón flotante del carrito */}
      <CartButton />
    </div>
  )
}
