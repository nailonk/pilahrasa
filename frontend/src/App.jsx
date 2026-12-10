
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

import LoginPage from './assets/components/auth/loginPage'
import RegisterPage from './assets/components/auth/registerPage'
import Sidebar from './assets/components/dashboard/sidebar'
import Navbar from './assets/components/dashboard/navbar'

import Dashboard from './assets/pages/dashboard'
import TodoListPage from './assets/pages/todoList'
import TodoFormPage from './assets/components/todo/todoFormPage'
import PomodoroPage from './assets/pages/pomodoro'
import ProductivityPage from './assets/pages/productivity'

const API_URL = 'http://localhost:3000'

export default function App() {
  const [authView, setAuthView] = useState('login')
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [tasks, setTasks] = useState([])
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  const [calendarConnected, setCalendarConnected] = useState(false)
  const [calendarLoading, setCalendarLoading] = useState(false)
  const [calendarMessage, setCalendarMessage] = useState('')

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
      setCalendarMessage('')

      const response = await fetch(
        `${API_URL}/calendar/google/connect`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result.url) {
        throw new Error(
          result.message || 'Gagal menghubungkan Google Calendar'
        )
      }

      window.location.href = result.url
    } catch (error) {
      console.error('CALENDAR CONNECT ERROR:', error)
      setCalendarMessage(error.message)
      setCalendarLoading(false)
    }
  }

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

  // LOGOUT
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(`Logout gagal: ${error.message}`)
      return
    }

    setSession(null)
    setAuthView('login')
    setActivePage('Dashboard')
    setCalendarConnected(false)
    setCalendarMessage('')
    setCalendarLoading(false)
    setTasks([])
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
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (mounted) {
          setSession(newSession)
          setLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // SINKRONISASI USER DAN GOOGLE CALENDAR
  useEffect(() => {
    if (!session) {
      setCalendarConnected(false)
      setCalendarLoading(false)
      setCalendarMessage('')
      return
    }

    let cancelled = false

    const initializeUser = async () => {
      setCalendarLoading(true)

      try {
        // 1. Sinkronisasi user ke database backend
        await syncUserToBackend(session)

        if (cancelled) return

        console.log('USER BERHASIL DISINKRONKAN')

        // 2. Membaca hasil redirect Google Calendar
        const params = new URLSearchParams(window.location.search)
        const calendarResult = params.get('calendar')

        if (calendarResult) {
          if (calendarResult === 'connected') {
            setCalendarMessage(
              'Google Calendar berhasil terhubung!'
            )
          } else if (calendarResult === 'denied') {
            setCalendarMessage(
              'Izin Google Calendar belum diberikan.'
            )
          } else {
            setCalendarMessage(
              'Koneksi Google Calendar gagal.'
            )
          }

          window.history.replaceState(
            {},
            '',
            window.location.pathname
          )
        }

        // 3. Periksa status Calendar
        const connected = await checkCalendarStatus(session)

        if (cancelled) return

        setCalendarConnected(connected)

      } catch (error) {
        console.error('INITIALIZE USER ERROR:', error)

        if (!cancelled) {
          setCalendarMessage(
            `Gagal memuat data: ${error.message}`
          )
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
  }, [session])

  // LOADING AWAL
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff9fc]">
        <p className="text-gray-500">
          Memuat Pilah Rasa...
        </p>
      </div>
    )
  }

  // LOGIN DAN REGISTER
  if (!session) {
    if (authView === 'register') {
      return (
        <RegisterPage
          onLogin={handleGoogleLogin}
          onNavigateLogin={() => setAuthView('login')}
        />
      )
    }

    return (
      <LoginPage
        onLogin={handleGoogleLogin}
        onNavigateRegister={() => setAuthView('register')}
      />
    )
  }

  // DASHBOARD SETELAH LOGIN
  return (
    <div className="min-h-screen bg-[#fff9fc]">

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
        />

        {/* STATUS GOOGLE CALENDAR */}
        <div className="w-full min-w-0 px-4 sm:px-6 md:px-10 pt-4">
          <main className="page-content !pb-0">
            <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-3">

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

                {calendarConnected ? (
                  <p className="text-sm font-medium text-green-600">
                    Google Calendar sudah terhubung
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-gray-600">
                      Google Calendar belum terhubung.
                    </p>

                    <button
                      type="button"
                      onClick={handleConnectCalendar}
                      disabled={calendarLoading}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline disabled:opacity-50"
                    >
                      {calendarLoading
                        ? 'Memproses...'
                        : 'Hubungkan Google Calendar'}
                    </button>
                  </>
                )}

              </div>

              {calendarMessage && (
                <p className="text-xs sm:text-sm text-gray-500">
                  {calendarMessage}
                </p>
              )}

            </div>
          </main>
        </div>

        {/* KONTEN HALAMAN */}
        {activePage === 'Dashboard' ? (
          <Dashboard
            onNavigateToTodo={() =>
              setActivePage('To-Do List')
            }
            onOpenAddForm={() =>
              setActivePage('Tambah Tugas')
            }
          />

              // App.jsx
      ) : activePage === 'To-Do List' ? (
        <TodoListPage
          session={session}
          onOpenAddForm={() => setActivePage('Tambah Tugas')}
        />

        ) : activePage === 'Tambah Tugas' ? (
          <main className="page-content">
            <TodoFormPage
              onCancel={() =>
                setActivePage('To-Do List')
              }
              onSave={(newTask) => {
                console.log('Tugas disimpan:', newTask)
                setTasks((prev) => [...prev, newTask])
                setActivePage('To-Do List')
              }}
            />
          </main>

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

              <h1 className="mt-2 text-2xl font-bold">
                {activePage}
              </h1>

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
