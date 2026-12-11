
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

export default function Dashboard({
  tasks = [],
  onToggleTask,
  onNavigateToTodo,
  onOpenAddForm,
}) {
  const completed = useMemo(
    () => tasks.filter(task => task.completed).length,
    [tasks]
  )

  const pending = tasks.length - completed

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
          value="6j 40m"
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
