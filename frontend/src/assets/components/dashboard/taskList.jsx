import { useEffect, useRef, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  Plus,
} from 'lucide-react'

export default function TaskList({
  tasks = [],
  onToggleTask,
  onOpenAddTodo,
  onViewAll,
}) {
  const visibleTasks = tasks.slice(0, 4)
  const [visibleCount, setVisibleCount] = useState(0)
  const [bouncingId, setBouncingId] = useState(null)
  const rowRefs = useRef({})

  // Animasi muncul bertahap (stagger) menggunakan JS timer
  useEffect(() => {
    setVisibleCount(0)
    if (visibleTasks.length === 0) return

    const timers = visibleTasks.map((_, idx) =>
      setTimeout(() => {
        setVisibleCount(prev => Math.max(prev, idx + 1))
      }, 70 * (idx + 1))
    )

    return () => timers.forEach(clearTimeout)
  }, [visibleTasks.length, tasks])

  // Efek pantulan singkat saat status tugas diubah
  const handleToggleWithAnimation = (e, id) => {
    e.stopPropagation()
    setBouncingId(id)
    onToggleTask?.(id)

    setTimeout(() => {
      setBouncingId(prev => (prev === id ? null : prev))
    }, 320)
  }

  // Efek geser halus mengikuti posisi kursor (JS mouse event)
  const handleMouseMove = (e, id) => {
    const el = rowRefs.current[id]
    if (!el) return
    const rect = el.getBoundingClientRect()
    const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 8
    el.style.transform = `translate3d(${offsetX.toFixed(1)}px, -1px, 0)`
  }

  const handleMouseLeave = id => {
    const el = rowRefs.current[id]
    if (!el) return
    el.style.transform = 'translate3d(0px, 0px, 0)'
  }

  return (
    <section className="panel task-panel">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="section-title">Daftar Tugas</h2>

        <button
          type="button"
          className="primary-button !px-3 !py-1.5 text-[9px] transition-transform duration-150 active:scale-95"
          onClick={onOpenAddTodo}
        >
          <Plus size={12} />
          Tambah Tugas
        </button>
      </div>

      <div className="space-y-2">
        {visibleTasks.map((task, idx) => {
          const isDone = task.completed ?? task.status === 'done'
          const durationLabel =
            task.duration ??
            (task.durationMinutes != null
              ? `${task.durationMinutes} menit`
              : task.duration_task != null
                ? `${task.duration_task} menit`
                : '-')
          const isVisible = idx < visibleCount
          const isBouncing = bouncingId === task.id

          return (
            <div
              ref={node => {
                rowRefs.current[task.id] = node
              }}
              onMouseMove={e => handleMouseMove(e, task.id)}
              onMouseLeave={() => handleMouseLeave(task.id)}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible
                  ? 'translate3d(0px, 0px, 0)'
                  : 'translate3d(-10px, 6px, 0)',
                transition:
                  'opacity 280ms ease-out, transform 280ms ease-out, background-color 180ms ease',
              }}
              className={`task-row ${
                isDone ? 'task-completed' : ''
              }`}
              key={task.id}
            >
              <button
                type="button"
                style={{
                  transform: isBouncing ? 'scale(1.28)' : 'scale(1)',
                  transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`task-check ${
                  isDone ? 'task-check-done' : ''
                }`}
                onClick={e => handleToggleWithAnimation(e, task.id)}
                aria-label={
                  isDone
                    ? 'Tandai belum selesai'
                    : 'Tandai selesai'
                }
              >
                {isDone && <span>✓</span>}
              </button>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-[#3f3148] transition-opacity duration-200">
                  {task.title}
                </p>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[8px] text-[#887b91]">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={9} />
                    {durationLabel}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={9} />
                    {task.deadline || 'Belum ada deadline'}
                  </span>
                </div>
              </div>
            </div>
          )
        })}

        {visibleTasks.length === 0 && (
          <p className="py-6 text-center text-xs text-[#887b91]">
            Belum ada tugas. Yuk, tambahkan tugas pertamamu!
          </p>
        )}
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1 !text-[10px] !font-medium !text-[#a75c83] transition-transform duration-150 hover:translate-x-0.5 hover:underline"
          onClick={onViewAll}
        >
          Lihat Semua
        </button>
      </div>
    </section>
  )
}