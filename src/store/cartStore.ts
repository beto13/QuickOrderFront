import { create } from 'zustand'
import type { CartItem } from '../types'

// `create` define el estado y las acciones juntas.
// Zustand usa el patrón de "slice": estado + funciones que lo modifican en el mismo objeto.

interface CartState {
  tableId: number | null
  menuId: number | null
  items: CartItem[]

  setTable: (tableId: number, menuId: number) => void
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (menuProductId: number) => void
  updateQuantity: (menuProductId: number, quantity: number) => void
  clearCart: () => void

  // Computed: precio total del carrito
  total: () => number
}

// `create` recibe una función que recibe `set` y `get`.
// `set` actualiza el estado. `get` lee el estado actual dentro de una acción.
export const useCartStore = create<CartState>((set, get) => ({
  tableId: null,
  menuId: null,
  items: [],

  setTable: (tableId, menuId) => set({ tableId, menuId }),

  addItem: (newItem) => {
    const items = get().items
    // Si el producto ya está en el carrito, incrementamos la cantidad
    const existing = items.find(i => i.menuProductId === newItem.menuProductId)
    if (existing) {
      set({
        items: items.map(i =>
          i.menuProductId === newItem.menuProductId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
      })
    } else {
      set({ items: [...items, { ...newItem, quantity: 1 }] })
    }
  },

  removeItem: (menuProductId) =>
    set({ items: get().items.filter(i => i.menuProductId !== menuProductId) }),

  updateQuantity: (menuProductId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuProductId)
      return
    }
    set({
      items: get().items.map(i =>
        i.menuProductId === menuProductId ? { ...i, quantity } : i
      ),
    })
  },

  clearCart: () => set({ items: [], tableId: null, menuId: null }),

  total: () =>
    get().items.reduce((sum, item) => {
      const modifiersPrice = item.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0)
      return sum + (item.price + modifiersPrice) * item.quantity
    }, 0),
}))
