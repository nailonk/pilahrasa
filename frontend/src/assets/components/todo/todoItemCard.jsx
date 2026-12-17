import { useEffect, useRef, useState } from 'react'
import {
  Check,
  Clock,
  Calendar,
  Pencil,
  Trash2,
  CircleCheck,
} from 'lucide-react'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const urgencyStyle = {
  Terlambat:
    'bg-[#F4D6DC] text-[#2A3D34] border border-[#D99BA8] font-bold',
  'Sangat Mendesak':
    'bg-[#F4D6DC]/85 text-[#2A3D34] border border-[#D99BA8]',
  Mendesak:
    'bg-[#F4D6DC]/60 text-[#2A3D34] border border-[#D99BA8]/75',
  Sedang:
    'bg-[#F5F4F2] text-[#2A3D34] border border-[#D99BA8]/75',
  Rendah:
    'bg-[#F4D6DC]/45 text-[#2A3D34]/85 border border-[#D99BA8]/65',
}

function formatRemaining(diffMs) {
  const abs = Math.abs(diffMs)
  let text

  if (abs >= DAY) {
    text = `${Math.floor(abs / DAY)} hari`
  } else if (abs >= HOUR) {
    text = `${Math.floor(abs / HOUR)} jam`
  } else {
    text = `${Math.max(1, Math.floor(abs / 60000))} menit`
  }

  return diffMs < 0 ? `Terlambat ${text}` : `${text} lagi`
}

function getDeadlineMs(task) {
  if (task.rawDeadline) {
    const ms = new Date(task.rawDeadline).getTime()
    if (!Number.isNaN(ms)) return ms
  }

  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/.exec(
      task.deadline || ''
    )

  if (!match) return null

  const [, y, m, d, hh = '23', mm = '59'] = match
  const ms = new Date(+y, +m - 1, +d, +hh, +mm).getTime()

  return Number.isNaN(ms) ? null : ms
}

function getUrgency(task, now) {
  const deadlineMs = getDeadlineMs(task)

  if (deadlineMs === null) return null

  const diff = deadlineMs - now

  let label

  if (diff < 0) label = 'Terlambat'
  else if (diff <= DAY) label = 'Sangat Mendesak'
  else if (diff <= 3 * DAY) label = 'Mendesak'
  else if (diff <= 7 * DAY) label = 'Sedang'
  else label = 'Rendah'

  return {
    label,
    remaining: formatRemaining(diff),
  }
}

const SAMPLE_TASK = {
  id: 'contoh',
  title: 'Contoh tugas',
  description: 'Tampilan contoh saat komponen dibuka tanpa data.',
  duration: '45 menit',
  deadline: 'Besok',
  rawDeadline: new Date(Date.now() + 20 * HOUR).toISOString(),
  completed: false,
}

