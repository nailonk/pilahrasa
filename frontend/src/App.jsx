
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

import Login from './assets/pages/login';
import Sidebar from './assets/components/dashboard/sidebar';
import Navbar from './assets/components/dashboard/navbar';
import Dashboard from './assets/pages/dashboard';
import TodoListPage from './assets/pages/todoList';
import TodoFormPage from './assets/components/todo/todoFormPage';
import PomodoroPage from './assets/pages/pomodoro';

const API_URL = 'http://localhost:3000';

export default function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarMessage, setCalendarMessage] = useState('');

  // Sinkronisasi user ke backend
  const syncUserToBackend = async (currentSession) => {
    const response = await fetch(`${API_URL}/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${currentSession.access_token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Sinkronisasi user gagal');
    }

    return result;
  };

  // Memeriksa status Google Calendar
  const checkCalendarStatus = async (currentSession) => {
    const response = await fetch(`${API_URL}/calendar/status`, {
      headers: {
        Authorization: `Bearer ${currentSession.access_token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Gagal memeriksa Calendar');
    }

    return result.connected;
  };

  // Memulai proses izin Google Calendar
  const handleConnectCalendar = async () => {
    try {
      setCalendarLoading(true);
      setCalendarMessage('');

      const response = await fetch(
        `${API_URL}/calendar/google/connect`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.url) {
        throw new Error(
          result.message || 'Gagal menghubungkan Google Calendar'
        );
      }

      window.location.href = result.url;
    } catch (error) {
      setCalendarMessage(error.message);
      setCalendarLoading(false);
    }
  };

  // Login Google melalui Supabase
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      alert(`Login gagal: ${error.message}`);
    }
  };

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(`Logout gagal: ${error.message}`);
    }
  };

  // Mengambil session Supabase
  useEffect(() => {
    let mounted = true;

    const initializeSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Gagal mengambil session:', error.message);
      }

      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    };

    initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Sinkronisasi user dan pemeriksaan Calendar
  useEffect(() => {
    if (!session) {
      setCalendarConnected(false);
      setCalendarLoading(false);
      return;
    }

    let cancelled = false;

    const initializeUser = async () => {
      try {
        setCalendarLoading(true);

        await syncUserToBackend(session);

        // Membaca hasil callback Google
        const params = new URLSearchParams(window.location.search);
        const calendarResult = params.get('calendar');

        if (calendarResult) {
          if (calendarResult === 'connected') {
            setCalendarMessage('Google Calendar berhasil terhubung!');
          } else if (calendarResult === 'denied') {
            setCalendarMessage('Izin Google Calendar belum diberikan.');
          } else {
            setCalendarMessage('Koneksi Google Calendar gagal.');
          }

          // Membersihkan parameter callback dari URL
          window.history.replaceState(
            {},
            '',
            window.location.pathname
          );
        }

        // Memeriksa status sebenarnya dari database
        const connected = await checkCalendarStatus(session);

        if (cancelled) return;

        setCalendarConnected(connected);

      } catch (error) {
        console.error('Inisialisasi aplikasi gagal:', error.message);

        if (!cancelled) {
          setCalendarMessage(error.message);
        }
      } finally {
        if (!cancelled) {
          setCalendarLoading(false);
        }
      }
    };

    initializeUser();

    return () => {
      cancelled = true;
    };
  }, [session]);

  if (loading || calendarLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff9fc]">
        <p className="text-gray-500">
          {loading
            ? 'Memuat Pilah Rasa...'
            : 'Memuat Dashboard...'}
        </p>
      </div>
    );
  }

  if (!session) {
    return <Login onLogin={handleGoogleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#fff9fc]">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen md:ml-[156px]">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        <div className="flex justify-end gap-4 px-6 pt-3">
          <button
            onClick={handleLogout}
            className="text-sm font-semibold text-pink-500 hover:text-pink-700"
          >
            Keluar
          </button>
        </div>

        {/* Status Google Calendar */}
        <div className="px-6 pt-3">
          {calendarConnected ? (
            <p className="text-sm text-green-600">
              Google Calendar sudah terhubung
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-gray-500">
                Google Calendar belum terhubung.
              </p>

              <button
                onClick={handleConnectCalendar}
                className="text-sm font-semibold text-blue-500 hover:text-blue-700"
                disabled={calendarLoading}
              >
                Hubungkan Google Calendar
              </button>
            </div>
          )}

          {calendarMessage && (
            <p className="mt-2 text-sm text-gray-500">
              {calendarMessage}
            </p>
          )}
        </div>

        {activePage === 'Dashboard' ? (
          <Dashboard
            onNavigateToTodo={() => setActivePage('To-Do List')}
            onOpenAddForm={() => setActivePage('Tambah Tugas')}
          />
        ) : activePage === 'To-Do List' ? (
          <TodoListPage
            onOpenAddForm={() => setActivePage('Tambah Tugas')}
          />
        ) : activePage === 'Tambah Tugas' ? (
          <main className="page-content">
            <TodoFormPage
              onCancel={() => setActivePage('To-Do List')}
              onSave={(newTask) => {
                console.log('Tugas disimpan:', newTask);
                setActivePage('To-Do List');
              }}
            />
          </main>
        ) : activePage === 'Pomodoro' ? (
          <PomodoroPage tasks={tasks} />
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
  );
}
