import { useState } from 'react'
import { CalendarDays, Clock3, Plus, ArrowRight, X } from 'lucide-react'

export default function TaskList({ tasks, setTasks }) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [duration, setDuration] = useState('30')
  const [deadline, setDeadline] = useState('')

  const toggleTask = (id) => setTasks(current => current.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  ))

  const addTask = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    const formattedDeadline = deadline
      ? new Date(`${deadline}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
      : 'Belum ditentukan'
    setTasks(current => [{
      id: Date.now(), title: title.trim(), duration: Number(duration),
      deadline: formattedDeadline, completed: false, priority: 'Sedang',
    }, ...current])
    setTitle('')
    setDuration('30')
    setDeadline('')
    setShowForm(false)
  }

  return (
    <section className="panel task-panel">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="section-title">Daftar Tugas</h2>
        <button className="primary-button !px-3 !py-1.5 text-[9px]" onClick={() => setShowForm(true)}>
          <Plus size={12} /> Tambah Tugas
        </button>
      </div>

      <div className="space-y-2">
        {tasks.slice(0, 4).map(task => (
          <div className={`task-row ${task.completed ? 'task-completed' : ''}`} key={task.id}>
            <button
              className={`task-check ${task.completed ? 'task-check-done' : ''}`}
              onClick={() => toggleTask(task.id)}
              aria-label={task.completed ? 'Tandai belum selesai' : 'Tandai selesai'}
            >
              {task.completed && <span>✓</span>}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-[#3f3148]">{task.title}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[8px] text-[#887b91]">
                <span className="inline-flex items-center gap-1"><Clock3 size={9} /> {task.duration} menit</span>
                <span className="inline-flex items-center gap-1"><CalendarDays size={9} /> {task.deadline}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
      <button type="button"
        className="inline-flex items-center gap-1 !text-[10px] !font-medium !text-[#a75c83]" 
        onClick={() => setShowAll(true)}>
        Lihat Semua
      </button>
      </div>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <form className="task-modal" onSubmit={addTask}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">Tambah Tugas</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-[#887b91]"><X size={18} /></button>
            </div>
            <label className="form-label">Nama tugas</label>
            <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Contoh: Menyusun laporan" required />
            <label className="form-label mt-3">Durasi pengerjaan (menit)</label>
            <input className="form-input" type="number" min="1" value={duration} onChange={e => setDuration(e.target.value)} required />
            <label className="form-label mt-3">Deadline</label>
            <input className="form-input" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
            <button className="primary-button mt-5 w-full justify-center py-2.5" type="submit">Simpan Tugas</button>
          </form>
        </div>
      )}
    </section>
  )
}
