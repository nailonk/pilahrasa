
import { useEffect, useState } from 'react'

const DAY = 24 * 60 * 60 * 1000

function getDeadlineDate(task) {
  if (task.rawDeadline) {
    const date = new Date(task.rawDeadline)
    if (!Number.isNaN(date.getTime())) return date
  }

  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/.exec(
      task.deadline || ''
    )

  if (!match) return null

  const [, year, month, day, hour = '23', minute = '59'] = match

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute)
  )
}

function getRelativeLabel(task, now) {
  const deadline = getDeadlineDate(task)
  if (!deadline) return 'Terjadwal'

  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  const target = new Date(deadline)
  target.setHours(0, 0, 0, 0)

  const days = Math.round((target - today) / DAY)

  if (days < 0) return 'Terlambat'
  if (days === 0) return 'Hari ini'
  if (days === 1) return 'Besok'

  return `${days} hari lagi`
}

function formatDeadline(task) {
  const deadline = getDeadlineDate(task)
  if (!deadline) return task.deadline || 'Belum ada deadline'

  const date = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(deadline)

  return date.replace(', ', ', ')
}

export default function UpcomingTasks({ tasks = [] }) {
  const upcoming = tasks
    .filter(task => !(task.completed ?? task.status === 'done'))
    .slice(0, 4)

  const [visibleCount, setVisibleCount] = useState(0)
  const [pulseId, setPulseId] = useState(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    setVisibleCount(0)
    if (!upcoming.length) return

    const timers = upcoming.map((_, idx) =>
      setTimeout(
        () => setVisibleCount(prev => Math.max(prev, idx + 1)),
        70 * (idx + 1)
      )
    )

    return () => timers.forEach(clearTimeout)
  }, [upcoming.length, tasks])

  useEffect(() => {
    const urgentTasks = upcoming.filter(task => {
      const deadline = getDeadlineDate(task)
      if (!deadline) return false

      const diff = deadline.getTime() - now
      return diff >= 0 && diff <= 3 * DAY
    })

    if (!urgentTasks.length) return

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
  }, [tasks, now])

  return (
    <section className="panel !rounded-[24px] !border-1 !border-[#edcbd9] !bg-white !p-4 shadow-[0_5px_18px_rgba(166,91,129,0.07)] sm:!p-5">

      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold tracking-tight text-[#382b37] sm:text-[17px]">
          Pengingat Mendatang
        </h2>
      </div>

      {/* Daftar pengingat */}
      <div className="space-y-2.5">
        {upcoming.map((task, idx) => {
          const isVisible = idx < visibleCount
          const isPulsing = pulseId === task.id
          const label = getRelativeLabel(task, now)

          const isToday = label === 'Hari ini'
          const isLate = label === 'Terlambat'

          return (
            <div
              key={task.id}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(7px)',
                transition: 'opacity 280ms ease-out, transform 280ms ease-out',
              }}
              className={`relative flex min-h-[68px] items-center gap-2.5 overflow-hidden rounded-[18px] border py-3 pl-4 pr-3 sm:pr-4 ${
                isToday
                  ? 'border-[#ead0dc] bg-[#fff4f8]'
                  : 'border-[#eadce4] bg-[#fffdfd]'
              }`}
            >
              <span
                className={`absolute bottom-0 left-0 top-0 w-[5px] rounded-l-full ${
                  isLate
                    ? 'bg-[#991b1b]'
                    : isToday
                      ? 'bg-[#b83270]'
                      : 'bg-[#d99ab7]'
                }`}
              />

              <div className="min-w-0 flex-1 pl-1">
                <p className="truncate text-[11px] font-semibold leading-snug text-[#392c37] sm:text-xs">
                  {task.title}
                </p>

                <p className="mt-1 text-[9px] leading-snug text-[#887783] sm:text-[10px]">
                  {formatDeadline(task)}
                </p>
              </div>

              <span
                style={{
                  transform: isPulsing ? 'scale(1.05)' : 'scale(1)',
                  transition: 'transform 220ms ease',
                }}
                className={`flex-none rounded-full px-2.5 py-1 text-[9px] font-semibold sm:text-[10px] ${
                  isLate
                    ? 'bg-[#fee2e2] text-[#991b1b]'
                    : isToday
                      ? 'bg-[#b83270] text-white'
                      : 'bg-[#fbe8f1] text-[#a8326c]'
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}

        {upcoming.length === 0 && (
          <div className="rounded-[18px] border border-dashed border-[#e8cbd8] py-7 text-center">
            <p className="text-[10px] text-[#887783]">
              Tidak ada pengingat saat ini.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
