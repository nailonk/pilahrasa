import { useState } from 'react'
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
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-pink-400">Pilahrasa</p>
              <h1 className="mt-2 text-2xl font-bold">{activePage}</h1>
              <p className="mt-2 text-sm text-[#887b91]">
                Halaman {activePage} masih berupa tampilan frontend.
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