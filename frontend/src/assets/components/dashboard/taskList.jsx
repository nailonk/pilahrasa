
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

  // Animasi muncul bertahap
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

  // Animasi saat status tugas diubah
  const handleToggleWithAnimation = (e, id) => {
    e.stopPropagation()
    setBouncingId(id)
    onToggleTask?.(id)

    setTimeout(() => {
      setBouncingId(prev => (prev === id ? null : prev))
    }, 320)
  }

  return (
    <section className="panel task-panel !rounded-xl !border !border-[#edcbd9] !bg-white !p-5 sm:!p-6">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#e8cbd8] pb-5">
        <div>
          <h2 className="text-[20px] font-bold tracking-tight text-[#382b37]">
            Daftar Tugas
          </h2>
          <p className="mt-0.5 text-xs text-[#887783] sm:text-sm">
            Klik tugas untuk menandai selesai atau langsung fokuskan
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddTodo}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#b83270] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#a52b64] active:scale-95"
        >
          <Plus size={12} strokeWidth={2.5} />
           <span className="text-[12px]">Tambah Tugas</span>
        </button>
      </div>

      {/* Daftar tugas */}
      <div className="space-y-3">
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
              key={task.id}
              ref={node => {
                rowRefs.current[task.id] = node
              }}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible
                  ? 'translateY(0)'
                  : 'translateY(8px)',
                transition:
                  'opacity 280ms ease-out, transform 280ms ease-out',
              }}
              className={`flex min-w-0 items-center gap-3 rounded-[20px] border px-4 py-4 transition-colors duration-200 sm:gap-4 sm:px-5 ${
                isDone
                  ? 'border-[#eee2e9] bg-[#fffafd]'
                  : 'border-[#d9a0bb] bg-[#fff5f9] hover:border-[#c66c98]'
              }`}
            >
              {/* Checkbox */}
              <button
                type="button"
                style={{
                  transform: isBouncing ? 'scale(1.2)' : 'scale(1)',
                  transition:
                    'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`grid h-6 w-6 flex-none place-items-center rounded-full border-2 transition-colors ${
                  isDone
                    ? 'border-[#35a477] bg-[#35a477] text-white'
                    : 'border-[#d7a2bb] bg-white text-transparent hover:border-[#b83270]'
                }`}
                onClick={e => handleToggleWithAnimation(e, task.id)}
                aria-label={
                  isDone
                    ? 'Tandai belum selesai'
                    : 'Tandai selesai'
                }
                aria-pressed={!!isDone}
              >
                {isDone && (
                  <span className="text-base font-bold">✓</span>
                )}
              </button>

              {/* Informasi tugas */}
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm font-bold ${
                    isDone
                      ? 'text-[#a18d99] line-through'
                      : 'text-[#392c37]'
                  }`}
                >
                  {task.title}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#887783]">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={13} />
                    {durationLabel}
                  </span>

                  <span className="hidden text-[#b9a5b1] sm:inline">
                    •
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={13} />
                    {task.deadline || 'Belum ada deadline'}
                  </span>
                </div>
              </div>

              {/* Badge status */}
              <div className="flex-none">
                {isDone ? (
                  <span className="inline-flex rounded-full bg-[#e8f6ee] px-3 py-1.5 text-[10px] font-semibold text-[#37845e] sm:text-xs">
                    Selesai
                  </span>
                ) : (
                  <span className="inline-flex rounded-full bg-[#f8e1ec] px-3 py-1.5 text-[10px] font-semibold text-[#a8326c] sm:text-xs">
                    Belum Selesai
                  </span>
                )}
              </div>
            </div>
          )
        })}

        {visibleTasks.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#e8cbd8] py-9 text-center">
            <p className="text-sm font-medium text-[#887783]">
              Belum ada tugas
            </p>
            <p className="mt-1 text-xs text-[#aa9aa4]">
              Yuk, tambahkan tugas pertamamu!
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          className="text-xs font-semibold text-[#a75c83] transition hover:text-[#b83270] hover:underline"
          onClick={onViewAll}
        >
          Lihat Semua →
        </button>
      </div>
    </section>
  )
}
