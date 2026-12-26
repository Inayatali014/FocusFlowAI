import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { QuickAddTaskModal } from '../components/layout/QuickAddTaskModal'
import { Sidebar } from '../components/layout/Sidebar'
import { ToastBanner } from '../components/layout/ToastBanner'
import { Topbar } from '../components/layout/Topbar'

export function AppLayout() {
  const { pathname } = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <div className="flex min-h-screen w-full bg-[var(--ff-bg-main)] text-[var(--ff-text-primary)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={pathname} className="ff-page-enter mx-auto max-w-[1360px]">
            <Outlet />
          </div>
        </main>
      </div>

      <QuickAddTaskModal />
      <ToastBanner />
    </div>
  )
}
