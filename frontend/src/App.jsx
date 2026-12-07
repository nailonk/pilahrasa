import { useState } from 'react'
import Sidebar from './assets/components/dashboard/sidebar'
import Navbar from './assets/components/dashboard/navbar'
import Dashboard from './assets/pages/dashboard'

export default function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#fff9fc]">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="min-h-screen md:ml-[156px]">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        {activePage === 'Dashboard' ? (
          <Dashboard />
        ) : (
          <main className="page-content">
            <div className="panel p-8">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-pink-400">Pilahrasa</p>
              <h1 className="mt-2 text-2xl font-bold">{activePage}</h1>
              <p className="mt-2 text-sm text-[#887b91]">
                Halaman {activePage} masih berupa tampilan frontend. Kamu bisa mengembangkan halaman ini
                atau menghubungkannya dengan backend nantinya.
              </p>
              <button className="primary-button mt-6" onClick={() => setActivePage('Dashboard')}>
                Kembali ke Dashboard
              </button>
            </div>
          </main>
        )}
      </div>
    </div>
  )
}