export default function TodoItemCard({
  task = SAMPLE_TASK,
  onToggle = () => {},
  onEdit = () => {},
  onDelete = () => {},
}) {
  const [now, setNow] = useState(() => Date.now())
  const [isDeleting, setIsDeleting] = useState(false)

  const cardRef = useRef(null)
  const checkBtnRef = useRef(null)
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 60 * 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const cardEl = cardRef.current
    if (!cardEl) return

    const animation = cardEl.animate(
      [
        { opacity: 0, transform: 'translateY(12px) scale(0.99)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      {
        duration: 350,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      }
    )

    return () => animation.cancel()
  }, [])

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const btnEl = checkBtnRef.current
    const cardEl = cardRef.current

    btnEl?.animate(
      [
        { transform: 'scale(0.82)' },
        { transform: 'scale(1.15)' },
        { transform: 'scale(1)' },
      ],
      {
        duration: 260,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    )

    cardEl?.animate(
      [
        { transform: 'scale(0.99)' },
        { transform: 'scale(1)' },
      ],
      {
        duration: 220,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    )
  }, [task.completed])

  const handleDeleteClick = () => {
    if (isDeleting) return

    setIsDeleting(true)

    const cardEl = cardRef.current

    if (!cardEl) {
      onDelete(task.id)
      return
    }

    const animation = cardEl.animate(
      [
        { opacity: 1, transform: 'translateX(0) scale(1)' },
        { opacity: 0, transform: 'translateX(18px) scale(0.97)' },
      ],
      {
        duration: 240,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'forwards',
      }
    )

    animation.onfinish = () => {
      onDelete(task.id)
    }
  }

  const urgency = task.completed ? null : getUrgency(task, now)

  const badgeLabel = task.completed
    ? 'Selesai'
    : urgency?.label ?? null

  const badgeClass = task.completed
    ? 'bg-[#788E6C]/15 text-[#2A3D34] border border-[#788E6C]/40'
    : urgencyStyle[badgeLabel] ||
      'bg-[#F4D6DC] text-[#2A3D34] border border-[#D99BA8]/75'

  return (
    <article
      ref={cardRef}
      className={`group relative flex flex-col gap-3 rounded-[16px] border p-3.5 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5 ${
        task.completed
          ? 'border-[#D99BA8]/55 bg-[#F4D6DC]/25 hover:border-[#D99BA8]/80'
          : 'border-[#D99BA8]/75 bg-[#F4D6DC]/45 hover:border-[#D99BA8]'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {/* Checkbox */}
        <button
          ref={checkBtnRef}
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed ? 'Tandai belum selesai' : 'Tandai selesai'
          }
          aria-pressed={!!task.completed}
          className={`mt-0.5 grid h-6 w-6 flex-none cursor-pointer place-items-center rounded-full border-2 text-xs font-bold transition-all duration-200 ${
            task.completed
              ? 'border-[#788E6C] bg-[#788E6C] text-[#F5F4F2]'
              : 'border-[#D99BA8] bg-[#F5F4F2] text-transparent hover:border-[#2A3D34]'
          }`}
        >
          {task.completed && <Check size={12} strokeWidth={3} />}
        </button>

        {/* Informasi tugas */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3
              className={`break-words text-xs font-semibold leading-snug sm:text-sm ${
                task.completed
                  ? 'text-[#2A3D34]/55 line-through'
                  : 'text-[#2A3D34]'
              }`}
            >
              {task.title}
            </h3>

            {badgeLabel && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}
              >
                {task.completed && (
                  <CircleCheck size={10} className="text-[#788E6C]" />
                )}
                {badgeLabel}
              </span>
            )}
          </div>

          {task.description && (
            <p
              className={`mt-1 break-words text-[11px] leading-relaxed ${
                task.completed ? 'text-[#2A3D34]/45' : 'text-[#2A3D34]/75'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Durasi dan deadline */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#2A3D34]/65">
            <span className="inline-flex items-center gap-1">
              <Clock size={12} className="text-[#D99BA8]" />
              {task.duration}
            </span>

            <span className="text-[#D99BA8]">•</span>

            <span className="inline-flex flex-wrap items-center gap-1">
              <Calendar size={12} className="text-[#D99BA8]" />
              {task.deadline || 'Belum ada deadline'}

              {urgency && (
                <span className="font-semibold text-[#2A3D34]">
                  ({urgency.remaining})
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Tombol aksi */}
      <div className="flex items-center justify-end gap-1.5 border-t border-dashed border-[#D99BA8]/80 pt-2.5 sm:border-0 sm:pt-0">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.animate(
              [
                { transform: 'scale(0.9)' },
                { transform: 'scale(1)' },
              ],
              {
                duration: 150,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }
            )

            onEdit(task)
          }}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D99BA8]/75 bg-[#F5F4F2] px-2.5 text-[10px] font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]/75"
        >
          <Pencil size={11} className="text-[#2A3D34]/75" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDeleteClick}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D99BA8]/75 bg-[#F5F4F2] px-2.5 text-[10px] font-semibold text-[#2A3D34] transition hover:bg-[#2A3D34] hover:text-[#F5F4F2] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={11} />
          <span>Hapus</span>
        </button>
      </div>
    </article>
  )
}