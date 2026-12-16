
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
  Terlambat: 'bg-[#FECACA] text-[#7F1D1D] border border-[#DC2626]',
  'Sangat Mendesak': 'bg-[#FEE2E2] text-[#DC2626] border border-[#FCA5A5]',
  Mendesak: 'bg-[#FFEDD5] text-[#C2410C] border border-[#FDBA74]',
  Sedang: 'bg-[#FEF3C7] text-[#A16207] border border-[#FCD34D]',
  Rendah: 'bg-[#FCE7F3] text-[#9D5478] border border-[#FBCFE8]',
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

  // Animasi masuk kartu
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

  // Animasi perubahan status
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
    ? 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]'
    : urgencyStyle[badgeLabel] || 'bg-[#FCE7F3] text-[#9D5478]'

  return (
    <article
      ref={cardRef}
      className={`group relative flex flex-col gap-3 rounded-xl border border-[#f1e2eb] bg-white p-3 shadow-[0_3px_14px_rgba(166,91,129,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ecc5d8] hover:shadow-[0_7px_22px_rgba(166,91,129,0.09)] sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
        task.completed ? 'bg-[#fffafd]' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {/* Checkbox */}
        <button
          ref={checkBtnRef}
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed ? 'Tandai belum selesai' : 'Tandai selesai'
          }
          aria-pressed={!!task.completed}
          className={`mt-0.5 grid h-5 w-5 flex-none cursor-pointer place-items-center rounded-full border-2 transition-all duration-200 ${
            task.completed
              ? 'border-[#e5a5c2] bg-[#e5a5c2] text-white'
              : 'border-[#ead5e1] bg-white text-transparent hover:border-[#df91b4] hover:bg-[#fff5f9]'
          }`}
        >
          {task.completed && <Check size={11} strokeWidth={3} />}
        </button>

        {/* Informasi tugas */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3
              className={`break-words text-[12px] font-bold leading-snug ${
                task.completed
                  ? 'text-[#a99aa4] line-through'
                  : 'text-[#493747]'
              }`}
            >
              {task.title}
            </h3>

            {badgeLabel && (
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] font-semibold ${badgeClass}`}
              >
                {task.completed && <CircleCheck size={10} />}
                {badgeLabel}
              </span>
            )}
          </div>

          {task.description && (
            <p
              className={`mt-1 break-words text-[10px] leading-relaxed ${
                task.completed ? 'text-[#b4a6af]' : 'text-[#8d7c88]'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Durasi dan deadline */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#927e8b]">
              <Clock size={12} className="text-[#d18bab]" />
              {task.duration}
            </span>

            <span className="inline-flex flex-wrap items-center gap-1 text-[10px] font-medium text-[#927e8b]">
              <Calendar size={12} className="text-[#d18bab]" />
              {task.deadline || 'Tidak ada deadline'}

              {urgency && (
                <span className="font-semibold text-[#bd7195]">
                  ({urgency.remaining})
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Tombol aksi */}
      <div className="flex items-center justify-end gap-1.5 border-t border-[#f7edf2] pt-2.5 sm:border-0 sm:pt-0">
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
          aria-label="Edit tugas"
          title="Edit tugas"
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#f0dce7] bg-white px-2.5 text-[10px] font-semibold text-[#9b6682] transition hover:border-[#e8b4cd] hover:bg-[#fff2f7] hover:text-[#bd5d8b]"
        >
          <Pencil size={11} />
          <span>Edit</span>
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDeleteClick}
          aria-label="Hapus tugas"
          title="Hapus tugas"
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#f0dce7] bg-white px-2.5 text-[10px] font-semibold text-[#a17c8e] transition hover:border-[#efc2d0] hover:bg-[#fff1f2] hover:text-[#c45d75] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={11} />
          <span>Hapus</span>
        </button>
      </div>
    </article>
  )
}
