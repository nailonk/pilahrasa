import { useState, useRef } from 'react'
import {
  Plus,
  ListTodo,
  CircleCheck,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react'

import { apiFetch } from '../../lib/api'

import TodoFilterBar from '../components/todo/todoFilterBar'
import TodoItemCard from '../components/todo/todoItemCard'
import TodoFormPage from '../components/todo/todoFormPage'

function sortTasksForDisplay(taskList) {
  return taskList
    .map((task, index) => ({ task, index }))
    .sort((a, b) => {
      const aDone = Boolean(a.task.completed)
      const bDone = Boolean(b.task.completed)

      if (aDone !== bDone) {
        return aDone ? 1 : -1
      }

      return a.index - b.index
    })
    .map(item => item.task)
}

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

function normalizeFormPayload(p) {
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

function SummaryCard({ icon: Icon, iconClass = 'text-[#2A3D34]', label, value, description }) {
  return (
    <div
      style={{ backgroundColor: '#F5F4F2' }}
      className="flex items-center gap-2.5 rounded-2xl border border-[#D99BA8]/75 p-3 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
    >
      <div
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D99BA8]/70 ${iconClass}`}
      >
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-medium text-[#2A3D34]/70">
          {label}
        </p>

        <p className="text-base font-bold text-[#2A3D34]">
          {value}
        </p>

        <p className="text-[9px] text-[#2A3D34]/60">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function TodoListPage({
  tasks = [],
  setTasks,
  onTaskCreatedWithDeadline,
  isLoading = false,
}) {
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('Semua')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const showToast = (type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current)
    }

    setToast({ type, message })

    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, 3500)
  }

  const completedCount = tasks.filter(
    task => task.completed
  ).length

  const pendingCount = tasks.length - completedCount

  const filteredTasks = sortTasksForDisplay(
    tasks.filter(task => {
      const query = searchQuery.toLowerCase()

      const matchesSearch =
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query)

      const matchesTab =
        activeTab === 'Semua' ||
        (activeTab === 'Belum Selesai' && !task.completed) ||
        (activeTab === 'Selesai' && task.completed)

      return matchesSearch && matchesTab
    })
  )

  const handleToggleTask = async id => {
    const task = tasks.find(t => t.id === id)
    if (!task) return

    const newStatus = task.completed ? 'pending' : 'done'

    setTasks(prev =>
      prev.map(t =>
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

      showToast(
        'success',
        newStatus === 'done'
          ? 'Tugas ditandai selesai!'
          : 'Status tugas dikembalikan ke belum selesai.'
      )
    } catch (err) {
      console.error('TOGGLE TASK ERROR:', err)

      setTasks(prev =>
        prev.map(t =>
          t.id === id
            ? {
                ...t,
                completed: task.completed,
                status: task.status,
              }
            : t
        )
      )

      showToast(
        'error',
        err.message || 'Gagal memperbarui status tugas.'
      )
    }
  }

  const handleDeleteTask = async id => {
    if (!window.confirm('Hapus tugas ini?')) return

    const previousTasks = [...tasks]

    setTasks(prev => prev.filter(task => task.id !== id))

    try {
      await apiFetch(`/task/${id}`, {
        method: 'DELETE',
      })

      showToast('success', 'Tugas berhasil dihapus.')
    } catch (err) {
      console.error('DELETE TASK ERROR:', err)

      setTasks(previousTasks)

      showToast(
        'error',
        err.message || 'Gagal menghapus tugas.'
      )
    }
  }

  const handleOpenAdd = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = task => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleSaveTask = async formPayload => {
    const bodyToSend = normalizeFormPayload(formPayload)

    const rawDeadline =
      bodyToSend.deadline_date && bodyToSend.deadline_time
        ? `${bodyToSend.deadline_date}T${bodyToSend.deadline_time}`
        : bodyToSend.deadline_date || null

    if (editingTask) {
      const targetTask = editingTask

      const optimisticUpdated = {
        ...targetTask,
        title: bodyToSend.title,
        description: bodyToSend.description,
        duration:
          bodyToSend.duration_task !== null
            ? `${bodyToSend.duration_task} menit`
            : '-',
        durationMinutes: bodyToSend.duration_task,
        deadline: formatDeadlineDisplay(rawDeadline),
        rawDeadline,
        priority: formPayload.priority || targetTask.priority || 'Sedang',
      }

      setTasks(prev =>
        prev.map(task =>
          task.id === targetTask.id ? optimisticUpdated : task
        )
      )

      setIsFormOpen(false)
      setEditingTask(null)

      try {
        const json = await apiFetch(`/task/${targetTask.id}`, {
          method: 'PUT',
          body: JSON.stringify(bodyToSend),
        })

        if (json?.data) {
          const syncedTask = mapDbTaskToUi(json.data)

          setTasks(prev =>
            prev.map(task =>
              task.id === targetTask.id ? syncedTask : task
            )
          )
        }

        showToast('success', 'Perubahan tugas berhasil disimpan!')
      } catch (err) {
        console.error('SAVE TASK ERROR:', err)

        setTasks(prev =>
          prev.map(task =>
            task.id === targetTask.id ? targetTask : task
          )
        )

        showToast(
          'error',
          err.message === 'Failed to fetch'
            ? 'Gagal terhubung ke server. Pastikan backend aktif.'
            : err.message || 'Gagal menyimpan perubahan tugas.'
        )
      }
    } else {
      const tempId = `temp-${Date.now()}`

      const optimisticTask = {
        id: tempId,
        title: bodyToSend.title,
        description: bodyToSend.description,
        duration:
          bodyToSend.duration_task !== null
            ? `${bodyToSend.duration_task} menit`
            : '-',
        durationMinutes: bodyToSend.duration_task,
        deadline: formatDeadlineDisplay(rawDeadline),
        rawDeadline,
        priority: formPayload.priority || 'Sedang',
        completed: false,
        status: 'pending',
      }

      setTasks(prev => [optimisticTask, ...prev])

      setIsFormOpen(false)
      setEditingTask(null)

      try {
        const json = await apiFetch('/task/tambah', {
          method: 'POST',
          body: JSON.stringify(bodyToSend),
        })

        if (json?.data) {
          const savedTask = mapDbTaskToUi(json.data)

          setTasks(prev =>
            prev.map(task =>
              task.id === tempId ? savedTask : task
            )
          )
        }

        if (bodyToSend.deadline_date) {
          onTaskCreatedWithDeadline?.()
        }

        showToast('success', 'Tugas baru berhasil ditambahkan!')
      } catch (err) {
        console.error('SAVE TASK ERROR:', err)

        setTasks(prev =>
          prev.filter(task => task.id !== tempId)
        )

        showToast(
          'error',
          err.message === 'Failed to fetch'
            ? 'Server tidak terhubung (ERR_CONNECTION_REFUSED). Pastikan backend sudah jalan.'
            : err.message || 'Gagal menambahkan tugas.'
        )
      }
    }
  }

  return (
    <main className="page-content relative space-y-4">

      {/* Toast Notification */}
      {toast && (
        <div
          role="alert"
          style={
            toast.type === 'success'
              ? { backgroundColor: '#F5F4F2', color: '#2A3D34' }
              : undefined
          }
          className={`fixed right-5 top-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-[11px] font-medium shadow-lg transition-all ${
            toast.type === 'success'
              ? 'border-[#D99BA8]'
              : 'border-[#D99BA8] bg-[#F4D6DC] text-[#2A3D34]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2
              size={15}
              className="shrink-0 text-[#788E6C]"
            />
          ) : (
            <AlertCircle
              size={15}
              className="shrink-0 text-[#2A3D34]"
            />
          )}

          <p className="flex-1 leading-snug">
            {toast.message}
          </p>

          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer rounded-lg p-1 text-[#2A3D34]/70 transition hover:bg-[#F4D6DC]/60 hover:text-[#2A3D34]"
            aria-label="Tutup notifikasi"
          >
            <X size={13} />
          </button>
        </div>
      )}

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
          {/* Header */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-[25px] font-bold tracking-tight text-[#2A3D34]">
                To-Do List
              </h1>

              <p className="mt-1 text-[13px] text-[#2A3D34]/75">
                Atur dan kelola semua tugasmu dengan lebih mudah.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition hover:-translate-y-0.5 hover:opacity-95 hover:shadow-md active:scale-95"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Tambah Tugas</span>
            </button>
          </div>

          {/* Ringkasan */}
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryCard
              icon={ListTodo}
              label="Total Tugas"
              value={tasks.length}
              description="Semua tugasmu"
            />

            <SummaryCard
              icon={Clock3}
              label="Belum Selesai"
              value={pendingCount}
              description="Tugas yang perlu dikerjakan"
            />

            <SummaryCard
              icon={CircleCheck}
              iconClass="text-[#788E6C]"
              label="Selesai"
              value={completedCount}
              description="Tugas yang sudah diselesaikan"
            />
          </div>

          {/* Filter */}
          <TodoFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          {/* Daftar tugas */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-[#2A3D34]">
                Daftar Tugas
              </h2>
            </div>

            {isLoading ? (
              <div
                style={{ backgroundColor: '#F5F4F2' }}
                className="rounded-2xl border border-[#D99BA8]/75 p-8 text-center shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
              >
                <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#F4D6DC] border-t-[#D99BA8]" />

                <p className="text-[11px] font-medium text-[#2A3D34]/75">
                  Memuat daftar tugas...
                </p>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="space-y-2.5">
                {filteredTasks.map(task => (
                  <TodoItemCard
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{ backgroundColor: '#F5F4F2' }}
                className="rounded-2xl border border-dashed border-[#D99BA8] px-4 py-9 text-center"
              >
                <div
                  style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
                  className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D99BA8]/75 text-[#2A3D34]"
                >
                  <ListTodo size={21} />
                </div>

                <h3 className="mb-1 text-[13px] font-bold text-[#2A3D34]">
                  {searchQuery || activeTab !== 'Semua'
                    ? 'Tugas tidak ditemukan'
                    : 'Belum ada tugas'}
                </h3>

                <p className="mx-auto max-w-xs text-[10px] leading-relaxed text-[#2A3D34]/70">
                  {searchQuery || activeTab !== 'Semua'
                    ? 'Coba ubah kata kunci pencarian atau pilih filter lainnya.'
                    : 'Mulai atur aktivitasmu dengan menambahkan tugas pertama.'}
                </p>

                {!searchQuery && activeTab === 'Semua' && (
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-semibold transition hover:opacity-95"
                  >
                    <Plus size={13} />
                    Tambah Tugas
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}