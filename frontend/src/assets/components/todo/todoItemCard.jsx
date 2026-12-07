import { Check, Clock, Calendar, Pencil, Trash2 } from 'lucide-react'

const priorityBadgeStyle = {
  'Sangat Mendesak': 'bg-[#fbe0ec] text-[#94516f]',
  'Mendesak': 'bg-[#fbe0ec] text-[#94516f]',
  'Sedang': 'bg-[#fbe0ec] text-[#94516f]', 
  'Rendah': 'bg-[#eaf7ef] text-[#527b61]',
}

export default function TodoItemCard({ task, onToggle, onEdit, onDelete }) {
  const badgeClass = priorityBadgeStyle[task.priority] || 'bg-[#f0e8fa] text-[#6d5a84]'

  return (
    <div
      className={`panel flex flex-col justify-between gap-3 p-4 transition hover:border-[#f5d0e2] sm:flex-row sm:items-center ${
        task.completed ? 'task-completed' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border transition ${
            task.completed
              ? 'border-[#a7d7be] bg-[#a7d7be] text-white'
              : 'border-[#ead8e3] bg-white hover:border-[#efa0c5]'
          }`}
          aria-label="Tandai selesai"
        >
          {task.completed && <Check size={12} strokeWidth={3} />}
        </button>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14px] font-semibold text-[#44364d]">
              {task.title}
            </h3>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${badgeClass}`}>
              {task.priority}
            </span>
          </div>

          <p className="mt-1 text-[12px] text-[#7a6c82]">
            {task.description}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-[#887b91]">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} /> {task.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} /> {task.deadline}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="grid h-8 w-8 place-items-center rounded-lg border border-[#f2e8ef] bg-white text-[#776a80] transition hover:bg-[#fff0f6] hover:text-[#9c567a]"
          title="Edit tugas"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="grid h-8 w-8 place-items-center rounded-lg border border-[#f2e8ef] bg-white text-[#776a80] transition hover:bg-[#fff0f6] hover:text-[#b84a68]"
          title="Hapus tugas"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}