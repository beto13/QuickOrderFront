import { useNavigate, useLocation } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'

interface SideNavProps {
  collapsed: boolean
  onToggle: () => void
}

export default function SideNav({ collapsed, onToggle }: SideNavProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { menuId, orderId, items } = useCartStore()

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  const tabs = [
    {
      label: 'Menú',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h7" />
        </svg>
      ),
      path: menuId ? `/menu/${menuId}` : null,
      active: pathname.startsWith('/menu') || pathname.startsWith('/product'),
    },
    {
      label: 'Pedido',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      path: '/cart',
      active: pathname === '/cart',
      badge: itemCount > 0 ? itemCount : null,
    },
    {
      label: 'Seguimiento',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      path: orderId ? `/order/${orderId}` : null,
      active: pathname.startsWith('/order'),
    },
  ]

  return (
    <nav className={`flex-shrink-0 sticky top-0 h-screen bg-[#111] flex flex-col transition-all duration-300 ${collapsed ? 'w-14' : 'w-52'}`}>

      {/* Brand */}
      <div className="px-4 pt-6 pb-8">
        {!collapsed && (
          <>
            <p className="text-white font-bold text-base tracking-tight leading-tight">The Marshall's</p>
            <p className="text-gray-500 text-xs tracking-widest uppercase mt-0.5">Bar & Café</p>
          </>
        )}
        {collapsed && (
          <p className="text-white font-bold text-base text-center">M</p>
        )}
      </div>

      {/* Nav items */}
      <div className="flex flex-col gap-0.5 px-2 flex-1">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            disabled={!tab.path}
            onClick={() => tab.path && navigate(tab.path)}
            title={collapsed ? tab.label : undefined}
            className={`relative flex items-center gap-3 w-full py-2.5 px-3 rounded-lg transition-all text-sm
              ${tab.active ? 'bg-white text-black font-semibold' : 'text-gray-400 hover:text-white hover:bg-white/5'}
              ${!tab.path ? 'opacity-20 cursor-not-allowed' : ''}
              ${collapsed ? 'justify-center' : ''}`}
          >
            <span className="flex-shrink-0">{tab.icon}</span>
            {!collapsed && <span>{tab.label}</span>}
            {tab.badge != null && (
              <span className={`bg-yellow-400 text-black text-xs font-black rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0 ${collapsed ? 'absolute -top-0.5 -right-0.5' : 'ml-auto'}`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Toggle */}
      <button
        onClick={onToggle}
        className="m-3 p-2 rounded-lg text-gray-600 hover:text-gray-400 hover:bg-white/5 transition-colors flex items-center justify-center"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {collapsed
            ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 5l7 7-7 7" />
            : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 19l-7-7 7-7" />
          }
        </svg>
      </button>
    </nav>
  )
}
