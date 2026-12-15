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

  // Ambil data donut dari backend
  useEffect(() => {
    const controller = new AbortController()

    const fetchDonut = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch('/stress/task-completion', {
          signal: controller.signal,
        })

        // Kalau apiFetch mengembalikan Response, ubah ke JSON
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
      className="panel chart-panel chart-panel--between"
      onMouseLeave={() => setHoveredSegment(null)}
    >
      <div>
        <h3 className="chart-title">Tugas Selesai vs Belum Selesai</h3>
        <p className="chart-hint">
          {error ?? 'Arahkan kursor ke lingkaran atau kartu untuk detail'}
        </p>
      </div>

      <div className="donut-stage">
        {hoveredSegment && total > 0 && (
          <div
            ref={tooltipRef}
            style={{ left: isCompletedHovered ? '32%' : '68%' }}
            className="chart-tooltip chart-tooltip--donut"
          >
            <div className="chart-tooltip-top chart-tooltip-top--tight">
              <span className="chart-tooltip-label">
                {isCompletedHovered ? 'Tugas Selesai' : 'Belum Selesai'}
              </span>
              <span
                className={`chart-tooltip-badge ${
                  isCompletedHovered
                    ? 'chart-tooltip-badge--pink'
                    : 'chart-tooltip-badge--purple'
                }`}
              >
                {isCompletedHovered ? `${targetPercentage}%` : `${pendingPercentage}%`}
              </span>
            </div>
            <div className="chart-tooltip-meta">
              <p>
                Jumlah:{' '}
                <strong>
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
              stroke="#c9b3e8"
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
              stroke="#f29cc1"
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
            <span className="donut-center-value">{centerValue}</span>
            <span className="donut-center-label">{centerLabel}</span>
          </div>
        </div>
      </div>

      <div className="donut-legend-grid">
        <div
          tabIndex={0}
          onMouseEnter={() => setHoveredSegment('completed')}
          onFocus={() => setHoveredSegment('completed')}
          onBlur={() => setHoveredSegment(null)}
          className={`donut-legend-card donut-legend-card--completed ${
            isCompletedHovered
              ? 'donut-legend-card--hovered-completed'
              : isPendingHovered
                ? 'donut-legend-card--dimmed'
                : ''
          }`}
        >
          <span className="donut-legend-dot donut-legend-dot--completed" />
          <div>
            <p className="donut-legend-label">Selesai</p>
            <p className="donut-legend-count">{loading ? '-' : finalCompleted} Tugas</p>
          </div>
        </div>

        <div
          tabIndex={0}
          onMouseEnter={() => setHoveredSegment('pending')}
          onFocus={() => setHoveredSegment('pending')}
          onBlur={() => setHoveredSegment(null)}
          className={`donut-legend-card donut-legend-card--pending ${
            isPendingHovered
              ? 'donut-legend-card--hovered-pending'
              : isCompletedHovered
                ? 'donut-legend-card--dimmed'
                : ''
          }`}
        >
          <span className="donut-legend-dot donut-legend-dot--pending" />
          <div>
            <p className="donut-legend-label">Belum Selesai</p>
            <p className="donut-legend-count">{loading ? '-' : finalPending} Tugas</p>
          </div>
        </div>
      </div>
    </div>
  )
}