import { useState } from 'react'
import { weeklyProductivity, monthlyProductivity } from "../../data/dummyData";

export default function ProductivityChart() {
  const [period, setPeriod] = useState('Minggu')
  const data = period === 'Minggu' ? weeklyProductivity : monthlyProductivity
  return (
    <section className="panel productivity-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="section-title">Produktivitas Saya</h2>
          <span className="score-pill">Skor 86%</span>
        </div>
        <div className="period-switch">
          {['Minggu', 'Bulan'].map(item => (
            <button key={item} className={period === item ? 'period-active' : ''} onClick={() => setPeriod(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-area">
        {data.map((item, index) => (
          <div className="chart-column" key={item.day}>
            <div className="bar-pair">
              <div className="chart-bar bar-pink" style={{ height: `${item.tasks}%` }} title={`Tugas selesai ${item.tasks}%`} />
              <div className="chart-bar bar-purple" style={{ height: `${item.focus}%` }} title={`Waktu fokus ${item.focus}%`} />
            </div>
            <span className={`chart-day ${index === 4 && period === 'Minggu' ? 'font-semibold text-[#3d3047]' : ''}`}>{item.day}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-4 border-t border-[#f4eaf1] pt-2 text-[8px] text-[#887b91]">
        <span className="inline-flex items-center gap-1.5"><i className="legend-dot bg-[#efa0c5]" /> Tugas Selesai</span>
        <span className="inline-flex items-center gap-1.5"><i className="legend-dot bg-[#c9b2e9]" /> Waktu Fokus</span>
      </div>
    </section>
  )
}
