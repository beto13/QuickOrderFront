import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMenu, getProductModifiers } from '../api/menus'
import { useCartStore } from '../store/cartStore'
import LoadingSpinner from '../components/LoadingSpinner'
import type { SelectedModifier } from '../types'

export default function ProductPage() {
  const { menuId, menuProductId } = useParams<{ menuId: string; menuProductId: string }>()
  const navigate = useNavigate()
  const addItem = useCartStore(s => s.addItem)

  const [notes, setNotes] = useState('')
  const [selectedModifiers, setSelectedModifiers] = useState<Map<number, SelectedModifier[]>>(new Map())

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['menu', menuId],
    queryFn: () => getMenu(Number(menuId)),
    enabled: !!menuId,
  })

  const product = categories
    .flatMap(c => c.products)
    .find(p => p.id === Number(menuProductId))

  // Imagen de fallback: primera imagen disponible en la misma categoría
  const categoryImage = categories
    .find(c => c.id === product?.categoryId)
    ?.products.find(p => p.imageUrl)?.imageUrl ?? null

  const heroImage = product?.imageUrl ?? categoryImage

  const { data: modifierGroups = [] } = useQuery({
    queryKey: ['modifiers', menuId, menuProductId],
    queryFn: () => getProductModifiers(Number(menuId), Number(menuProductId)),
    enabled: !!product?.hasModifierGroups,
  })

  const extraPrice = Array.from(selectedModifiers.values())
    .flat()
    .reduce((sum, m) => sum + m.extraPrice, 0)

  const total = (product?.price ?? 0) + extraPrice

  if (isLoading) return <LoadingSpinner />
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
        <p className="text-5xl">😕</p>
        <h1 className="text-xl font-bold">Producto no encontrado</h1>
        <button onClick={() => navigate(-1)} className="text-yellow-500 font-semibold">Volver</button>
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
    <div className="flex flex-col min-h-screen bg-white">

      {/* Hero imagen */}
      <div className="relative w-full h-64 shrink-0">
        {heroImage ? (
          <img src={heroImage} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
            </svg>
          </div>
        )}
        {/* Overlay oscuro + botón volver */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 shadow text-sm font-medium text-gray-700 flex items-center gap-1"
        >
          ← Volver
        </button>
        {/* Badge de categoría */}
        <span className="absolute bottom-3 left-4 bg-yellow-400 text-black text-[10px] font-black uppercase tracking-widest px-2 py-1">
          {product.categoryName}
        </span>
      </div>

      {/* Contenido */}
      <div className="flex-1 px-5 pt-12 pb-6 space-y-10">

        {/* Nombre y precio */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-black text-gray-900 leading-tight">{product.name}</h1>
            {product.description && (
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">{product.description}</p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-2xl font-black text-gray-900">${product.price.toLocaleString('es-AR')}</p>
          </div>
        </div>

        {/* Grupos de modificadores */}
        {modifierGroups.map(group => {
          const selected = selectedModifiers.get(group.id) ?? []
          return (
            <div key={group.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-gray-900">{group.name}</h2>
                  {group.isRequired && (
                    <span className="text-[10px] bg-yellow-400 text-black font-black px-2 py-0.5 uppercase tracking-wide">
                      Requerido
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-400">
                  {group.maxSelections === 1 ? 'Elegí 1' : `Hasta ${group.maxSelections}`}
                </span>
              </div>
              <div className="space-y-2">
                {group.options.map(option => {
                  const isSelected = selected.some(s => s.modifierId === option.id)
                  const toggle = () => {
                    const next = new Map(selectedModifiers)
                    if (isSelected) {
                      next.set(group.id, selected.filter(s => s.modifierId !== option.id))
                    } else if (group.maxSelections === 1) {
                      next.set(group.id, [{
                        modifierId: option.id, modifierName: option.name,
                        extraPrice: option.extraPrice, groupId: group.id,
                      }])
                    } else if (selected.length < group.maxSelections) {
                      next.set(group.id, [...selected, {
                        modifierId: option.id, modifierName: option.name,
                        extraPrice: option.extraPrice, groupId: group.id,
                      }])
                    }
                    setSelectedModifiers(next)
                  }
                  return (
                    <button
                      key={option.id}
                      onClick={toggle}
                      className={`w-full flex items-center justify-between px-4 py-3 border-b transition-colors text-left ${
                        isSelected
                          ? 'border-yellow-400 bg-yellow-50'
                          : 'border-gray-100 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-yellow-400 bg-yellow-400' : 'border-gray-300'
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span className="text-sm font-medium text-gray-800">{option.name}</span>
                      </div>
                      {option.extraPrice > 0 && (
                        <span className="text-sm text-gray-600 font-semibold">+${option.extraPrice.toLocaleString('es-AR')}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        {/* Notas */}
        <div className="space-y-2">
          <h2 className="font-bold text-gray-900">Notas <span className="text-gray-400 font-normal text-sm">(opcional)</span></h2>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Ej: sin cebolla, bien cocido..."
            className="w-full border border-gray-200 p-4 text-sm resize-none focus:outline-none focus:border-yellow-400 transition-colors bg-gray-50 rounded-sm"
            rows={3}
          />
        </div>

      </div>

      {/* Botón sticky — respeta el layout del sidebar */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4">
        <button
          onClick={handleAdd}
          className="w-full bg-yellow-400 text-black rounded-sm py-4 font-black text-base uppercase tracking-wide hover:bg-yellow-300 transition-colors"
        >
          Agregar al pedido — ${total.toLocaleString('es-AR')}
        </button>
      </div>

    </div>
  )
}
