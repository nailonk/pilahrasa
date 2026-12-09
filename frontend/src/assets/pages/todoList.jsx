import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import TodoFilterBar from '../components/todo/todoFilterBar'
import TodoItemCard from '../components/todo/todoItemCard'
import TodoFormPage from '../components/todo/todoFormPage'

const API_BASE_URL = import.meta.env.VITE_API_URL 

function formatDeadlineDisplay(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return String(isoString)

  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')

  return `${yyyy}-${mm}-${dd}, ${hh}:${min}`
}

function mapDbTaskToUi(row) {
  const minutes = row.duration_minutes ?? row.duration_task ?? null
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    duration: minutes ? `${minutes} menit` : '-',
    durationMinutes: minutes,
    deadline: formatDeadlineDisplay(row.deadline),
    rawDeadline: row.deadline || null,
    priority: row.priority || 'Sedang',
    completed: row.status === 'completed',
    status: row.status || 'pending',
  }
}

export default function TodoListPage() {
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('Semua')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  // Ambil user_id yang sedang login (sesuaikan dengan penyimpanan user di aplikasi kamu)
  const userId = useMemo(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null')
      return savedUser?.id || localStorage.getItem('user_id') || null
    } catch {
      return localStorage.getItem('user_id') || null
    }
  }, [])

  const fetchTasks = useCallback(async () => {
    if (!userId) {
      setIsLoading(false)
      setErrorMsg('user_id belum ditemukan. Pastikan sudah login.')
      return
    }

    try {
      setIsLoading(true)
      setErrorMsg('')

      const params = new URLSearchParams({ user_id: String(userId) })
      if (activeTab === 'Belum Selesai') params.set('status', 'pending')
      if (activeTab === 'Selesai') params.set('status', 'completed')
      if (searchQuery.trim()) params.set('search', searchQuery.trim())

      const res = await fetch(`${API_BASE_URL}/tasks?${params.toString()}`)
      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.message || 'Gagal memuat daftar tugas')
      }

      const mapped = Array.isArray(json.data) ? json.data.map(mapDbTaskToUi) : []
      setTasks(mapped)
    } catch (err) {
      console.error(err)
      setErrorMsg(err.message || 'Terjadi kesalahan saat mengambil tugas')
    } finally {
      setIsLoading(false)
    }
  }, [userId, activeTab, searchQuery])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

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

  // Dipanggil saat submit form tambah / edit tugas di TodoFormPage
  const handleSaveTask = async (formPayload) => {
    if (!userId) {
      alert('user_id tidak ditemukan, silakan login ulang.')
      return
    }

    try {
      // Sesuaikan field dari form ke payload backend
      const durationValue =
        formPayload.duration_task ??
        formPayload.durationMinutes ??
        (typeof formPayload.duration === 'string'
          ? formPayload.duration.replace(/\D/g, '')
          : formPayload.duration)

      const bodyToSend = {
        user_id: userId,
        title: formPayload.title,
        description: formPayload.description || '',
        duration_task: durationValue ? Number(durationValue) : null,
        deadline_date: formPayload.deadline_date || formPayload.date || null,
        deadline_time: formPayload.deadline_time || formPayload.time || null,
        deadline: formPayload.deadline || null,
      }

      const res = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyToSend),
      })

      const json = await res.json()
      if (!res.ok) {
        throw new Error(json.message || 'Gagal menyimpan tugas ke database')
      }

      const createdUiTask = mapDbTaskToUi(json.data)
      setTasks((prev) => [createdUiTask, ...prev])
      setIsFormOpen(false)
      setEditingTask(null)
    } catch (err) {
      console.error(err)
      alert(err.message || 'Gagal menyimpan tugas')
    }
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

          {errorMsg && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            {isLoading ? (
              <div className="panel p-8 text-center text-[13px] text-[#887b91]">
                Memuat daftar tugas...
              </div>
            ) : tasks.length > 0 ? (
              tasks.map((task) => (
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