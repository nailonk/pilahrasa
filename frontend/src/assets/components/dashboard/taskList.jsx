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

  return (
    <section className="panel task-panel">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="section-title">Daftar Tugas</h2>

        <button
          type="button"
          className="primary-button !px-3 !py-1.5 text-[9px]"
          onClick={onOpenAddTodo}
        >
          <Plus size={12} />
          Tambah Tugas
        </button>
      </div>

      <div className="space-y-2">
        {visibleTasks.map(task => {
          const isDone = task.completed ?? task.status === 'done'
          const durationLabel =
            task.duration ??
            (task.durationMinutes != null
              ? `${task.durationMinutes} menit`
              : task.duration_task != null
                ? `${task.duration_task} menit`
                : '-')

          return (
            <div
              className={`task-row ${
                isDone ? 'task-completed' : ''
              }`}
              key={task.id}
            >
              <button
                type="button"
                className={`task-check ${
                  isDone ? 'task-check-done' : ''
                }`}
                onClick={() => onToggleTask?.(task.id)}
                aria-label={
                  isDone
                    ? 'Tandai belum selesai'
                    : 'Tandai selesai'
                }
              >
                {isDone && <span>✓</span>}
              </button>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-[#3f3148]">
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
          className="inline-flex cursor-pointer items-center gap-1 !text-[10px] !font-medium !text-[#a75c83] hover:underline"
          onClick={onViewAll}
        >
          Lihat Semua
        </button>
      </div>
    </section>
  )
}
