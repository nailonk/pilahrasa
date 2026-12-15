import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../../lib/api'
import '../../../styles/charts.css'

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} menit`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}j ${mins}m` : `${hours}j`
}

export default function DailyFocusChart() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [animatedMinutes, setAnimatedMinutes] = useState([])
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [tooltipLeft, setTooltipLeft] = useState(0)
  const tooltipRef = useRef(null)

  // Ambil data dari backend (getFocusChart)
  useEffect(() => {
    const controller = new AbortController()

    const fetchFocus = async () => {
      setLoading(true)
      setError(null)

      try {
        let json = await apiFetch('/stress/focus-chart', {
          signal: controller.signal,
        })

        if (json && typeof json.json === 'function') {
          if (!json.ok) throw new Error(`Request gagal (${json.status})`)
          json = await json.json()
        }

        const payload = json?.data ?? json
        const rows = Array.isArray(payload?.items) ? payload.items : []

        setData(
          rows.map((r) => ({
            label: String(r.label),
            minutes: Number(r.minutes) || 0,
            sessions: Number(r.sessions) || 0,
          }))
        )
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Gagal mengambil data grafik fokus:', err)
          setData([])
          setError('Gagal memuat data grafik fokus.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchFocus()
    return () => controller.abort()
  }, [])

  // Nilai turunan dari data asli
  const totalMinutes = data.reduce((sum, i) => sum + i.minutes, 0)
  const totalSessions = data.reduce((sum, i) => sum + i.sessions, 0)
  const average = totalSessions > 0 ? totalMinutes / totalSessions : 0
  const maxValue = Math.max(0, ...data.map((i) => i.minutes))
  const maxMinutes = Math.max(10, Math.ceil((maxValue * 1.15) / 5) * 5)
  const activeIndex = maxValue > 0 ? data.findIndex((i) => i.minutes === maxValue) : -1

  const subtitle = loading
    ? 'Memuat...'
    : totalMinutes === 0
      ? 'Belum ada tugas yang dikerjakan hari ini'
      : `Rata-rata ${Math.round(average)} menit / sesi`

  const getColorClass = (item, idx) => {
    if (idx === activeIndex) return 'bar-color-pink'
    return item.minutes >= average ? 'bar-color-lavender' : 'bar-color-lavender-light'
  }

  // Animasi batang
  useEffect(() => {
    setHoveredIndex(null)
    const targets = data.map((item) => item.minutes)
    const duration = 600
    const stagger = 45
    const startTime = performance.now()
    let frameId

    setAnimatedMinutes(targets.map(() => 0))

    const tick = (now) => {
      const elapsed = now - startTime
      let allDone = true

      const nextValues = targets.map((target, index) => {
        const itemElapsed = elapsed - index * stagger
        if (itemElapsed <= 0) {
          allDone = false
          return 0
        }
        const rawProgress = Math.min(itemElapsed / duration, 1)
        if (rawProgress < 1) {
          allDone = false
        }
        return Math.round(target * easeOutCubic(rawProgress))
      })

      setAnimatedMinutes(nextValues)

      if (!allDone) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      if (frameId) cancelAnimationFrame(frameId)
    }
  }, [data])

  // Animasi tooltip
  useEffect(() => {
    const tooltipEl = tooltipRef.current
    if (!tooltipEl || hoveredIndex === null) return

    const anim = tooltipEl.animate(
      [
        { opacity: 0, transform: 'translate(-50%, 6px) scale(0.96)' },
        { opacity: 1, transform: 'translate(-50%, 0px) scale(1)' },
      ],
      {
        duration: 180,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    return () => anim.cancel()
  }, [hoveredIndex])

  // Posisi tooltip mengikuti batang yang di-hover
  const showTooltip = (idx, el) => {
    setHoveredIndex(idx)
    setTooltipLeft(el.offsetLeft + el.offsetWidth / 2)
  }

  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null

  return (
    <div className="panel chart-panel" onMouseLeave={() => setHoveredIndex(null)}>
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Durasi Fokus Per Sesi (Menit)</h3>
          <p className="chart-hint">
            {error ?? 'Arahkan kursor ke batang untuk detail durasi & sesi'}
          </p>
        </div>
        <span className="chart-subtitle">{subtitle}</span>
      </div>

      <div
        className="bar-chart-plot bar-chart-plot--focus"
        style={{ justifyContent: 'flex-start' }}
      >
        {!loading && !error && data.length === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <p className="chart-hint">Belum ada tugas yang dikerjakan hari ini.</p>
          </div>
        )}

        {hoveredItem && (
          <div
            ref={tooltipRef}
            style={{ left: `${tooltipLeft}px` }}
            className="chart-tooltip chart-tooltip--wide"
          >
            <div className="chart-tooltip-top">
              <span className="chart-tooltip-label">{hoveredItem.label}</span>
              <span className="chart-tooltip-badge chart-tooltip-badge--purple">
                {hoveredItem.minutes}m
              </span>
            </div>
            <div className="chart-tooltip-meta">
              <p>
                Total waktu: <strong>{formatDuration(hoveredItem.minutes)}</strong>
              </p>
              <p>
                Sesi fokus: <strong>{hoveredItem.sessions} sesi</strong>
              </p>
            </div>
          </div>
        )}

        {data.map((item, idx) => {
          const displayMinutes = animatedMinutes[idx] ?? 0
          const heightPercent = Math.min(
            Math.round((displayMinutes / maxMinutes) * 100),
            100
          )
          const isActive = idx === activeIndex
          const isHovered = hoveredIndex === idx
          const isDimmed = hoveredIndex !== null && !isHovered

          const valueClasses = [
            'bar-chart-value',
            isActive ? 'bar-chart-value--active' : '',
            isHovered ? 'bar-chart-value--hovered-purple' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const barClasses = [
            'bar-chart-bar',
            getColorClass(item, idx),
            isHovered ? 'bar-chart-bar--hovered-purple' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const labelClasses = [
            'bar-chart-label',
            isActive ? 'bar-chart-label--active' : '',
            isHovered ? 'bar-chart-label--hovered' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <div
              key={idx}
              tabIndex={0}
              style={{ flex: '0 0 auto', width: '64px' }}
              onMouseEnter={(e) => showTooltip(idx, e.currentTarget)}
              onFocus={(e) => showTooltip(idx, e.currentTarget)}
              onBlur={() => setHoveredIndex(null)}
              className={`bar-chart-col ${isDimmed ? 'bar-chart-col--dimmed' : ''}`}
            >
              <span className={valueClasses}>{displayMinutes}m</span>
              <div className="bar-chart-track bar-chart-track--focus">
                <div style={{ height: `${heightPercent}%` }} className={barClasses} />
              </div>
              <span className={labelClasses}>{item.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}