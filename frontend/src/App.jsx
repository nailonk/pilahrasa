import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Login from './assets/pages/login'

import Sidebar from './assets/components/dashboard/sidebar'
import Navbar from './assets/components/dashboard/navbar'
import Dashboard from './assets/pages/dashboard'
import TodoListPage from './assets/pages/todoList'
import TodoFormPage from './assets/components/todo/todoFormPage'
import PomodoroPage from './assets/pages/pomodoro'

export default function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tasks, setTasks] = useState([])
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleGoogleLogin = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: {
        prompt: 'select_account',
      },
    },
  })

  if (error) {
    alert(`Login gagal: ${error.message}`)
  }
}
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(`Logout gagal: ${error.message}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff9fc]">
        <p className="text-gray-500">Memuat Pilah Rasa...</p>
      </div>
    )
  }

  if (!session) {
    return <Login onLogin={handleGoogleLogin} />
  }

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

        <div className="flex justify-end px-6 pt-3">
          <button
            onClick={handleLogout}
            className="text-sm font-semibold text-pink-500 hover:text-pink-700"
          >
            Keluar
          </button>
        </div>

        {activePage === 'Dashboard' ? (
          <Dashboard
            onNavigateToTodo={() => setActivePage('To-Do List')}
            onOpenAddForm={() => setActivePage('Tambah Tugas')}
          />
        ) : activePage === 'To-Do List' ? (
          <TodoListPage
            onOpenAddForm={() => setActivePage('Tambah Tugas')}
          />
        ) : activePage === 'Tambah Tugas' ? (
          <main className="page-content">
            <TodoFormPage
              onCancel={() => setActivePage('To-Do List')}
              onSave={(newTask) => {
                console.log('Tugas disimpan:', newTask)
                setActivePage('To-Do List')
              }}
            />
          </main>
        ) : activePage === 'Pomodoro' ? (
          <PomodoroPage tasks={tasks} />
        ) : (
          <main className="page-content">
            <div className="panel p-8">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-pink-400">
                Pilahrasa
              </p>

              <h1 className="mt-2 text-2xl font-bold">{activePage}</h1>

              <p className="mt-2 text-sm text-[#887b91]">
                Halaman {activePage} masih berupa tampilan frontend.
              </p>

              <button
                className="primary-button mt-6"
                onClick={() => setActivePage('Dashboard')}
              >
                Kembali ke Dashboard
              </button>
            </div>
          </main>
        )}
      </div>
    </div>
  )
}
