import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../../lib/api'
import '../../../styles/charts.css'

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4)
}

export default function TaskCompletionDonut() {
  const [counts, setCounts] = useState({ completed: 0, pending: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [animatedPercentage, setAnimatedPercentage] = useState(0)
  const [hoveredSegment, setHoveredSegment] = useState(null)
  const tooltipRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchDonut = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch('/stress/task-completion', {
          signal: controller.signal,
        })

        if (json && typeof json.json === 'function') {
          if (!json.ok) throw new Error(`Request gagal (${json.status})`)
          json = await json.json()
        }

        const payload = json?.data ?? json
        if (!payload || typeof payload !== 'object') {
          throw new Error('Format response tidak dikenali')
        }

        setCounts({
          completed: Number(payload.completed ?? 0),
          pending: Number(payload.pending ?? 0),
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Gagal mengambil data donut tugas:', err)
          setCounts({ completed: 0, pending: 0 })
          setError('Gagal memuat data tugas.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchDonut()
    return () => controller.abort()
  }, [])

  const finalCompleted = counts.completed
  const finalPending = counts.pending
  const total = finalCompleted + finalPending
  const targetPercentage = total > 0 ? Math.round((finalCompleted / total) * 100) : 0
  const pendingPercentage = total > 0 ? 100 - targetPercentage : 0

  useEffect(() => {
    const duration = 800
    const startTime = performance.now()
    let frameId

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const currentVal = Math.round(targetPercentage * easeOutQuart(progress))
      setAnimatedPercentage(currentVal)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      if (frameId) cancelAnimationFrame(frameId)
    }
  }, [targetPercentage])

  useEffect(() => {
    const tooltipEl = tooltipRef.current
    if (!tooltipEl || !hoveredSegment) return

    const anim = tooltipEl.animate(
      [
        { opacity: 0, transform: 'translate(-50%, 6px) scale(0.95)' },
        { opacity: 1, transform: 'translate(-50%, 0px) scale(1)' },
      ],
      {
        duration: 170,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => anim.cancel()
  }, [hoveredSegment])

  const radius = 52
  const circumference = 2 * Math.PI * radius
  const animatedPendingRatio = total > 0 ? Math.max(0, 100 - animatedPercentage) : 0

  const completedArcLength = (animatedPercentage / 100) * circumference
  const pendingArcLength = (animatedPendingRatio / 100) * circumference

  const isCompletedHovered = hoveredSegment === 'completed'
  const isPendingHovered = hoveredSegment === 'pending'

  const centerValue = loading
    ? '...'
    : isCompletedHovered
      ? `${targetPercentage}%`
      : isPendingHovered
        ? `${pendingPercentage}%`
        : `${animatedPercentage}%`

  const centerLabel = isPendingHovered ? 'Belum Selesai' : 'Selesai'

  return (
    <div
      style={{ backgroundColor: 'rgba(244, 214, 220, 0.45)', color: '#2A3D34' }}
      className="panel chart-panel chart-panel--between rounded-[20px] border border-[#D99BA8]/80 shadow-[0_4px_14px_rgba(42,61,52,0.03)]"
      onMouseLeave={() => setHoveredSegment(null)}
    >
      <div>
        <h3 className="chart-title font-bold text-[#2A3D34]">
          Tugas Selesai vs Belum Selesai
        </h3>
        <p className="chart-hint text-[#2A3D34]/75">
          {error ?? 'Arahkan kursor ke lingkaran atau kartu untuk detail'}
        </p>
      </div>

      <div className="donut-stage">
        {hoveredSegment && total > 0 && (
          <div
            ref={tooltipRef}
            style={{
              left: isCompletedHovered ? '32%' : '68%',
              backgroundColor: '#F5F4F2',
              color: '#2A3D34',
              border: '1px solid #D99BA8',
            }}
            className="chart-tooltip chart-tooltip--donut rounded-xl shadow-[0_8px_22px_rgba(42,61,52,0.1)]"
          >
            <div className="chart-tooltip-top chart-tooltip-top--tight">
              <span className="chart-tooltip-label font-semibold text-[#2A3D34]">
                {isCompletedHovered ? 'Tugas Selesai' : 'Belum Selesai'}
              </span>
              <span
                style={
                  isCompletedHovered
                    ? { backgroundColor: '#788E6C', color: '#F5F4F2' }
                    : { backgroundColor: '#D99BA8', color: '#2A3D34' }
                }
                className="chart-tooltip-badge rounded-full px-2 py-0.5 font-semibold"
              >
                {isCompletedHovered ? `${targetPercentage}%` : `${pendingPercentage}%`}
              </span>
            </div>
            <div className="chart-tooltip-meta text-[#2A3D34]/80">
              <p>
                Jumlah:{' '}
                <strong className="text-[#2A3D34]">
                  {isCompletedHovered ? finalCompleted : finalPending} dari {total} tugas
                </strong>
              </p>
            </div>
          </div>
        )}

        <div className="donut-wrapper">
          <svg className="donut-svg" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
              stroke="#D99BA8"
              strokeWidth={isPendingHovered ? '18' : '15'}
              strokeDasharray={`${pendingArcLength} ${circumference}`}
              strokeDashoffset={-completedArcLength}
              strokeLinecap="butt"
              tabIndex={0}
              role="button"
              aria-label={`Belum selesai ${pendingPercentage}%`}
              onMouseEnter={() => setHoveredSegment('pending')}
              onFocus={() => setHoveredSegment('pending')}
              onBlur={() => setHoveredSegment(null)}
              className={`donut-segment ${isCompletedHovered ? 'donut-segment--dimmed' : ''}`}
            />

            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="transparent"
              stroke="#788E6C"
              strokeWidth={isCompletedHovered ? '18' : '15'}
              strokeDasharray={`${completedArcLength} ${circumference}`}
              strokeDashoffset={0}
              strokeLinecap="butt"
              tabIndex={0}
              role="button"
              aria-label={`Selesai ${targetPercentage}%`}
              onMouseEnter={() => setHoveredSegment('completed')}
              onFocus={() => setHoveredSegment('completed')}
              onBlur={() => setHoveredSegment(null)}
              className={`donut-segment ${isPendingHovered ? 'donut-segment--dimmed' : ''}`}
            />
          </svg>

          <div className="donut-center">
            <span className="donut-center-value font-bold text-[#2A3D34]">
              {centerValue}
            </span>
            <span className="donut-center-label text-[#2A3D34]/75">
              {centerLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="donut-legend-grid">
        <div
          tabIndex={0}
          onMouseEnter={() => setHoveredSegment('completed')}
          onFocus={() => setHoveredSegment('completed')}
          onBlur={() => setHoveredSegment(null)}
          style={{ backgroundColor: '#F5F4F2' }}
          className={`donut-legend-card donut-legend-card--completed rounded-2xl border border-[#D99BA8]/75 ${
            isCompletedHovered
              ? 'ring-1 ring-[#788E6C]'
              : isPendingHovered
                ? 'opacity-65'
                : ''
          }`}
        >
          <span
            style={{ backgroundColor: '#788E6C' }}
            className="donut-legend-dot"
          />
          <div>
            <p className="donut-legend-label text-[#2A3D34]/75">Selesai</p>
            <p className="donut-legend-count font-bold text-[#2A3D34]">
              {loading ? '-' : finalCompleted} Tugas
            </p>
          </div>
        </div>

        <div
          tabIndex={0}
          onMouseEnter={() => setHoveredSegment('pending')}
          onFocus={() => setHoveredSegment('pending')}
          onBlur={() => setHoveredSegment(null)}
          style={{ backgroundColor: '#F5F4F2' }}
          className={`donut-legend-card donut-legend-card--pending rounded-2xl border border-[#D99BA8]/75 ${
            isPendingHovered
              ? 'ring-1 ring-[#D99BA8]'
              : isCompletedHovered
                ? 'opacity-65'
                : ''
          }`}
        >
          <span
            style={{ backgroundColor: '#D99BA8' }}
            className="donut-legend-dot"
          />
          <div>
            <p className="donut-legend-label text-[#2A3D34]/75">Belum Selesai</p>
            <p className="donut-legend-count font-bold text-[#2A3D34]">
              {loading ? '-' : finalPending} Tugas
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}