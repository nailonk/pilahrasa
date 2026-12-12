import { useState } from 'react'
import { Plus } from 'lucide-react'
import { apiFetch } from '../../lib/api'

import TodoFilterBar from '../components/todo/todoFilterBar'
import TodoItemCard from '../components/todo/todoItemCard'
import TodoFormPage from '../components/todo/todoFormPage'

function formatDeadlineDisplay(isoString) {
  if (!isoString) return '-'

  const date = new Date(isoString)

  if (Number.isNaN(date.getTime())) {
    return String(isoString)
  }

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
    duration: minutes !== null ? `${minutes} menit` : '-',
    durationMinutes: minutes,
    deadline: formatDeadlineDisplay(row.deadline),
    rawDeadline: row.deadline || null,
    priority: row.priority || 'Sedang',
    completed: row.status === 'done' || row.status === 'completed',
    status: row.status || 'pending',
  }
}

// Normalisasi payload dari form agar sesuai dengan backend
function normalizeFormPayload(p) {
  // Durasi -> menit
  let minutes = null

  if (
    p.durationMinutes !== undefined &&
    p.durationMinutes !== null &&
    p.durationMinutes !== ''
  ) {
    minutes = Math.round(Number(p.durationMinutes))
  } else {
    let amount = p.duration_task ?? p.duration ?? p.durasi

    let unit =
      p.duration_unit ??
      p.durationUnit ??
      p.unit ??
      p.satuan ??
      p.duration_type

    if (typeof amount === 'string') {
      if (!unit && /jam|hour/i.test(amount)) {
        unit = 'jam'
      }

      amount = amount.replace(/[^\d.]/g, '')
    }

    const num = Number(amount)

    if (
      amount !== '' &&
      amount !== null &&
      amount !== undefined &&
      !Number.isNaN(num)
    ) {
      const isHour = /^(jam|hour|hours)$/i.test(
        String(unit || '').trim()
      )

      minutes = Math.round(isHour ? num * 60 : num)
    }
  }

  // Deadline
  let date =
    p.deadline_date ??
    p.deadlineDate ??
    p.date ??
    p.dueDate ??
    p.tanggal ??
    null

  let time =
    p.deadline_time ??
    p.deadlineTime ??
    p.time ??
    p.dueTime ??
    p.jam ??
    null

  if (
    (!date || !time) &&
    typeof p.deadline === 'string' &&
    p.deadline
  ) {
    const [d, t] = p.deadline.split(/[T ]/)

    if (!date && /^\d{4}-\d{2}-\d{2}$/.test(d || '')) {
      date = d
    }

    if (!time && t) {
      time = t.slice(0, 5)
    }
  }

  // Cadangan pencarian tanggal dan waktu
  if (!date || !time) {
    for (const value of Object.values(p)) {
      if (typeof value !== 'string') continue

      const v = value.trim()

      if (!date) {
        if (/^\d{4}-\d{2}-\d{2}/.test(v)) {
          date = v.slice(0, 10)
        } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(v)) {
          const [dd, mm, yyyy] = v.split('/')
          date = `${yyyy}-${mm}-${dd}`
        }
      }

      if (!time && /^\d{2}:\d{2}(:\d{2})?$/.test(v)) {
        time = v.slice(0, 5)
      }
    }
  }

  return {
    title: p.title,
    description: p.description || '',
    duration_task: minutes,
    duration_unit: 'menit',
    deadline_date: date || null,
    deadline_time: time ? String(time).slice(0, 5) : null,
  }
}

export default function TodoListPage({
  tasks = [],
  setTasks,
  onTaskCreatedWithDeadline,
  isLoading = false,
}) {
  const [errorMsg, setErrorMsg] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('Semua')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  // Filter data tugas
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTab =
      activeTab === 'Semua' ||
      (activeTab === 'Belum Selesai' && !task.completed) ||
      (activeTab === 'Selesai' && task.completed)

    return matchesSearch && matchesTab
  })

  // Toggle status tugas
  const handleToggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id)

    if (!task) return

    const newStatus = task.completed ? 'pending' : 'done'

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              status: newStatus,
            }
          : t
      )
    )

    try {
      await apiFetch(`/task/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
        }),
      })
    } catch (err) {
      console.error('TOGGLE TASK ERROR:', err)

      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: task.completed,
                status: task.status,
              }
            : t
        )
      )

      alert(err.message || 'Gagal memperbarui status tugas')
    }
  }

  // Hapus tugas
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Hapus tugas ini?')) return

    try {
      await apiFetch(`/task/${id}`, {
        method: 'DELETE',
      })

      setTasks((prev) =>
        prev.filter((task) => task.id !== id)
      )
    } catch (err) {
      console.error('DELETE TASK ERROR:', err)
      alert(err.message || 'Gagal menghapus tugas')
    }
  }

  // Buka form tambah
  const handleOpenAdd = () => {
    setEditingTask(null)
    setErrorMsg('')
    setIsFormOpen(true)
  }

  // Buka form edit
  const handleOpenEdit = (task) => {
    setEditingTask(task)
    setErrorMsg('')
    setIsFormOpen(true)
  }

  // Simpan tugas baru atau edit tugas
  const handleSaveTask = async (formPayload) => {
    try {
      setErrorMsg('')

      console.log('FORM PAYLOAD:', formPayload)

      const bodyToSend = normalizeFormPayload(formPayload)

      console.log('BODY KE BACKEND:', bodyToSend)

      if (editingTask) {
        // Update tugas
        const json = await apiFetch(`/task/${editingTask.id}`, {
          method: 'PUT',
          body: JSON.stringify(bodyToSend),
        })

        const updatedTask = mapDbTaskToUi(json.data)

        setTasks((prev) =>
          prev.map((task) =>
            task.id === updatedTask.id ? updatedTask : task
          )
        )
      } else {
        // Tambah tugas
        const json = await apiFetch('/task/tambah', {
          method: 'POST',
          body: JSON.stringify(bodyToSend),
        })

        const newTask = mapDbTaskToUi(json.data)

        setTasks((prev) => [newTask, ...prev])

        // Tawarkan koneksi Calendar jika tugas memiliki deadline
        if (bodyToSend.deadline_date) {
          onTaskCreatedWithDeadline?.()
        }
      }

      setIsFormOpen(false)
      setEditingTask(null)
      setErrorMsg('')
    } catch (err) {
      console.error('SAVE TASK ERROR:', err)

      setErrorMsg(err.message || 'Gagal menyimpan tugas')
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
              <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">
                To-Do List
              </h1>

              <p className="text-[13px] text-[#887b91]">
                Atur dan kelola semua tugasmu.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="primary-button"
            >
              <Plus size={15} />
              Tambah Tugas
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
            ) : filteredTasks.length > 0 ? (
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
