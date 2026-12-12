import { ArrowRight } from 'lucide-react'

const priorityClass = {
  Mendesak: 'priority-urgent',
  Sedang: 'priority-medium',
  Rendah: 'priority-low',
}

// Warna badge sama dengan yang dipakai di To-Do List
const urgencyStyle = {
  Terlambat: 'bg-[#f9d3d3] text-[#9b1c1c]',
  'Sangat Mendesak': 'bg-[#fbdcdc] text-[#b42318]',
  Mendesak: 'bg-[#fde8d3] text-[#b45309]',
  Sedang: 'bg-[#fdf3c8] text-[#8a6a05]',
  Rendah: 'bg-[#eaf7ef] text-[#527b61]',
}

// Titik penanda memakai class CSS yang sudah ada
const dotClass = {
  Terlambat: 'priority-urgent',
  'Sangat Mendesak': 'priority-urgent',
  Mendesak: 'priority-urgent',
  Sedang: 'priority-medium',
  Rendah: 'priority-low',
}

const DAY = 24 * 60 * 60 * 1000

// Baca deadline: utamakan rawDeadline, jika tidak ada baca dari teks "YYYY-MM-DD, HH:MM"
function getDeadlineMs(task) {
  if (task.rawDeadline) {
    const ms = new Date(task.rawDeadline).getTime()
    if (!Number.isNaN(ms)) return ms
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/.exec(task.deadline || '')
  if (!match) return null

  const [, y, m, d, hh = '23', mm = '59'] = match
  const ms = new Date(+y, +m - 1, +d, +hh, +mm).getTime()
  return Number.isNaN(ms) ? null : ms
}

// Urgensi dihitung dari deadline, sama seperti di To-Do List (hanya tampilan, tidak disimpan)
function getUrgencyLabel(task) {
  const deadlineMs = getDeadlineMs(task)
  if (deadlineMs === null) return null

  const diff = deadlineMs - Date.now()

  if (diff < 0) return 'Terlambat'
  if (diff <= DAY) return 'Sangat Mendesak'
  if (diff <= 3 * DAY) return 'Mendesak'
  if (diff <= 7 * DAY) return 'Sedang'
  return 'Rendah'
}

export default function UpcomingTasks({ tasks, onNavigateToTodo }) {
  const upcoming = tasks.filter(task => !task.completed).slice(0, 4)
  return (
    <section className="panel upcoming-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">Pengingat Mendatang</h2>
      </div>
      <div className="space-y-1.5">
        {upcoming.map(task => {
          const label = getUrgencyLabel(task)

          return (
            <div className="reminder-row" key={task.id}>
              <span className={`reminder-dot ${label ? dotClass[label] : priorityClass[task.priority] || ''}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-[#44364d]">{task.title}</p>
                <p className="mt-0.5 text-[8px] text-[#887b91]">{task.deadline}</p>
              </div>
              {label && (
                <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${urgencyStyle[label]}`}>
                  {label}
                </span>
              )}
            </div>
          )
        })}
        {upcoming.length === 0 && <p className="py-6 text-center text-xs text-[#887b91]">Tidak ada pengingat saat ini.</p>}
      </div>
    </section>
  )
}