import { useEffect, useRef, useState } from 'react'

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
  const [visibleCount, setVisibleCount] = useState(0)
  const [pulseId, setPulseId] = useState(null)
  const rowRefs = useRef({})

  // Animasi muncul bertahap (stagger) menggunakan JS timer
  useEffect(() => {
    setVisibleCount(0)
    if (upcoming.length === 0) return

    const timers = upcoming.map((_, idx) =>
      setTimeout(() => {
        setVisibleCount(prev => Math.max(prev, idx + 1))
      }, 70 * (idx + 1))
    )

    return () => timers.forEach(clearTimeout)
  }, [upcoming.length, tasks])

  // Denyut halus berkala pada tugas yang mendesak/terlambat menggunakan JS interval
  useEffect(() => {
    const urgentTasks = upcoming.filter(task => {
      const label = getUrgencyLabel(task)
      return label === 'Terlambat' || label === 'Sangat Mendesak' || label === 'Mendesak'
    })

    if (urgentTasks.length === 0) return

    let currentIdx = 0
    const interval = setInterval(() => {
      const target = urgentTasks[currentIdx % urgentTasks.length]
      setPulseId(target.id)
      currentIdx += 1

      setTimeout(() => {
        setPulseId(prev => (prev === target.id ? null : prev))
      }, 450)
    }, 2200)

    return () => clearInterval(interval)
  }, [tasks])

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
    <section className="panel upcoming-panel">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">Pengingat Mendatang</h2>
      </div>
      <div className="space-y-1.5">
        {upcoming.map((task, idx) => {
          const label = getUrgencyLabel(task)
          const isVisible = idx < visibleCount
          const isPulsing = pulseId === task.id

          return (
            <div
              ref={node => {
                rowRefs.current[task.id] = node
              }}
              onMouseMove={e => handleMouseMove(e, task.id)}
              onMouseLeave={() => handleMouseLeave(task.id)}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translate3d(0px, 0px, 0)' : 'translate3d(-10px, 6px, 0)',
                transition: 'opacity 280ms ease-out, transform 280ms ease-out, background-color 180ms ease',
              }}
              className="reminder-row cursor-default"
              key={task.id}
            >
              <span
                style={{
                  transform: isPulsing ? 'scale(1.45)' : 'scale(1)',
                  transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`reminder-dot ${label ? dotClass[label] : priorityClass[task.priority] || ''}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-medium text-[#44364d]">{task.title}</p>
                <p className="mt-0.5 text-[8px] text-[#887b91]">{task.deadline}</p>
              </div>
              {label && (
                <span
                  style={{
                    transform: isPulsing ? 'scale(1.06)' : 'scale(1)',
                    transition: 'transform 220ms ease',
                  }}
                  className={`rounded-full px-2 py-0.5 text-[8px] font-medium ${urgencyStyle[label]}`}
                >
                  {label}
                </span>
              )}
            </div>
          )
        })}
        {upcoming.length === 0 && (
          <p className="py-6 text-center text-xs text-[#887b91]">Tidak ada pengingat saat ini.</p>
        )}
      </div>
    </section>
  )
}