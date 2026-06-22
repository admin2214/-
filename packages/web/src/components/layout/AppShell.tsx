import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { BottomNav } from './BottomNav'

export function AppShell() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pb-20 lg:pb-6 px-4 py-4 max-w-4xl mx-auto w-full">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
