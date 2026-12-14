import { useEffect, useRef, useState } from 'react'
import { Check, Clock, Calendar, Pencil, Trash2 } from 'lucide-react'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

// Gaya badge untuk tiap level urgensi (makin mendesak, makin "panas" warnanya)
const urgencyStyle = {
  Terlambat: 'bg-[#f9d3d3] text-[#9b1c1c]',
  'Sangat Mendesak': 'bg-[#fbdcdc] text-[#b42318]',
  Mendesak: 'bg-[#fde8d3] text-[#b45309]',
  Sedang: 'bg-[#fdf3c8] text-[#8a6a05]',
  Rendah: 'bg-[#eaf7ef] text-[#527b61]',
}

// Teks sisa waktu, contoh: "2 hari lagi", "5 jam lagi", "Terlambat 3 hari"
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

// Ambil waktu deadline (ms). Utamakan rawDeadline (ISO dari database);
// jika tidak ada, baca dari teks tampilan "YYYY-MM-DD, HH:MM" (waktu lokal).
function getDeadlineMs(task) {
  if (task.rawDeadline) {
    const ms = new Date(task.rawDeadline).getTime()
    if (!Number.isNaN(ms)) return ms
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[,\s]+(\d{2}):(\d{2}))?/.exec(
    task.deadline || ''
  )
  if (!match) return null

  const [, y, m, d, hh = '23', mm = '59'] = match
  const ms = new Date(+y, +m - 1, +d, +hh, +mm).getTime()
  return Number.isNaN(ms) ? null : ms
}

// Hitung urgensi dari deadline. Mengembalikan null jika tidak ada deadline valid.
function getUrgency(task, now) {
  const deadlineMs = getDeadlineMs(task)
  if (deadlineMs === null) return null

  const diff = deadlineMs - now

  let label
  if (diff < 0) label = 'Terlambat'
  else if (diff <= DAY) label = 'Sangat Mendesak' // 24 jam terakhir
  else if (diff <= 3 * DAY) label = 'Mendesak' // 1-3 hari
  else if (diff <= 7 * DAY) label = 'Sedang' // 3-7 hari
  else label = 'Rendah' // lebih dari 7 hari

  return { label, remaining: formatRemaining(diff) }
}

// Data contoh, hanya dipakai jika komponen dirender tanpa prop `task` (misalnya di preview)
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
  // Perbarui tiap menit supaya badge ikut berubah saat halaman dibiarkan terbuka
  const [now, setNow] = useState(() => Date.now())
  const [isDeleting, setIsDeleting] = useState(false)

  const cardRef = useRef(null)
  const checkBtnRef = useRef(null)
  const isFirstRenderRef = useRef(true)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  // Animasi masuk kartu saat pertama kali dirender
  useEffect(() => {
    const cardEl = cardRef.current
    if (!cardEl) return

    const anim = cardEl.animate(
      [
        { opacity: 0, transform: 'translateY(10px) scale(0.99)' },
        { opacity: 1, transform: 'translateY(0px) scale(1)' },
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      }
    )

    return () => anim.cancel()
  }, [])

  // Animasi saat status selesai (completed) berubah setelah render awal
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const btnEl = checkBtnRef.current
    const cardEl = cardRef.current

    if (btnEl) {
      btnEl.animate(
        [
          { transform: 'scale(0.82)' },
          { transform: 'scale(1.14)' },
          { transform: 'scale(1)' },
        ],
        {
          duration: 260,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      )
    }

    if (cardEl) {
      cardEl.animate(
        [
          { transform: 'scale(0.992)' },
          { transform: 'scale(1)' },
        ],
        {
          duration: 220,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      )
    }
  }, [task.completed])

  const handleDeleteClick = () => {
    if (isDeleting) return
    setIsDeleting(true)

    const cardEl = cardRef.current
    if (!cardEl) {
      onDelete(task.id)
      return
    }

    const anim = cardEl.animate(
      [
        { opacity: 1, transform: 'translateX(0px) scale(1)' },
        { opacity: 0, transform: 'translateX(18px) scale(0.97)' },
      ],
      {
        duration: 240,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'forwards',
      }
    )

    anim.onfinish = () => {
      onDelete(task.id)
    }
  }

  const urgency = task.completed ? null : getUrgency(task, now)

  // Tugas selesai: tampilkan "Selesai". Tanpa deadline: badge disembunyikan.
  const badgeLabel = task.completed ? 'Selesai' : urgency?.label ?? null
  const badgeClass = task.completed
    ? 'bg-[#e6f4ea] text-[#137333]'
    : urgencyStyle[badgeLabel] || 'bg-[#f0e8fa] text-[#6d5a84]'

  return (
    <div
      ref={cardRef}
      className={`panel flex flex-col justify-between gap-3 p-4 transition hover:-translate-y-0.5 hover:border-[#f5d0e2] hover:shadow-xs sm:flex-row sm:items-center ${
        task.completed ? 'task-completed' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          ref={checkBtnRef}
          type="button"
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 grid h-5 w-5 flex-none cursor-pointer place-items-center rounded-full border transition ${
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
            {badgeLabel && (
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${badgeClass}`}>
                {badgeLabel}
              </span>
            )}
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
              {urgency && (
                <span className="font-medium text-[#776a80]">
                  ({urgency.remaining})
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.animate(
              [{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }],
              { duration: 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            )
            onEdit(task)
          }}
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#f2e8ef] bg-white text-[#776a80] transition hover:bg-[#fff0f6] hover:text-[#9c567a]"
          title="Edit tugas"
        >
          <Pencil size={13} />
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={handleDeleteClick}
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-[#f2e8ef] bg-white text-[#776a80] transition hover:bg-[#fff0f6] hover:text-[#b84a68] disabled:opacity-50"
          title="Hapus tugas"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}