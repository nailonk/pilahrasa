import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../lib/api'
import { TrendingUp, CircleCheck, ClipboardList, Clock, Award } from 'lucide-react'
import StatCard from '../components/dashboard/statCard'
import ProductivityChart from '../components/productivity/productivityChart'
import TaskCompletionDonut from '../components/productivity/taskCompletion'
import DailyFocusChart from '../components/productivity/dailyFocusChart'

const EMPTY_STATS = {
  completed: 0,
  pending: 0,
  focusTime: '0j 0m',
  score: '0%',
}

const calculateProductivityScore = (completed, pending) => {
  const safeCompleted = Math.max(0, Number(completed) || 0)
  const safePending = Math.max(0, Number(pending) || 0)
  const total = safeCompleted + safePending

  if (total === 0) return '0%'
  const percentage = Math.round((safeCompleted / total) * 100)
  return `${Math.min(100, Math.max(0, percentage))}%`
}

const formatMinutes = (minutes) => {
  const m = Math.max(0, Math.round(Number(minutes) || 0))
  return `${Math.floor(m / 60)}j ${m % 60}m`
}

const getInsightMessage = ({ completed, pending, score }) => {
  if (completed + pending === 0) {
    return 'Belum ada tugas pada periode ini. Tambahkan tugas di To-Do List untuk mulai memantau produktivitasmu.'
  }
  const value = parseInt(score, 10) || 0
  if (value >= 80) {
    return 'Luar biasa! Produktivitasmu sangat baik. Pertahankan ritme fokus yang tenang dan konsisten!'
  }
  if (value >= 50) {
    return 'Produktivitasmu cukup baik. Selesaikan beberapa tugas tersisa untuk meningkatkan skormu.'
  }
  return 'Masih banyak tugas yang belum selesai. Mulai dari satu tugas kecil, pelan-pelan juga tidak apa-apa.'
}

export default function ProductivityPage() {
  const [period, setPeriod] = useState('Minggu')
  const [taskStats, setTaskStats] = useState(EMPTY_STATS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const pageRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchSummary = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch(
          `/stress/summary?period=${encodeURIComponent(period)}`,
          { signal: controller.signal }
        )

        if (json && typeof json.json === 'function') {
          if (!json.ok) throw new Error(`Request gagal (${json.status})`)
          json = await json.json()
        }

        const payload = json?.data ?? json
        if (!payload || typeof payload !== 'object') {
          throw new Error('Format response tidak dikenali')
        }

        const completed = Number(payload.completed ?? 0)
        const pending = Number(payload.pending ?? 0)
        const score =
          payload.score ?? calculateProductivityScore(completed, pending)

        let focusTime = EMPTY_STATS.focusTime
        if (typeof payload.focusTime === 'string') {
          focusTime = payload.focusTime
        } else if (payload.focusMinutes != null) {
          focusTime = formatMinutes(payload.focusMinutes)
        }

        setTaskStats({ completed, pending, focusTime, score })
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Gagal mengambil ringkasan produktivitas:', err)
          setTaskStats(EMPTY_STATS)
          setError('Gagal memuat data produktivitas. Coba muat ulang halaman.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchSummary()
    return () => controller.abort()
  }, [period])

  useEffect(() => {
    const el = pageRef.current
    if (!el) return

    const targets = el.querySelectorAll('[data-animate="page-item"]')
    const animations = []

    targets.forEach((item, index) => {
      const anim = item.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0px)' },
        ],
        {
          duration: 450,
          delay: index * 75,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both',
        }
      )
      animations.push(anim)
    })

    return () => animations.forEach((anim) => anim.cancel())
  }, [])

  return (
    <main ref={pageRef} className="page-content">
      <div data-animate="page-item" className="mb-4">
        <h1 className="text-[25px] font-bold tracking-tight text-[#2A3D34]">
          Produktivitas
        </h1>
        <p className="text-[13px] text-[#2A3D34]/75">
          Pantau perkembangan dan kebiasaan produktifmu.
        </p>
        {error && (
          <p className="mt-1 text-[12px] font-medium text-[#2A3D34]">
            {error}
          </p>
        )}
      </div>

      <div
        data-animate="page-item"
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)', color: '#2A3D34' }}
        className="mb-4 flex items-center gap-3.5 rounded-2xl border border-[#D99BA8]/80 px-4 py-3.5 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
      >
        <div
          style={{ backgroundColor: '#F5F4F2' }}
          className="grid h-8 w-8 flex-none place-items-center rounded-full border border-[#D99BA8]/75 text-[#788E6C] shadow-2xs"
        >
          <TrendingUp size={15} />
        </div>
        <p className="text-[12px] font-medium text-[#2A3D34]">
          {loading ? 'Memuat data produktivitasmu...' : getInsightMessage(taskStats)}
        </p>
      </div>

      <div
        data-animate="page-item"
        className={`mb-4 grid grid-cols-2 gap-3 transition-opacity xl:grid-cols-4 ${
          loading ? 'opacity-60' : 'opacity-100'
        }`}
      >
        <StatCard
          icon={CircleCheck}
          value={taskStats.completed}
          label="Total Tugas Selesai"
          tone="stat-green"
        />
        <StatCard
          icon={ClipboardList}
          value={taskStats.pending}
          label="Total Tugas Belum Selesai"
          tone="stat-orange"
        />
        <StatCard
          icon={Clock}
          value={taskStats.focusTime}
          label="Total Waktu Fokus"
          tone="stat-purple"
        />
        <StatCard
          icon={Award}
          value={taskStats.score}
          label="Skor Produktivitas"
          tone="stat-pink"
        />
      </div>

      <div data-animate="page-item" className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
        <ProductivityChart period={period} onPeriodChange={setPeriod} />
        <TaskCompletionDonut />
      </div>

      <div data-animate="page-item">
        <DailyFocusChart period={period} />
      </div>
    </main>
  )
}