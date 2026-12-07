import { ArrowRight } from 'lucide-react'

const priorityClass = {
  Mendesak: 'priority-urgent',
  Sedang: 'priority-medium',
  Rendah: 'priority-low',
}

export default function UpcomingTasks({ tasks }) {
  const upcoming = tasks.filter(task => !task.completed).slice(0, 4)
  return (
    <section className="panel upcoming-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">Pengingat Mendatang</h2>
        <button className="inline-flex items-center gap-1 !text-[10px] !font-medium !text-[#a75c83]">
          Lihat Semua
        </button>
      </div>
      <div className="space-y-1.5">
        {upcoming.map(task => (
          <div className="reminder-row" key={task.id}>
            <span className={`reminder-dot ${priorityClass[task.priority]}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-medium text-[#44364d]">{task.title}</p>
              <p className="mt-0.5 text-[8px] text-[#887b91]">{task.deadline}</p>
            </div>
            <span className={`priority-badge ${priorityClass[task.priority]}`}>{task.priority}</span>
          </div>
        ))}
        {upcoming.length === 0 && <p className="py-6 text-center text-xs text-[#887b91]">Tidak ada pengingat saat ini.</p>}
      </div>
    </section>
  )
}
