import { useCallback, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { apiFetch } from './lib/api'
import { CalendarDays } from 'lucide-react'

import PomodoroLandingPage from './assets/pages/landingPage'
import LoginPage from './assets/components/auth/loginPage'
import RegisterPage from './assets/components/auth/registerPage'
import ResetPassword from './assets/components/auth/resetPassword'

import Sidebar from './assets/components/dashboard/sidebar'
import Navbar from './assets/components/dashboard/navbar'

import Dashboard from './assets/pages/dashboard'
import TodoListPage from './assets/pages/todoList'
import TodoFormPage from './assets/components/todo/todoFormPage'
import PomodoroPage from './assets/pages/pomodoro'
import ProductivityPage from './assets/pages/productivity'
import AccountSettings from './assets/pages/accountSettings'

import PrivacyPolicy from './assets/pages/privacyPolicy';
import TermsOfService from './assets/pages/termsService';

const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000' : '')
).replace(/\/+$/, '')

if (!API_URL) {
  console.error('VITE_API_URL belum diatur. Permintaan ke backend akan gagal.')
}

// FORMAT DEADLINE DARI DATABASE
const formatDeadlineDisplay = (isoString) => {
  if (!isoString) return ''

  const date = new Date(isoString)

  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day}, ${hours}:${minutes}`
}


// KONVERSI DATA DATABASE KE FORMAT UI
const mapDbTaskToUi = (row) => {
  const minutes = row.duration_minutes ?? row.duration_task ?? null

  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    duration: minutes !== null ? `${minutes} menit` : '-',
    durationMinutes: minutes,
    deadline: formatDeadlineDisplay(row.deadline),
    rawDeadline: row.deadline || null,
    priority: row.priority || 'Sedang',
    completed: row.status === 'done',
    status: row.status || 'pending',
  }
}

export default function App() {
  const [authView, setAuthView] = useState('login')
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // DATA TASK
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)

  // SESSION
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const userId = session?.user?.id ?? null

  // NOTIFIKASI AUTH
  const [authNotice, setAuthNotice] = useState('')

  const [showCalendarPrompt, setShowCalendarPrompt] = useState(false)

  const userName =
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email?.split('@')[0] ||
    'Pengguna'

  // DETEKSI CALLBACK VERIFIKASI EMAIL
  const [emailCallbackProcessing, setEmailCallbackProcessing] = useState(
    () =>
      new URLSearchParams(window.location.search).get('auth') ===
      'email-confirmation'
  )

  // DETEKSI CALLBACK RESET PASSWORD
  const [resetPasswordMode, setResetPasswordMode] = useState(
    () =>
      new URLSearchParams(window.location.search).get('auth') ===
      'password-reset'
  )

  // TAMPILKAN LANDING PAGE SAAT BELUM LOGIN
  const [showLanding, setShowLanding] = useState(() => {
    const authParam = new URLSearchParams(window.location.search).get('auth')
    return authParam !== 'email-confirmation' && authParam !== 'password-reset'
  })

  // GOOGLE CALENDAR
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [calendarLoading, setCalendarLoading] = useState(false)
  const [calendarToast, setCalendarToast] = useState(null)

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'

  if (pathname === '/privacy-policy' || pathname === '/privacy') {
    return <PrivacyPolicy />
  }

  if (pathname === '/terms') {
    return <TermsOfService />
  }
  
  // NOTIFIKASI GOOGLE CALENDAR HILANG OTOMATIS
  useEffect(() => {
    if (!calendarToast) return

    const timer = setTimeout(() => setCalendarToast(null), 4500)
    return () => clearTimeout(timer)
  }, [calendarToast])

  // MENGAMBIL DATA TUGAS DARI BACKEND
  const fetchTasks = useCallback(async (shouldApply = () => true) => {
    try {
      setTasksLoading(true)

      const result = await apiFetch('/task')

      const taskData = Array.isArray(result?.data) ? result.data : []

      // Terapkan hasil hanya jika session masih aktif
      if (shouldApply()) {
        setTasks(taskData.map(mapDbTaskToUi))
      }

      console.log('TASK BERHASIL DIMUAT:', taskData.length)

      return taskData
    } catch (error) {
      console.error('FETCH TASK ERROR:', error)
      throw error
    } finally {
      if (shouldApply()) {
        setTasksLoading(false)
      }
    }

    
  }, [])

  
  // SINKRONISASI USER KE BACKEND
  const syncUserToBackend = async (currentSession) => {
    const response = await fetch(`${API_URL}/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${currentSession.access_token}`,
      },
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        result.message || `Sinkronisasi user gagal (${response.status})`
      )
    }

    return result
  }

  // CEK STATUS GOOGLE CALENDAR
  const checkCalendarStatus = async (currentSession) => {
    const response = await fetch(`${API_URL}/calendar/status`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${currentSession.access_token}`,
      },
    })

    const result = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        result.message || `Gagal memeriksa Calendar (${response.status})`
      )
    }

    return Boolean(result.connected)
  }

  // HUBUNGKAN GOOGLE CALENDAR
  const handleConnectCalendar = async () => {
    if (!session?.access_token) return

    try {
      setCalendarLoading(true)
      setCalendarToast(null)

      const response = await fetch(`${API_URL}/calendar/google/connect`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result.url) {
        throw new Error(result.message || 'Gagal menghubungkan Google Calendar')
      }

      // [PERBAIKAN 4] Pastikan redirect hanya menuju halaman otorisasi Google
      let target
      try {
        target = new URL(result.url)
      } catch {
        throw new Error('URL otorisasi tidak valid.')
      }

      if (
        target.protocol !== 'https:' ||
        target.hostname !== 'accounts.google.com'
      ) {
        throw new Error('URL otorisasi tidak valid.')
      }

      window.location.href = target.toString()
    } catch (error) {
      console.error('CALENDAR CONNECT ERROR:', error)
      setCalendarToast({
        type: 'error',
        title: 'Gagal menghubungkan Google Calendar',
        message: error.message,
      })
      setCalendarLoading(false)
    }
  }

  const handleTaskCreatedWithDeadline = () => {
    if (!session?.user?.id || calendarConnected || calendarLoading) {
      return
    }

    const promptKey = `pilahrasa_calendar_prompt_${session.user.id}`
    try {
      if (sessionStorage.getItem(promptKey)) return
      sessionStorage.setItem(promptKey, 'shown')
    } catch {
    }

    setShowCalendarPrompt(true)
  }

  useEffect(() => {
    const handlePageShow = (event) => {
      if (!event.persisted) return

      setCalendarLoading(false)

      if (session?.access_token) {
        checkCalendarStatus(session)
          .then(setCalendarConnected)
          .catch((err) => console.error('CALENDAR STATUS ERROR:', err))
      }
    }

    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session])

  // LOGIN GOOGLE
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })

    if (error) {
      throw error
    }
  }

  // [PERBAIKAN 3] LOGOUT: tetap bersihkan state walau Supabase membalas error
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })

      if (error) {
        console.warn('LOGOUT WARNING:', error.message)
      }
    } catch (error) {
      console.warn('LOGOUT WARNING:', error.message)
    }

    setSession(null)
    setAuthView('login')
    setShowLanding(true)
    setActivePage('Dashboard')
    setSidebarOpen(false)

    setShowCalendarPrompt(false)
    setCalendarConnected(false)
    setCalendarToast(null)
    setCalendarLoading(false)

    setTasks([])
    setTasksLoading(false)

    setAuthNotice('')

    console.log('LOGOUT BERHASIL')
  }

  // MEMANTAU SESSION SUPABASE
  useEffect(() => {
    let mounted = true

    const initializeSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (mounted) {
          setSession(data.session ?? null)
        }
      } catch (error) {
        console.error('SESSION ERROR:', error)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // MENANGANI CALLBACK VERIFIKASI EMAIL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (params.get('auth') !== 'email-confirmation') {
      return
    }

    let active = true

    const finishEmailConfirmation = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (!data.session) {
          throw new Error('Session verifikasi tidak ditemukan.')
        }

        // Hapus session lokal agar pengguna harus login manual
        const { error: signOutError } = await supabase.auth.signOut({
          scope: 'local',
        })

        if (signOutError) {
          throw signOutError
        }

        if (!active) return

        setSession(null)
        setShowLanding(false)
        setAuthView('login')
        setAuthNotice(
          'Email berhasil diverifikasi! Silakan login menggunakan email dan password.'
        )
      } catch (error) {
        console.error('EMAIL VERIFICATION CALLBACK ERROR:', error)

        if (!active) return

        setSession(null)
        setShowLanding(false)
        setAuthView('login')
        setAuthNotice(
          'Verifikasi gagal atau link sudah kedaluwarsa. Silakan periksa email dan coba kembali.'
        )
      } finally {
        if (active) {
          window.history.replaceState({}, '', window.location.pathname)

          setEmailCallbackProcessing(false)
          setLoading(false)
        }
      }
    }

    finishEmailConfirmation()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (emailCallbackProcessing || resetPasswordMode) return

    if (!userId) {
      setCalendarConnected(false)
      setCalendarLoading(false)
      setCalendarToast(null)

      setTasks([])
      setTasksLoading(false)

      return
    }

    const currentSession = session
    let cancelled = false

    const isCurrentSession = () => !cancelled

    const initializeUser = async () => {
      setCalendarLoading(true)

      try {
        // 1. Sinkronisasi user ke database backend
        await syncUserToBackend(currentSession)

        if (cancelled) return

        console.log('USER BERHASIL DISINKRONKAN')

        // 2. Ambil data tugas dari backend
        try {
          await fetchTasks(isCurrentSession)
        } catch (taskError) {
          console.error('FETCH TASK ERROR:', taskError)

          if (!cancelled) {
            setTasks([])
          }
        }

        if (cancelled) return

        // 3. Membaca hasil redirect Google Calendar
        const params = new URLSearchParams(window.location.search)
        const calendarResult = params.get('calendar')

        if (calendarResult) {
          if (calendarResult === 'connected') {
            setCalendarToast({
              type: 'success',
              title: 'Google Calendar berhasil terhubung!',
              message:
                'Kalender kamu sekarang sudah terintegrasi dengan PilahRasa.',
            })
          } else if (calendarResult === 'denied') {
            setCalendarToast({
              type: 'warning',
              title: 'Izin Google Calendar ditolak',
              message:
                'Kamu belum memberikan izin untuk menghubungkan kalender.',
            })
          } else {
            setCalendarToast({
              type: 'error',
              title: 'Koneksi Google Calendar gagal',
              message: 'Silakan coba hubungkan kembali Google Calendar.',
            })
          }

          // Hapus parameter callback agar notifikasi tidak muncul lagi saat refresh
          const callbackUrl = new URL(window.location.href)
          callbackUrl.searchParams.delete('calendar')
          window.history.replaceState(
            {},
            '',
            `${callbackUrl.pathname}${callbackUrl.search}${callbackUrl.hash}`
          )
        }

        // 4. Periksa status Calendar
        const connected = await checkCalendarStatus(currentSession)

        if (cancelled) return

        setCalendarConnected(connected)
      } catch (error) {
        console.error('INITIALIZE USER ERROR:', error)

        if (!cancelled) {
          setCalendarToast({
            type: 'error',
            title: 'Gagal memuat data',
            message: error.message,
          })
        }
      } finally {
        if (!cancelled) {
          setCalendarLoading(false)
        }
      }
    }

    initializeUser()

    return () => {
      cancelled = true
    }
    // `session` sengaja tidak dimasukkan: effect ini cukup jalan saat userId berubah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, emailCallbackProcessing, resetPasswordMode, fetchTasks])

  // LOADING AWAL
  if (loading || emailCallbackProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff9fc]">
        <p className="text-gray-500">Memuat Pilah Rasa...</p>
      </div>
    )
  }

  // HALAMAN RESET PASSWORD
  if (resetPasswordMode) {
    return (
      <ResetPassword
        onComplete={async () => {
          // [PERBAIKAN 2] Hapus sesi pemulihan agar pengguna harus login ulang
          try {
            const { error } = await supabase.auth.signOut({ scope: 'local' })
            if (error) console.warn('SIGNOUT AFTER RESET WARNING:', error.message)
          } catch (error) {
            console.warn('SIGNOUT AFTER RESET WARNING:', error.message)
          }

          window.history.replaceState({}, '', window.location.pathname)

          setResetPasswordMode(false)
          setSession(null)
          setShowLanding(false)
          setAuthView('login')
          setAuthNotice(
            'Password berhasil diperbarui! Silakan login menggunakan password baru.'
          )
        }}
      />
    )
  }

  // LANDING PAGE, LOGIN DAN REGISTER
  if (!session) {
    if (showLanding) {
      return (
        <PomodoroLandingPage
          onLogin={() => {
            setAuthView('login')
            setShowLanding(false)
          }}
          onGetStarted={() => {
            setAuthView('register')
            setShowLanding(false)
          }}
        />
      )
    }

    if (authView === 'register') {
      return (
        <RegisterPage
          onLogin={handleGoogleLogin}
          onNavigateLogin={() => setAuthView('login')}
          onNavigateLanding={() => setShowLanding(true)}
        />
      )
    }

    return (
      <LoginPage
        onLogin={handleGoogleLogin}
        onNavigateRegister={() => setAuthView('register')}
        onNavigateLanding={() => setShowLanding(true)}
        initialMessage={authNotice}
      />
    )
  }

  // DASHBOARD SETELAH LOGIN
  return (
    <div className="min-h-screen bg-[#fff9fc]">
      {showCalendarPrompt && !calendarConnected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fceaf4]">
              <CalendarDays size={27} className="text-[#bd6b99]" />
            </div>

            <h2 className="text-xl font-bold text-[#3d3047]">
              Sinkronkan tugasmu dengan Google Calendar
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#887b91]">
              Kamu baru saja menambahkan tugas dengan deadline. Hubungkan Google
              Calendar agar jadwal tugasmu dapat tersinkronisasi secara otomatis.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setShowCalendarPrompt(false)
                  handleConnectCalendar()
                }}
                className="primary-button flex-1 justify-center"
              >
                Hubungkan sekarang
              </button>

              <button
                type="button"
                onClick={() => setShowCalendarPrompt(false)}
                className="rounded-xl border border-[#eadde8] px-4 py-2.5 text-sm font-semibold text-[#887b91] transition hover:bg-[#fff8fc]"
              >
                Nanti saja
              </button>
            </div>
          </div>
        </div>
      )}

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen min-w-0 overflow-x-hidden md:ml-[156px]">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          onOpenAccountSettings={() => setActivePage('Pengaturan Akun')}
          userName={userName}
          calendarConnected={calendarConnected}
          calendarLoading={calendarLoading}
          onConnectCalendar={handleConnectCalendar}
        />

        {/* KONTEN HALAMAN */}
        {activePage === 'Dashboard' ? (
          <Dashboard
            tasks={tasks}
            onNavigateToTodo={() => setActivePage('To-Do List')}
            onOpenAddForm={() => setActivePage('To-Do List')}
            onNavigateToPomodoro={() => setActivePage('Pomodoro')}
          />
        ) : activePage === 'To-Do List' ? (
          <TodoListPage
            tasks={tasks}
            setTasks={setTasks}
            isLoading={tasksLoading}
            onTaskCreatedWithDeadline={handleTaskCreatedWithDeadline}
          />
        ) : activePage === 'Tambah Tugas' ? (
          <main className="page-content">
            <TodoFormPage
              onCancel={() => setActivePage('To-Do List')}
              onSave={(newTask) => {
                setTasks((prev) => [...prev, newTask])
                setActivePage('To-Do List')
              }}
            />
          </main>
        ) : activePage === 'Pengaturan Akun' ? (
          <AccountSettings
            session={session}
            calendarConnected={calendarConnected}
            calendarLoading={calendarLoading}
            onBack={() => setActivePage('Dashboard')}
          />
        ) : activePage === 'Pomodoro' ? (
          <PomodoroPage tasks={tasks} />
        ) : activePage === 'Produktivitas' ? (
          <ProductivityPage />
        ) : (
          <main className="page-content">
            <div className="panel p-8">
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-pink-400">
                Pilahrasa
              </p>

              <h1 className="mt-2 text-2xl font-bold">{activePage}</h1>

              <p className="mt-2 text-sm text-[#887b91]">
                Halaman {activePage} masih berupa tampilan frontend.
              </p>

              <button
                className="primary-button mt-6"
                onClick={() => setActivePage('Dashboard')}
              >
                Kembali ke Dashboard
              </button>
            </div>
          </main>
        )}

        
      </div>
    </div>
    
  )
}