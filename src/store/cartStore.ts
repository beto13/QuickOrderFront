import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '../types'

interface CartState {
  tableId: number | null
  menuId: number | null
  orderId: number | null
  items: CartItem[]

  setTable: (tableId: number, menuId: number) => void
  setOrderId: (orderId: number) => void
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  removeItem: (menuProductId: number) => void
  updateQuantity: (menuProductId: number, quantity: number) => void
  clearCart: () => void

  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
  tableId: null,
  menuId: null,
  orderId: null,
  items: [],

  setTable: (tableId, menuId) => set({ tableId, menuId, orderId: null }),
  setOrderId: (orderId) => set({ orderId }),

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

  clearCart: () => set({ items: [] }),

  total: () =>
    get().items.reduce((sum, item) => {
      const modifiersPrice = item.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0)
      return sum + (item.price + modifiersPrice) * item.quantity
    }, 0),
    }),
    { name: 'quickorder-cart' }
  )
)
