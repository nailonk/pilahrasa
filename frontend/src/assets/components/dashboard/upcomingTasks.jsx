const priorityClass = {
  Mendesak: 'priority-urgent',
  Sedang: 'priority-medium',
  Rendah: 'priority-low',
}

const urgencyStyle = {
  Terlambat: 'bg-[#f9d3d3] text-[#9b1c1c]',
  'Sangat Mendesak': 'bg-[#fbdcdc] text-[#b42318]',
  Mendesak: 'bg-[#fde8d3] text-[#b45309]',
  Sedang: 'bg-[#fdf3c8] text-[#8a6a05]',
  Rendah: 'bg-[#eaf7ef] text-[#527b61]',
}

const dotClass = {
  Terlambat: 'priority-urgent',
  'Sangat Mendesak': 'priority-urgent',
  Mendesak: 'priority-urgent',
  Sedang: 'priority-medium',
  Rendah: 'priority-low',
}

export default function UpcomingTasks({ tasks = [] }) {
  const upcoming = tasks.filter(task => !task.completed).slice(0, 4)

  return (
    <section className="panel upcoming-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">Pengingat Mendatang</h2>
      </div>
      <div className="space-y-1.5">
        {upcoming.map(task => {
          const label = task.urgency ?? null
          const indicatorClass = label
            ? dotClass[label]
            : priorityClass[task.priority] || ''

          return (
            <div className="reminder-row" key={task.id}>
              <span className={`reminder-dot ${indicatorClass}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-[#44364d]">
                  {task.title}
                </p>
                <p className="mt-0.5 text-[8px] text-[#887b91]">
                  {task.deadline}
                </p>
              </div>
              {label && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${urgencyStyle[label]}`}
                >
                  {label}
                </span>
              )}
            </div>
          )
        })}
        {upcoming.length === 0 && (
          <p className="py-6 text-center text-xs text-[#887b91]">
            Tidak ada pengingat saat ini.
          </p>
        )}
      </div>
    </section>
  )
}
