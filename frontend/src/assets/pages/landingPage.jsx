import { useState, useEffect, useRef } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
} from 'lucide-react'
import '../../styles/landingPage.css'

const STEPS = [
  {
    step: '01',
    title: 'Pilih Tugas dan Durasi',
    desc: 'Tambahkan tugas ke dalam daftar, kemudian tentukan durasi fokus yang ingin digunakan.',
  },
  {
    step: '02',
    title: 'Mulai Sesi Fokus',
    desc: 'Jalankan timer dan kerjakan tugas sesuai waktu yang telah ditentukan.',
  },
  {
    step: '03',
    title: 'Istirahat dan Selesaikan',
    desc: 'Gunakan waktu istirahat yang tersedia, kemudian lanjutkan atau selesaikan tugas.',
  },
]

export default function PomodoroLandingPage({ onGetStarted, onLogin }) {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)

  const timerCardRef = useRef(null)

  useEffect(() => {
    if (!isRunning) return undefined

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let rafId = 0

    const startTime = performance.now()

    const handleMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2
      targetY = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const handleMouseLeave = () => {
      targetX = 0
      targetY = 0
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)

    const animate = (now) => {
      const t = (now - startTime) / 1000

      currentX += (targetX - currentX) * 0.055
      currentY += (targetY - currentY) * 0.055

      if (timerCardRef.current) {
        const idleX = Math.sin(t * 1.1) * 3
        const idleY = Math.cos(t * 1.45) * 4
        const idleRot = Math.sin(t * 1.25) * 0.5

        const moveX = currentX * 8
        const moveY = currentY * 7
        const moveRot = currentX * 1.2

        timerCardRef.current.style.transform =
          `translate3d(${(idleX + moveX).toFixed(2)}px, ${(idleY + moveY).toFixed(2)}px, 0) rotate(${(idleRot + moveRot).toFixed(2)}deg)`
      }

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60)
    const rem = secs % 60

    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
  }

  return (
    <div
      style={{ backgroundColor: '#F5F4F2', color: '#2A3D34' }}
      className="landing-page relative min-h-screen overflow-x-clip"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pastel-dot-bg pointer-events-none fixed inset-0 z-0 opacity-35"
      />

      <div
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
        className="pointer-events-none fixed -left-16 top-28 z-0 h-56 w-56 rounded-full blur-3xl"
      />

      <div
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(217, 155, 168, 0.25)' }}
        className="pointer-events-none fixed -right-20 top-64 z-0 h-64 w-64 rounded-full blur-3xl"
      />

      <div
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.25)' }}
        className="pointer-events-none fixed right-[14%] top-28 z-0 h-24 w-24 rounded-full border-2 border-[#D99BA8]/65"
      />

      <div
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(244, 214, 220, 0.35)' }}
        className="pointer-events-none fixed bottom-20 left-[10%] z-0 h-12 w-28 rounded-full border border-[#D99BA8]/65"
      />

      {/* Navbar */}
      <header
        style={{ backgroundColor: 'rgba(245, 244, 242, 0.92)' }}
        className="sticky top-0 z-20 border-b border-[#D99BA8]/75 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div
              style={{ backgroundColor: '#F4D6DC' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D99BA8]/75"
            >
              <img
                src="/images/logo.png"
                alt="Logo PilahRasa"
                className="h-5 w-5 object-contain"
              />
            </div>

            <span className="text-base font-bold tracking-tight text-[#2A3D34]">
              PilahRasa
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#2A3D34]/75 md:flex">
            <a href="#fitur" className="transition hover:text-[#2A3D34]">
              Tentang
            </a>
            <a href="#cara-kerja" className="transition hover:text-[#2A3D34]">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLogin}
              className="soft-nyoy-btn cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]/65"
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="soft-nyoy-btn cursor-pointer rounded-full px-5 py-2 text-xs font-semibold shadow-2xs transition hover:opacity-95"
            >
              Mulai Gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span
            style={{ backgroundColor: '#F4D6DC' }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D99BA8]/80 px-3.5 py-1 text-xs font-semibold text-[#2A3D34]"
          >
            Pomodoro Timer &amp; To-Do List
          </span>

          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-[#2A3D34] sm:text-5xl">
            Kelola waktu dan tugas dengan lebih teratur.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#2A3D34]/75">
            PilahRasa membantu mengatur daftar tugas, menjalankan sesi fokus,
            serta menyediakan waktu istirahat secara terjadwal dalam satu aplikasi.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="soft-nyoy-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold shadow-sm transition hover:opacity-95"
            >
              Mulai Sekarang <ArrowRight size={16} />
            </button>

            <a
              href="#cara-kerja"
              style={{ backgroundColor: '#F5F4F2' }}
              className="soft-nyoy-btn rounded-full border border-[#D99BA8]/80 px-6 py-3 text-sm font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]/55"
            >
              Pelajari Cara Kerja
            </a>
          </div>
        </div>

        {/* Timer */}
        <div
          ref={timerCardRef}
          style={{ backgroundColor: '#F5F4F2' }}
          className="timer-card rounded-3xl border border-[#D99BA8]/80 p-7 shadow-[0_12px_32px_rgba(42,61,52,0.08)] will-change-transform"
        >
          <div
            style={{ backgroundColor: 'rgba(244, 214, 220, 0.5)' }}
            className="mx-auto flex max-w-xs rounded-xl border border-[#D99BA8]/75 p-1 text-xs"
          >
            <span
              style={{ backgroundColor: '#F5F4F2' }}
              className="flex-1 rounded-lg border border-[#D99BA8]/60 py-1.5 text-center font-semibold text-[#2A3D34] shadow-2xs"
            >
              Waktu Fokus
            </span>
            <span className="flex-1 py-1.5 text-center text-[#2A3D34]/70">
              Istirahat
            </span>
          </div>

          <div className="my-7 flex justify-center">
            <div
              style={{
                backgroundColor: 'rgba(244, 214, 220, 0.25)',
                borderColor: isRunning ? '#788E6C' : '#D99BA8',
              }}
              className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-[9px] transition-all duration-300 ${
                isRunning ? 'scale-[1.03]' : 'scale-100'
              }`}
            >
              <span className="text-3xl font-bold tracking-tight text-[#2A3D34]">
                {formatTime(secondsLeft)}
              </span>
              <span className="mt-1 text-xs font-medium text-[#2A3D34]/70">
                Sesi Belajar
              </span>
            </div>
          </div>

          <p className="mb-4 text-center text-[11px] font-medium text-[#2A3D34]/70">
            {isRunning
              ? 'Sesi fokus sedang berlangsung.'
              : 'Tekan mulai untuk mencoba timer.'}
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              disabled={secondsLeft === 0}
              style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
              className="soft-nyoy-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRunning ? <Pause size={14} /> : <Play size={14} />}
              {isRunning ? 'Jeda' : 'Mulai'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false)
                setSecondsLeft(25 * 60)
              }}
              style={{ backgroundColor: '#F5F4F2' }}
              className="soft-nyoy-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D99BA8]/80 px-4 py-2.5 text-xs font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]/55"
            >
              <RotateCcw size={13} className="text-[#D99BA8]" /> Atur Ulang
            </button>
          </div>
        </div>
      </section>

      {/* Tentang PilahRasa */}
      <section
        id="fitur"
        style={{ backgroundColor: '#F5F4F2' }}
        className="relative z-10 border-t border-[#D99BA8]/75 py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.3fr] md:gap-20">
            <div>
              <span className="text-xs font-semibold tracking-[0.18em] text-[#2A3D34]/65">
                TENTANG PILAHRASA
              </span>

              <h2 className="mt-3 max-w-sm text-3xl font-bold leading-tight tracking-tight text-[#2A3D34] md:text-4xl">
                Membantu mengatur waktu dan menyelesaikan tugas secara terarah.
              </h2>

              <div
                style={{ backgroundColor: '#D99BA8' }}
                className="mt-6 h-[3px] w-11 rounded-full"
              />
            </div>

            <div className="flex items-center">
              <p className="text-base leading-[2] text-[#2A3D34]/80">
                PilahRasa merupakan aplikasi yang menggabungkan metode Pomodoro
                dan To-Do List untuk membantu pengguna mengelola aktivitas harian.
                Aplikasi ini mengatur sesi fokus dan waktu istirahat secara otomatis,
                menyimpan progres sesi agar tetap tercatat saat pengguna berpindah
                halaman atau memuat ulang aplikasi, serta memperbarui status tugas
                yang terhubung ketika sesi fokus selesai. Melalui fitur tersebut,
                PilahRasa membantu pengguna menyusun prioritas dan menjalankan
                aktivitas dengan lebih teratur.
              </p>
            </div>
          </div>

          <div className="mt-16 border-t border-dashed border-[#D99BA8]/80 pt-5">
            <div className="flex flex-wrap justify-between gap-3 text-[10px] font-semibold tracking-[0.16em] text-[#2A3D34]/65">
              <span>TIME MANAGEMENT</span>
              <span>TASK ORGANIZATION</span>
              <span>FOCUS SESSION</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section
        id="cara-kerja"
        className="relative z-10 mx-auto max-w-6xl px-6 py-20"
      >
        <div className="max-w-xl">
          <span className="text-xs font-semibold tracking-[0.18em] text-[#2A3D34]/65">
            PANDUAN PENGGUNAAN
          </span>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#2A3D34]">
            Cara Menggunakan PilahRasa
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              style={{ backgroundColor: '#F5F4F2' }}
              className="rounded-2xl border border-[#D99BA8]/75 p-6 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(42,61,52,0.07)]"
            >
              <span
                style={{ backgroundColor: '#F4D6DC' }}
                className="inline-block rounded-full border border-[#D99BA8]/70 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#2A3D34]"
              >
                LANGKAH {item.step}
              </span>

              <h3 className="mt-3 text-base font-bold text-[#2A3D34]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#2A3D34]/75">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div
          style={{ backgroundColor: 'rgba(244, 214, 220, 0.55)' }}
          className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#D99BA8]/80 p-8 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-2xl font-bold text-[#2A3D34]">
              Mulai Atur Aktivitasmu
            </h3>

            <p className="mt-1 text-sm text-[#2A3D34]/75">
              Kelola tugas dan waktu fokus melalui satu aplikasi.
            </p>
          </div>

          <button
            type="button"
            onClick={onGetStarted}
            style={{ backgroundColor: '#2A3D34', color: '#F5F4F2' }}
            className="soft-nyoy-btn cursor-pointer rounded-full px-7 py-3 text-sm font-semibold shadow-2xs transition hover:opacity-95"
          >
            Buka Aplikasi
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{ backgroundColor: '#F5F4F2' }}
        className="relative z-10 border-t border-[#D99BA8]/75 py-8 text-xs text-[#2A3D34]/70"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <span>
            © {new Date().getFullYear()} PilahRasa. Semua hak dilindungi.
          </span>

         <div className="flex gap-6">
            <a href="#fitur" className="transition hover:text-[#2A3D34]">
              Tentang
            </a>
            <a href="#cara-kerja" className="transition hover:text-[#2A3D34]">
              Cara Kerja
            </a>
            <a href="/privacy-policy" className="transition hover:text-[#2A3D34]">
              Privacy Policy
            </a>
            <a href="/terms" className="transition hover:text-[#2A3D34]">
              Terms of Service
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}