import { useEffect, useRef, useState } from 'react'
import { TrendingUp, CircleCheck, ClipboardList, Clock, Award } from 'lucide-react'
import StatCard from '../components/dashboard/statCard'
import ProductivityChart from '../components/productivity/productivityChart'
import TaskCompletionDonut from '../components/productivity/taskCompletion'
import DailyFocusChart from '../components/productivity/dailyFocusChart'

const STATS_BY_PERIOD = {
  Hari: { completed: 2, pending: 1, focusTime: '1j 15m', score: '90%' },
  Minggu: { completed: 9, pending: 5, focusTime: '6j 40m', score: '86%' },
  Bulan: { completed: 34, pending: 8, focusTime: '24j 15m', score: '81%' },
  Tahun: { completed: 412, pending: 29, focusTime: '310j 45m', score: '84%' },
}

// Total keseluruhan (tidak ikut berubah saat option grafik diganti)
const OVERALL_TASKS = {
  completed: 412,
  pending: 29,
}

export default function ProductivityPage() {
  const [period, setPeriod] = useState('Minggu')
  const stats = STATS_BY_PERIOD[period]
  const pageRef = useRef(null)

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

    return () => {
      animations.forEach((anim) => anim.cancel())
    }
  }, [])

  return (
    <main ref={pageRef} className="page-content">
      <div data-animate="page-item" className="mb-4">
        <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">Produktivitas</h1>
        <p className="text-[13px] text-[#887b91]">
          Pantau perkembangan dan kebiasaan produktifmu.
        </p>
      </div>

      <div
        data-animate="page-item"
        className="mb-4 flex items-center gap-3.5 rounded-2xl border border-[#f5d9e5] bg-[#fff2f7] px-4 py-3.5"
      >
        <div className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white text-[#d46b9a] shadow-xs">
          <TrendingUp size={15} />
        </div>
        <p className="text-[12px] font-medium text-[#5c3e52]">
          Produktivitasmu meningkat dibandingkan periode sebelumnya. Pertahankan ritme fokus yang
          tenang dan konsisten!
        </p>
      </div>

      <div data-animate="page-item" className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={CircleCheck}
          value={stats.completed}
          label="Total Tugas Selesai"
          tone="stat-green"
        />
        <StatCard
          icon={ClipboardList}
          value={stats.pending}
          label="Total Tugas Belum Selesai"
          tone="stat-orange"
        />
        <StatCard
          icon={Clock}
          value={stats.focusTime}
          label="Total Waktu Fokus"
          tone="stat-purple"
        />
        <StatCard
          icon={Award}
          value={stats.score}
          label="Skor Produktivitas"
          tone="stat-pink"
        />
      </div>

      <div data-animate="page-item" className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
        <ProductivityChart period={period} onPeriodChange={setPeriod} />
        <TaskCompletionDonut
          completedCount={OVERALL_TASKS.completed}
          pendingCount={OVERALL_TASKS.pending}
        />
      </div>

      <div data-animate="page-item">
        <DailyFocusChart period={period} />
      </div>
    </main>
  )
}