import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import SideNav from './BottomNav'

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen bg-gray-900">
      <SideNav collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <main className="flex-1 min-w-0 bg-gray-50 rounded-l-2xl overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
