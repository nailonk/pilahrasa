import { useMemo } from 'react'
import {
  ClipboardList,
  CircleCheck,
  CalendarClock,
  Clock,
  CalendarDays,
} from 'lucide-react'

import StatCard from '../components/dashboard/statCard'
import TaskList from '../components/dashboard/taskList'
import PomodoroTimer from '../components/dashboard/pomodoroTimer'
import ProductivityChart from '../components/dashboard/productivityChart'
import UpcomingTasks from '../components/dashboard/upcomingTasks'

function getTaskDurationMinutes(task) {
  if (task.durationMinutes != null && task.durationMinutes !== '') {
    const num = Number(task.durationMinutes)
    return Number.isNaN(num) || num < 0 ? 0 : num
  }

  if (task.duration_task != null && task.duration_task !== '') {
    const num = Number(task.duration_task)
    return Number.isNaN(num) || num < 0 ? 0 : num
  }

  if (typeof task.duration === 'string') {
    const match = /(\d+(?:\.\d+)?)/.exec(task.duration)
    if (match) {
      const num = Number(match[1])
      if (!Number.isNaN(num) && num >= 0) {
        return /jam|hour/i.test(task.duration) ? Math.round(num * 60) : Math.round(num)
      }
    }
  }

  return 0
}

function formatTotalDuration(totalMinutes = 0) {
  const safeMinutes = Math.max(0, Math.round(Number(totalMinutes) || 0))
  const hours = Math.floor(safeMinutes / 60)
  const minutes = safeMinutes % 60
  return `${hours}j ${minutes}m`
}

export default function Dashboard({
  tasks = [],
  onToggleTask,
  onNavigateToTodo,
  onOpenAddForm,
}) {
  const completed = useMemo(
    () => tasks.filter(task => task.completed ?? task.status === 'done').length,
    [tasks]
  )

  const pending = tasks.length - completed

  const totalDurationLabel = useMemo(() => {
    const totalMinutes = tasks.reduce(
      (sum, task) => sum + getTaskDurationMinutes(task),
      0
    )
    return formatTotalDuration(totalMinutes)
  }, [tasks])

  const dateLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  return (
    <main className="page-content">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">
            Selamat pagi!
          </h1>
          <p className="text-[13px] text-[#887b91]">
            Mari buat hari ini lebih produktif.
          </p>
        </div>

        <div className="date-chip">
          <CalendarDays size={11} />
          {dateLabel}
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          value={tasks.length}
          label="Total Tugas"
          tone="stat-pink"
        />

        <StatCard
          icon={CircleCheck}
          value={completed}
          label="Tugas Selesai"
          tone="stat-green"
        />

        <StatCard
          icon={CalendarClock}
          value={pending}
          label="Tugas Tertunda"
          tone="stat-orange"
        />

        <StatCard
          icon={Clock}
          value={totalDurationLabel}
          label="Total Waktu Fokus"
          tone="stat-purple"
        />
      </div>

      <div className="dashboard-grid">
        <TaskList
          tasks={tasks}
          onToggleTask={onToggleTask}
          onOpenAddTodo={onOpenAddForm}
          onViewAll={onNavigateToTodo}
        />

        <UpcomingTasks
          tasks={tasks}
          onViewAll={onNavigateToTodo}
        />

        <PomodoroTimer />
        <ProductivityChart />
      </div>
    </main>
  )
}
