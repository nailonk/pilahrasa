import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Clock3, Plus } from 'lucide-react'

const getDuration = task => {
  if (task.duration) return task.duration
  const mins = task.durationMinutes ?? task.duration_task
  return mins != null ? `${mins} menit` : '-'
}

const isTaskDone = task => Boolean(task.completed ?? task.status === 'done')

const getRecencyScore = (task, index) => {
  const rawDate =
    task.createdAt ??
    task.created_at ??
    task.updatedAt ??
    task.updated_at ??
    null

  if (rawDate) {
    const parsed = new Date(rawDate).getTime()
    if (!Number.isNaN(parsed)) {
      return { hasTimestamp: true, timestamp: parsed, index }
    }
  }

  return { hasTimestamp: false, timestamp: 0, index }
}

const sortTaskList = taskList =>
  taskList
    .map((task, index) => ({
      task,
      done: isTaskDone(task),
      recency: getRecencyScore(task, index),
    }))
    .sort((a, b) => {
      if (a.done !== b.done) {
        return a.done ? 1 : -1
      }

      if (a.recency.hasTimestamp && b.recency.hasTimestamp) {
        if (b.recency.timestamp !== a.recency.timestamp) {
          return b.recency.timestamp - a.recency.timestamp
        }
        return a.recency.index - b.recency.index
      }

      if (a.recency.hasTimestamp !== b.recency.hasTimestamp) {
        return a.recency.hasTimestamp ? -1 : 1
      }

      return a.recency.index - b.recency.index
    })
    .map(item => item.task)

export default function TaskList({
  tasks = [],
  onToggleTask,
  onOpenAddTodo,
  onViewAll,
}) {
  const sortedTasks = useMemo(() => sortTaskList(tasks), [tasks])
  const visibleTasks = useMemo(() => sortedTasks.slice(0, 4), [sortedTasks])

  const [visibleCount, setVisibleCount] = useState(0)
  const [bouncingId, setBouncingId] = useState(null)

  useEffect(() => {
    setVisibleCount(0)
    if (!visibleTasks.length) return

    const timers = visibleTasks.map((_, idx) =>
      setTimeout(() => setVisibleCount(v => Math.max(v, idx + 1)), 70 * (idx + 1))
    )
    return () => timers.forEach(clearTimeout)
  }, [visibleTasks])

  const handleToggle = (e, id) => {
    e.stopPropagation()
    setBouncingId(id)
    onToggleTask?.(id)
    setTimeout(() => setBouncingId(prev => (prev === id ? null : prev)), 320)
  }

  return (
    <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#D99BA8] pb-4">
        <div>
          <h2 className="text-[18px] font-bold tracking-tight text-[#2A3D34]">
            Daftar Tugas
          </h2>
          <p className="mt-0.5 text-xs text-[#788E6C]">
            Klik tugas untuk menandai selesai atau langsung fokuskan
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddTodo}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A3D34] px-3.5 py-2 text-xs font-semibold text-[#F5F4F2] transition hover:bg-[#788E6C] active:scale-95"
        >
          <Plus size={14} strokeWidth={2.5} />
          <span>Tambah Tugas</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {visibleTasks.map((task, idx) => {
          const isDone = isTaskDone(task)
          const isBouncing = bouncingId === task.id

          return (
            <div
              key={task.id}
              style={{
                opacity: idx < visibleCount ? 1 : 0,
                transform: idx < visibleCount ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity 280ms ease-out, transform 280ms ease-out',
              }}
              className={`flex min-w-0 items-center gap-3 rounded-[16px] border px-3.5 py-3 transition-colors sm:px-4 ${
                isDone
                  ? 'border-[#788E6C]/45 bg-[#788E6C]/15'
                  : 'border-[#D99BA8]/75 bg-[#F4D6DC]/45 hover:border-[#D99BA8]'
              }`}
            >
              <button
                type="button"
                onClick={e => handleToggle(e, task.id)}
                aria-label={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                aria-pressed={!!isDone}
                style={{
                  transform: isBouncing ? 'scale(1.2)' : 'scale(1)',
                  transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`grid h-6 w-6 flex-none place-items-center rounded-full border-2 text-xs font-bold transition-colors ${
                  isDone
                    ? 'border-[#2A3D34] bg-[#2A3D34] text-[#F5F4F2]'
                    : 'border-[#D99BA8] bg-[#F5F4F2] text-transparent hover:border-[#788E6C]'
                }`}
              >
                ✓
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-xs font-semibold sm:text-sm ${
                    isDone ? 'text-[#788E6C] line-through' : 'text-[#2A3D34]'
                  }`}
                >
                  {task.title}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#788E6C]">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={12} />
                    {getDuration(task)}
                  </span>
                  <span className="text-[#D99BA8]">•</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={12} />
                    {task.deadline || 'Belum ada deadline'}
                  </span>
                </div>
              </div>

              <span
                className={`flex-none rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  isDone
                    ? 'bg-[#788E6C]/25 text-[#2A3D34]'
                    : 'bg-[#F4D6DC] text-[#2A3D34]'
                }`}
              >
                {isDone ? 'Selesai' : 'Belum Selesai'}
              </span>
            </div>
          )
        })}

        {!visibleTasks.length && (
          <div className="rounded-[16px] border border-dashed border-[#D99BA8] py-8 text-center">
            <p className="text-xs font-semibold text-[#2A3D34]">Belum ada tugas</p>
            <p className="mt-1 text-[11px] text-[#788E6C]">
              Yuk, tambahkan tugas pertamamu!
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-[#2A3D34] transition hover:text-[#788E6C] hover:underline"
        >
          Lihat Semua →
        </button>
      </div>
    </section>
  )
}