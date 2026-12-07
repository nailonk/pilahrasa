import { useState } from 'react'
import { CalendarDays, Clock3, Plus } from 'lucide-react'

export default function TaskList({ tasks, setTasks, onOpenAddTodo, onViewAll }) {
  const toggleTask = (id) => setTasks(current => current.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  ))

  return (
    <section className="panel task-panel">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="section-title">Daftar Tugas</h2>
        <button 
          type="button" 
          className="primary-button !px-3 !py-1.5 text-[9px]" 
          onClick={onOpenAddTodo}
        >
          <Plus size={12} /> Tambah Tugas
        </button>
      </div>

      <div className="space-y-2">
        {tasks.slice(0, 4).map(task => (
          <div className={`task-row ${task.completed ? 'task-completed' : ''}`} key={task.id}>
            <button
              type="button"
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
        <button 
          type="button"
          className="inline-flex items-center gap-1 !text-[10px] !font-medium !text-[#a75c83] hover:underline cursor-pointer" 
          onClick={onViewAll}
        >
          Lihat Semua
        </button>
      </div>
    </section>
  )
}