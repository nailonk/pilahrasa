import { useState } from 'react'
import { TrendingUp, CircleCheck, ClipboardList, Clock, Award } from 'lucide-react'
import StatCard from '../components/dashboard/statCard'
import WeeklyProductivityChart from '../components/productivity/productivityChart'
import TaskCompletionDonut from '../components/productivity/taskCompletion'
import DailyFocusChart from '../components/productivity/dailyFocusChart'

export default function ProductivityPage() {
  const [period, setPeriod] = useState('Minggu Ini')

  const stats =
    period === 'Minggu Ini'
      ? { completed: 9, pending: 5, focusTime: '6j 40m', score: '86%' }
      : { completed: 34, pending: 8, focusTime: '24j 15m', score: '81%' }

  return (
    <main className="page-content">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">Produktivitas</h1>
          <p className="text-[13px] text-[#887b91]">
            Pantau perkembangan dan kebiasaan produktifmu.
          </p>
        </div>

        <div className="period-switch">
          {['Minggu Ini', 'Bulan Ini'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={period === tab ? 'period-active' : ''}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 flex items-center gap-3.5 rounded-2xl border border-[#f5d9e5] bg-[#fff2f7] px-4 py-3.5">
        <div className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white text-[#d46b9a] shadow-xs">
          <TrendingUp size={15} />
        </div>
        <p className="text-[12px] font-medium text-[#5c3e52]">
          Produktivitasmu meningkat dibandingkan periode sebelumnya. Pertahankan ritme fokus yang
          tenang dan konsisten!
        </p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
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

      <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_1fr]">
        <WeeklyProductivityChart period={period} />
        <TaskCompletionDonut completedCount={stats.completed} pendingCount={stats.pending} />
      </div>

      <DailyFocusChart period={period} />
    </main>
  )
}