import { useNavigate, useLocation } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'

export default function TopNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { menuId, orderId, items } = useCartStore()

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <header className="sticky top-0 z-50 bg-orange-500 text-white shadow-md">
      <div className="flex items-center justify-between px-6 h-14">
        {/* Logo */}
        <button
          onClick={() => menuId && navigate(`/menu/${menuId}`)}
          className="font-bold text-xl tracking-tight"
        >
          QuickOrder
        </button>

        {/* Acciones */}
        <div className="flex items-center gap-1">
          {menuId && (
            <NavBtn
              active={pathname.startsWith('/menu') || pathname.startsWith('/product')}
              onClick={() => navigate(`/menu/${menuId}`)}
              title="Menú"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              <span className="text-xs font-medium">Menú</span>
            </NavBtn>
          )}

          <NavBtn
            active={pathname === '/cart'}
            onClick={() => navigate('/cart')}
            title="Pedido"
          >
            <div className="relative">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-white text-orange-500 text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </div>
            <span className="text-xs font-medium">Pedido</span>
          </NavBtn>

          {orderId && (
            <NavBtn
              active={pathname.startsWith('/order')}
              onClick={() => navigate(`/order/${orderId}`)}
              title="Seguimiento"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="text-xs font-medium">Pedido</span>
            </NavBtn>
          )}
        </div>
      </div>
    </header>
  )
}

function NavBtn({ active, onClick, title, children }: {
  active: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors ${
        active ? 'bg-white/20' : 'hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  )
}
