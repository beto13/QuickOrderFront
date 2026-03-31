// Pantalla de detalle de producto: muestra imagen, descripción, modificadores y botón agregar.
// Los modificadores son tipo "¿Cómo querés la carne?" con opciones radio o checkbox.

import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProductDetail } from '../api/menus'
import { useCartStore } from '../store/cartStore'
import LoadingSpinner from '../components/LoadingSpinner'
import type { SelectedModifier } from '../types'

export default function ProductPage() {
  const { menuId, menuProductId } = useParams<{ menuId: string; menuProductId: string }>()
  const navigate = useNavigate()
  const addItem = useCartStore(s => s.addItem)

  const [notes, setNotes] = useState('')
  // Guardamos los modificadores seleccionados como un Map: groupId → SelectedModifier[]
  // Así manejamos fácilmente grupos con selección única (radio) o múltiple (checkbox)
  const [selectedModifiers, setSelectedModifiers] = useState<Map<number, SelectedModifier[]>>(new Map())

  const { data, isLoading } = useQuery({
    queryKey: ['product-detail', menuId, menuProductId],
    queryFn: () => getProductDetail(Number(menuId), Number(menuProductId)),
    enabled: !!menuId && !!menuProductId,
  })

  if (isLoading) return <LoadingSpinner />
  if (!data) return null

  const { menuProduct, modifierGroups } = data

  const toggleModifier = (groupId: number, modifier: SelectedModifier, _isRequired: boolean, maxSelections: number) => {
    setSelectedModifiers(prev => {
      const next = new Map(prev)
      const current = next.get(groupId) ?? []
      const alreadySelected = current.find(m => m.modifierId === modifier.modifierId)

      if (alreadySelected) {
        // Deseleccionar (solo si el grupo no es requerido con mínimo 1)
        next.set(groupId, current.filter(m => m.modifierId !== modifier.modifierId))
      } else if (maxSelections === 1) {
        // Selección única: reemplaza la anterior (comportamiento radio)
        next.set(groupId, [modifier])
      } else {
        // Selección múltiple: agrega si no superamos el máximo
        if (current.length < maxSelections) {
          next.set(groupId, [...current, modifier])
        }
      }
      return next
    })
  }

  // Validación: todos los grupos requeridos deben tener al menos la cantidad mínima seleccionada
  const isValid = modifierGroups
    .filter(g => g.isRequired)
    .every(g => (selectedModifiers.get(g.id)?.length ?? 0) >= g.minSelections)

  const handleAdd = () => {
    const allSelected = Array.from(selectedModifiers.values()).flat()
    addItem({
      menuProductId: menuProduct.id,
      productName: menuProduct.productName,
      price: menuProduct.price,
      notes,
      selectedModifiers: allSelected,
    })
    navigate(-1) // volver a la pantalla anterior
  }

  const extraPrice = Array.from(selectedModifiers.values())
    .flat()
    .reduce((sum, m) => sum + m.extraPrice, 0)

  return (
    <div className="min-h-screen bg-white pb-32">
      {/* Botón volver */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 z-10 bg-white rounded-full p-2 shadow-md"
      >
        ← Volver
      </button>

      {/* Imagen */}
      {menuProduct.productImageUrl ? (
        <img
          src={menuProduct.productImageUrl}
          alt={menuProduct.productName}
          className="w-full h-56 object-cover"
        />
      ) : (
        <div className="w-full h-32 bg-orange-50" />
      )}

      <div className="px-4 pt-4">
        <h1 className="text-2xl font-bold text-gray-900">{menuProduct.productName}</h1>
        {menuProduct.productDescription && (
          <p className="text-gray-500 mt-2">{menuProduct.productDescription}</p>
        )}
        <p className="text-xl font-bold text-orange-500 mt-2">${menuProduct.price.toFixed(2)}</p>

        {/* Modificadores */}
        {modifierGroups.map(group => {
          const currentSelected = selectedModifiers.get(group.id) ?? []
          return (
            <div key={group.id} className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="font-semibold text-gray-900">{group.name}</h2>
                {group.isRequired && (
                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                    Requerido
                  </span>
                )}
                {group.maxSelections > 1 && (
                  <span className="text-xs text-gray-400">
                    Elegí hasta {group.maxSelections}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {group.modifiers.filter(m => m.isAvailable).map(modifier => {
                  const isSelected = currentSelected.some(m => m.modifierId === modifier.id)
                  return (
                    <button
                      key={modifier.id}
                      onClick={() =>
                        toggleModifier(
                          group.id,
                          {
                            modifierId: modifier.id,
                            modifierName: modifier.name,
                            extraPrice: modifier.extraPrice,
                            groupId: group.id,
                          },
                          group.isRequired,  // pasado pero no usado — reservado para validación futura
                          group.maxSelections
                        )
                      }
                      className={`w-full flex justify-between items-center p-3 rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-gray-900">{modifier.name}</span>
                      {modifier.extraPrice > 0 && (
                        <span className="text-orange-500 font-medium">
                          +${modifier.extraPrice.toFixed(2)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        {/* Notas */}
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

      {/* Botón agregar fijo al fondo */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <button
          onClick={handleAdd}
          disabled={!isValid}
          className="w-full bg-orange-500 text-white rounded-2xl py-4 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-600 transition-colors"
        >
          Agregar al pedido — ${(menuProduct.price + extraPrice).toFixed(2)}
        </button>
      </div>
    </div>
  )
}
