import PomodoroTimerCard from '../components/pomodoro/pomodoroTimerCard'
import TaskSelectorCard from '../components/pomodoro/taskSelectorCard'
import FocusHistoryCard from '../components/pomodoro/focusHistoryCard'

export default function PomodoroPage({ tasks }) {
  return (
    <main className="page-content">
      <div className="mb-5">
        <h1 className="text-[25px] font-bold tracking-tight text-[#3d3047]">Pomodoro</h1>
        <p className="text-[13px] text-[#887b91]">Fokus pada satu hal dalam satu waktu.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_1fr]">
        {/* Kolom Kiri: Timer & Pengaturan Durasi */}
        <PomodoroTimerCard />

        {/* Kolom Kanan: Pilihan Tugas & Riwayat */}
        <div className="space-y-5">
          <TaskSelectorCard tasks={tasks} />
          <FocusHistoryCard />
        </div>
      </div>
    </main>
  )
}