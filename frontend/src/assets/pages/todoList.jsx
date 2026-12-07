import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import TodoFilterBar from '../components/todo/todoFilterBar'
import TodoItemCard from '../components/todo/todoItemCard'
import TodoFormPage from '../components/todo/todoFormPage'

const initialTodoList = [
  {
    id: 1,
    title: 'Mengirim Email Konfirmasi Jadwal',
    description: 'Konfirmasi jadwal sesi evaluasi mingguan bersama tim.',
    duration: '15 menit',
    deadline: '2026-12-03, 15:00',
    priority: 'Sedang',
    completed: true,
  },
  {
    id: 2,
    title: 'Menyusun Laporan Mingguan',
    description: 'Rekap capaian kerja tim minggu pertama Desember dan lampirkan metrik fokus.',
    duration: '45 menit',
    deadline: '2026-12-04, 14:00',
    priority: 'Sangat Mendesak',
    completed: false,
  },
  {
    id: 3,
    title: 'Revisi Desain Presentasi Klien',
    description: 'Perbarui palet warna slide ringkasan dan rapikan grafik perbandingan.',
    duration: '60 menit',
    deadline: '2026-12-04, 17:00',
    priority: 'Mendesak',
    completed: false,
  },
  {
    id: 4,
    title: 'Merapikan Catatan Rapat Tim',
    description: 'Rangkum poin keputusan utama dan bagikan ke folder dokumentasi.',
    duration: '25 menit',
    deadline: '2026-12-05, 10:00',
    priority: 'Sedang',
    completed: false,
  },
  {
    id: 5,
    title: 'Membaca Artikel Riset UX',
    description: 'Catat tiga insight utama tentang kebiasaan fokus pengguna aplikasi produktivitas.',
    duration: '30 menit',
    deadline: '2026-12-07, 16:00',
    priority: 'Rendah',
    completed: false,
  },
]

export default function TodoListPage() {
  const [tasks, setTasks] = useState(initialTodoList)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('Semua')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())

      if (activeTab === 'Belum Selesai') return !task.completed && matchesSearch
      if (activeTab === 'Selesai') return task.completed && matchesSearch
      return matchesSearch
    })
  }, [tasks, searchQuery, activeTab])

  const handleToggleTask = (id) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    )
  }

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  const handleOpenAdd = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleSaveTask = (savedTask) => {
    if (editingTask) {
      setTasks((prev) => prev.map((t) => (t.id === savedTask.id ? savedTask : t)))
    } else {
      setTasks((prev) => [savedTask, ...prev])
    }
    setIsFormOpen(false)
    setEditingTask(null)
  }

  return (
    <main className="page-content">
      {isFormOpen ? (
        <TodoFormPage
          onCancel={() => {
            setIsFormOpen(false)
            setEditingTask(null)
          }}
          onSave={handleSaveTask}
          editingTask={editingTask}
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">To-Do List</h1>
              <p className="text-[13px] text-[#887b91]">Atur dan kelola semua tugasmu.</p>
            </div>

            <button type="button" onClick={handleOpenAdd} className="primary-button">
              <Plus size={15} /> Tambah Tugas
            </button>
          </div>

          <TodoFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          <div className="space-y-3">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <TodoItemCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteTask}
                />
              ))
            ) : (
              <div className="panel p-8 text-center text-[13px] text-[#887b91]">
                Tidak ada tugas yang ditemukan.
              </div>
            )}
          </div>
        </>
      )}
    </main>
  )
}