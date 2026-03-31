// App.tsx es el componente raíz. Configura:
//   - BrowserRouter: habilita la navegación por URL sin recargar la página (SPA)
//   - QueryClientProvider: da acceso a React Query a toda la app
//   - Routes: define qué componente renderizar según la URL actual

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import TablePage from './pages/TablePage'
import MenuPage from './pages/MenuPage'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import OrderStatusPage from './pages/OrderStatusPage'

// QueryClient guarda el caché de todas las queries.
// staleTime: 60s → los datos no se vuelven a pedir al backend por 60 segundos
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})

export default function App() {
  return (
    // QueryClientProvider envuelve toda la app para que cualquier componente
    // pueda usar `useQuery` y `useMutation`
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* El QR code apunta a /mesa/:tableNumber (ej: /mesa/5) */}
          <Route path="/mesa/:tableNumber" element={<TablePage />} />

          {/* Menú de un restaurante */}
          <Route path="/menu/:menuId" element={<MenuPage />} />

          {/* Detalle de un producto dentro de un menú */}
          <Route path="/product/:menuId/:menuProductId" element={<ProductPage />} />

          {/* Carrito */}
          <Route path="/cart" element={<CartPage />} />

          {/* Estado del pedido después de confirmar */}
          <Route path="/order/:orderId" element={<OrderStatusPage />} />

          {/* Cualquier ruta no definida redirige a /mesa/1 como demo */}
          <Route path="*" element={<Navigate to="/mesa/1" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
