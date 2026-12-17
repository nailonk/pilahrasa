import { useEffect, useMemo, useState } from 'react'

const DAY = 24 * 60 * 60 * 1000
const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/

function parseDeadline(task) {
  if (task.rawDeadline) {
    const d = new Date(task.rawDeadline)
    if (!Number.isNaN(d.getTime())) return d
  }
  const m = DATE_REGEX.exec(task.deadline || '')
  if (!m) return null
  const [, y, mo, d, h = '23', mi = '59'] = m
  return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi))
}

function getRelativeLabel(deadline, now) {
  if (!deadline) return 'Terjadwal'

  const startOfDay = ms => {
    const d = new Date(ms)
    d.setHours(0, 0, 0, 0)
    return d.getTime()
  }

  const diffDays = Math.round((startOfDay(deadline) - startOfDay(now)) / DAY)
  if (diffDays < 0) return 'Terlambat'
  if (diffDays === 0) return 'Hari ini'
  if (diffDays === 1) return 'Besok'
  return `${diffDays} hari lagi`
}

function formatDeadline(task, deadline) {
  if (!deadline) return task.deadline || 'Belum ada deadline'
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(deadline)
}

function getBadgeStyle(label) {
  if (label === 'Terlambat') return 'bg-[#D99BA8] text-[#2A3D34]'
  if (label === 'Hari ini') return 'bg-[#F4D6DC] text-[#2A3D34]'
  return 'bg-[#788E6C]/20 text-[#2A3D34]'
}

export default function UpcomingTasks({ tasks = [] }) {
  const upcoming = useMemo(
    () =>
      tasks
        .filter(t => !(t.completed ?? t.status === 'done'))
        .slice(0, 4)
        .map(t => ({ task: t, deadline: parseDeadline(t) })),
    [tasks]
  )

  const [visibleCount, setVisibleCount] = useState(0)
  const [pulseId, setPulseId] = useState(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    setVisibleCount(0)
    if (!upcoming.length) return

    const timers = upcoming.map((_, i) =>
      setTimeout(() => setVisibleCount(v => Math.max(v, i + 1)), 70 * (i + 1))
    )
    return () => timers.forEach(clearTimeout)
  }, [upcoming])

  useEffect(() => {
    const urgent = upcoming.filter(({ deadline }) => {
      if (!deadline) return false
      const diff = deadline.getTime() - now
      return diff >= 0 && diff <= 3 * DAY
    })
    if (!urgent.length) return

    let idx = 0
    const interval = setInterval(() => {
      const targetId = urgent[idx++ % urgent.length].task.id
      setPulseId(targetId)
      setTimeout(() => setPulseId(prev => (prev === targetId ? null : prev)), 450)
    }, 2200)

    return () => clearInterval(interval)
  }, [upcoming, now])

  return (
    <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-4 sm:p-5">
      <h2 className="mb-4 text-[15px] font-bold tracking-tight text-[#2A3D34] sm:text-[17px]">
        Pengingat Mendatang
      </h2>

      <div className="space-y-2.5">
        {upcoming.map(({ task, deadline }, idx) => {
          const label = getRelativeLabel(deadline, now)
          const isToday = label === 'Hari ini'
          const isLate = label === 'Terlambat'
          const barColor = isLate
            ? 'bg-[#2A3D34]'
            : isToday
              ? 'bg-[#D99BA8]'
              : 'bg-[#788E6C]'

          return (
            <div
              key={task.id}
              style={{
                opacity: idx < visibleCount ? 1 : 0,
                transform: idx < visibleCount ? 'translateY(0)' : 'translateY(7px)',
                transition: 'opacity 280ms ease-out, transform 280ms ease-out',
              }}
              className={`relative flex min-h-[64px] items-center gap-2.5 overflow-hidden rounded-[16px] border py-2.5 pl-4 pr-3 sm:pr-4 ${
                isToday
                  ? 'border-[#D99BA8] bg-[#F4D6DC]/45'
                  : 'border-[#D99BA8]/65 bg-[#F5F4F2]'
              }`}
            >
              <span className={`absolute inset-y-0 left-0 w-[5px] ${barColor}`} />

              <div className="min-w-0 flex-1 pl-1">
                <p className="truncate text-[12px] font-semibold text-[#2A3D34]">
                  {task.title}
                </p>
                <p className="mt-0.5 text-[10px] text-[#788E6C]">
                  {formatDeadline(task, deadline)}
                </p>
              </div>

              <span
                style={{
                  transform: pulseId === task.id ? 'scale(1.05)' : 'scale(1)',
                  transition: 'transform 220ms ease',
                }}
                className={`flex-none rounded-full px-2.5 py-1 text-[10px] font-semibold ${getBadgeStyle(label)}`}
              >
                {label}
              </span>
            </div>
          )
        })}

        {!upcoming.length && (
          <div className="rounded-[16px] border border-dashed border-[#D99BA8] py-6 text-center">
            <p className="text-[11px] text-[#788E6C]">
              Tidak ada pengingat saat ini.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}