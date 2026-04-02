import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMenu } from '../api/menus'
import CartButton from '../components/CartButton'
import LoadingSpinner from '../components/LoadingSpinner'
import type { MenuCategoryDto, MenuItemDto } from '../types'
import heroImg from '../assets/hero-burger.jpg'

export default function MenuPage() {
  const { menuId } = useParams<{ menuId: string }>()
  const navigate = useNavigate()
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['menu', menuId],
    queryFn: () => getMenu(Number(menuId)),
    enabled: !!menuId,
  })

  const visibleCategories = selectedCategoryId
    ? categories.filter(c => c.id === selectedCategoryId)
    : categories

  if (isLoading) return <LoadingSpinner text="Cargando menú..." />

  return (
    <div className="pb-32 bg-white min-h-screen">

      {/* Hero Header */}
      <div className="relative h-56 overflow-hidden">
        <img src={heroImg} alt="Restaurant" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 flex flex-col justify-end px-6 pb-8">
          <p className="text-[10px] text-yellow-400 uppercase tracking-[0.25em] mb-2">
            The Marshall's Bar
          </p>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none uppercase">
            Restaurant<br />Menu
          </h1>
        </div>
      </div>

      {/* Filtro de categorías */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 py-3">
        <div className="flex gap-2 overflow-x-auto px-5 scrollbar-hide">
          <CategoryPill
            label="Todo"
            active={selectedCategoryId === null}
            onClick={() => setSelectedCategoryId(null)}
          />
          {categories.map(cat => (
            <CategoryPill
              key={cat.id}
              label={cat.name}
              active={selectedCategoryId === cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
            />
          ))}
        </div>
      </div>

      {/* Secciones */}
      <div className="pt-8 pb-4 space-y-10 px-4">
        {visibleCategories.map(cat => (
          <CategorySection
            key={cat.id}
            category={cat}
            onProductClick={(productId) => navigate(`/product/${menuId}/${productId}`)}
          />
        ))}
      </div>

      <CartButton />
    </div>
  )
}

function CategorySection({
  category,
  onProductClick,
}: {
  category: MenuCategoryDto
  onProductClick: (productId: number) => void
}) {
  const coverImage = category.products.find(p => p.imageUrl)?.imageUrl ?? null

  return (
    <section className="flex items-stretch border border-gray-100 rounded-sm overflow-hidden shadow-sm">

      {/* Nombre de categoría — vertical izquierda */}
      <div className="bg-white flex items-center justify-center px-3 py-4 border-r border-gray-200 shrink-0">
        <span
          className="text-base font-black uppercase tracking-[0.25em] text-gray-800 whitespace-nowrap select-none"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          {category.name}
        </span>
      </div>

      {/* Centro: header + lista */}
      <div className="flex-1 min-w-0">
        {/* Header ITEM | PRICE */}
        <div className="flex items-center justify-between bg-yellow-400 px-3 py-3">
          <span className="text-xs font-black uppercase tracking-widest text-white ml-2">
            Item
          </span>
          <span className="text-xs font-black uppercase tracking-widest text-white">
            Precio
          </span>
        </div>

        {/* Productos */}
        <div className="divide-y divide-gray-100">
          {category.products.map(product => (
            <ProductRow
              key={product.id}
              product={product}
              onClick={() => onProductClick(product.id)}
            />
          ))}
        </div>
      </div>

      {/* Imagen de categoría — derecha */}
      {coverImage ? (
        <div className="w-28 shrink-0 overflow-hidden">
          <img
            src={coverImage}
            alt={category.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-28 shrink-0 bg-gray-100 flex flex-col items-center justify-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
          </svg>
          <span className="text-[9px] text-gray-300 font-medium uppercase tracking-wide text-center leading-tight">Sin imagen</span>
        </div>
      )}

    </section>
  )
}

function ProductRow({ product, onClick }: { product: MenuItemDto; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-start justify-between px-3 py-3 gap-3 group hover:bg-gray-50 transition-colors"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 leading-snug group-hover:text-yellow-600 transition-colors">
          {product.name}
        </p>
        {product.description && (
          <p className="text-xs text-gray-400 mt-1 leading-relaxed line-clamp-2">
            {product.description}
          </p>
        )}
      </div>
      <p className="text-sm font-bold text-gray-900 shrink-0 pt-0.5 tabular-nums">
        ${product.price.toLocaleString('es-AR')}
      </p>
    </button>
  )
}

function CategoryPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors ${
        active
          ? 'bg-yellow-400 text-black'
          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  )
}
