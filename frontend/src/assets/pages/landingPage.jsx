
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

  // Timer countdown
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

  // Animasi halus khusus pada timer card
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
    <div className="landing-page relative min-h-screen overflow-x-clip bg-[#FFF7FA] text-[#3F3540]">

      {/* Background */}
      <div
        aria-hidden="true"
        className="pastel-dot-bg pointer-events-none fixed inset-0 z-0 opacity-50"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-16 top-28 z-0 h-56 w-56 rounded-full bg-[#F3DCE7]/60 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-20 top-64 z-0 h-64 w-64 rounded-full bg-[#EAD5E0]/50 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-[14%] top-28 z-0 h-24 w-24 rounded-full border-2 border-[#EAD5E0]/70 bg-[#FFF7FA]/30"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-20 left-[10%] z-0 h-12 w-28 rounded-full border border-[#EAD5E0]/70 bg-[#F3DCE7]/30"
      />

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-[#EAD5E0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAD5E0] bg-[#F3DCE7]">
              <img
                src="/images/logo.png"
                alt="Logo PilahRasa"
                className="h-5 w-5 object-contain"
              />
            </div>

            <span className="text-base font-bold tracking-tight text-[#713B59]">
              PilahRasa
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#8A7C87] md:flex">
            <a href="#fitur" className="transition hover:text-[#713B59]">
              Tentang
            </a>
            <a href="#cara-kerja" className="transition hover:text-[#713B59]">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLogin}
              className="soft-nyoy-btn rounded-full px-4 py-2 text-xs font-semibold text-[#713B59] hover:bg-[#F3DCE7]"
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              className="soft-nyoy-btn rounded-full bg-[#D96C9D] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#B94F7F]"
            >
              Mulai Gratis
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD5E0] bg-[#F3DCE7] px-3.5 py-1 text-xs font-semibold text-[#713B59]">
            Pomodoro Timer &amp; To-Do List
          </span>

          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-[#713B59] sm:text-5xl">
            Kelola waktu dan tugas dengan lebih teratur.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#8A7C87]">
            PilahRasa membantu mengatur daftar tugas, menjalankan sesi fokus,
            serta menyediakan waktu istirahat secara terjadwal dalam satu aplikasi.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              className="soft-nyoy-btn inline-flex items-center gap-2 rounded-full bg-[#D96C9D] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#B94F7F]"
            >
              Mulai Sekarang <ArrowRight size={16} />
            </button>

            <a
              href="#cara-kerja"
              className="soft-nyoy-btn rounded-full border border-[#EAD5E0] bg-white px-6 py-3 text-sm font-semibold text-[#713B59] hover:bg-[#F3DCE7]"
            >
              Pelajari Cara Kerja
            </a>
          </div>
        </div>

        {/* Timer */}
        <div
          ref={timerCardRef}
          className="timer-card rounded-3xl border border-[#EAD5E0] bg-white p-7 shadow-[0_12px_35px_rgba(113,59,89,0.10)] will-change-transform"
        >
          <div className="mx-auto flex max-w-xs rounded-xl border border-[#EAD5E0] bg-[#F3DCE7] p-1 text-xs">
            <span className="flex-1 rounded-lg bg-white py-1.5 text-center font-semibold text-[#713B59] shadow-sm">
              Waktu Fokus
            </span>
            <span className="flex-1 py-1.5 text-center text-[#8A7C87]">
              Istirahat
            </span>
          </div>

          <div className="my-7 flex justify-center">
            <div
              className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-[9px] border-[#D96C9D] bg-[#FFF7FA] transition-transform duration-300 ${
                isRunning ? 'scale-[1.03]' : 'scale-100'
              }`}
            >
              <span className="text-3xl font-bold tracking-tight text-[#713B59]">
                {formatTime(secondsLeft)}
              </span>
              <span className="mt-1 text-xs font-medium text-[#8A7C87]">
                Sesi Belajar
              </span>
            </div>
          </div>

          <p className="mb-4 text-center text-[11px] font-medium text-[#8A7C87]">
            {isRunning
              ? 'Sesi fokus sedang berlangsung.'
              : 'Tekan mulai untuk mencoba timer.'}
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              disabled={secondsLeft === 0}
              className="soft-nyoy-btn inline-flex items-center gap-2 rounded-full bg-[#D96C9D] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#B94F7F] disabled:cursor-not-allowed disabled:opacity-50"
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
              className="soft-nyoy-btn inline-flex items-center gap-1.5 rounded-full border border-[#EAD5E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#713B59] hover:bg-[#F3DCE7]"
            >
              <RotateCcw size={13} /> Atur Ulang
            </button>
          </div>
        </div>
      </section>

      {/* Tentang PilahRasa */}
      <section
        id="fitur"
        className="relative z-10 border-t border-[#EAD5E0] bg-white py-20"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.3fr] md:gap-20">
            <div>
              <span className="text-xs font-semibold tracking-[0.18em] text-[#B94F7F]">
                TENTANG PILAHRASA
              </span>

              <h2 className="mt-3 max-w-sm text-3xl font-bold leading-tight tracking-tight text-[#713B59] md:text-4xl">
                Membantu mengatur waktu dan menyelesaikan tugas secara terarah.
              </h2>

              <div className="mt-6 h-[3px] w-11 rounded-full bg-[#D96C9D]" />
            </div>

            <div className="flex items-center">
              <p className="text-base leading-[2] text-[#8A7C87]">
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

          <div className="mt-16 border-t border-[#EAD5E0] pt-5">
            <div className="flex flex-wrap justify-between gap-3 text-[10px] font-semibold tracking-[0.16em] text-[#8A7C87]">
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
          <span className="text-xs font-semibold tracking-[0.18em] text-[#B94F7F]">
            PANDUAN PENGGUNAAN
          </span>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#713B59]">
            Cara Menggunakan PilahRasa
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#EAD5E0] bg-white p-6 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(113,59,89,0.08)]"
            >
              <span className="inline-block text-xs font-bold tracking-wider text-[#B94F7F]">
                LANGKAH {item.step}
              </span>

              <h3 className="mt-2 text-base font-bold text-[#713B59]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#8A7C87]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#EAD5E0] bg-[#F3DCE7] p-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-2xl font-bold text-[#713B59]">
              Mulai Atur Aktivitasmu
            </h3>

            <p className="mt-1 text-sm text-[#8A7C87]">
              Kelola tugas dan waktu fokus melalui satu aplikasi.
            </p>
          </div>

          <button
            type="button"
            onClick={onGetStarted}
            className="soft-nyoy-btn rounded-full bg-[#D96C9D] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#B94F7F]"
          >
            Buka Aplikasi
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#EAD5E0] bg-white py-8 text-xs text-[#8A7C87]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <span>
            © {new Date().getFullYear()} PilahRasa. Semua hak dilindungi.
          </span>

          <div className="flex gap-6">
            <a href="#fitur" className="transition hover:text-[#713B59]">
              Tentang
            </a>
            <a href="#cara-kerja" className="transition hover:text-[#713B59]">
              Cara Kerja
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
