import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  Lock,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle,
  CalendarDays,
} from 'lucide-react'

export default function AccountSettings({
  session,
  onBack,
  calendarConnected,
  calendarLoading,
}) {
  const [hasPassword, setHasPassword] = useState(null)
  const [checkingAccount, setCheckingAccount] = useState(true)

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const email = session?.user?.email || '-'

  // MEMERIKSA STATUS PASSWORD DARI DATA USER SUPABASE
  useEffect(() => {
    let active = true

    const checkPasswordMethod = async () => {
      setCheckingAccount(true)
      setErrorMessage('')

      try {
        const { data, error } = await supabase.auth.getUser()

        if (error) throw error

        const user = data.user

        if (!user) {
          throw new Error('Data akun tidak ditemukan. Silakan login ulang.')
        }

        const identities = user.identities || []
        const providers = user.app_metadata?.providers || []

        const passwordExists =
          user.user_metadata?.has_password === true ||
          identities.some((identity) => identity.provider === 'email') ||
          providers.includes('email')

        if (active) {
          setHasPassword(passwordExists)
        }
      } catch (error) {
        console.error('CHECK PASSWORD METHOD ERROR:', error)

        if (active) {
          setHasPassword(null)
          setErrorMessage(
            'Gagal memeriksa metode login akun. Silakan muat ulang halaman.'
          )
        }
      } finally {
        if (active) {
          setCheckingAccount(false)
        }
      }
    }

    checkPasswordMethod()

    return () => {
      active = false
    }
  }, [session?.user?.id])

  // MEMBUAT ATAU MENGUBAH PASSWORD
  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setErrorMessage('')

    if (hasPassword === null) {
      setErrorMessage('Status password akun belum dapat diperiksa.')
      return
    }

    if (hasPassword && !currentPassword) {
      setErrorMessage('Masukkan password saat ini terlebih dahulu.')
      return
    }

    if (!password || !confirmPassword) {
      setErrorMessage('Silakan isi password baru dan konfirmasinya.')
      return
    }

    if (password.length < 8) {
      setErrorMessage('Password baru minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password baru tidak sama.')
      return
    }

    if (hasPassword && currentPassword === password) {
      setErrorMessage('Password baru harus berbeda dari password saat ini.')
      return
    }

    try {
      setLoading(true)

      // AMBIL DATA USER TERBARU
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      const user = userData.user

      if (!user) {
        throw new Error('Sesi akun tidak ditemukan. Silakan login ulang.')
      }

      // VERIFIKASI PASSWORD LAMA JIKA SUDAH PUNYA PASSWORD
      if (hasPassword) {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: user.email,
            password: currentPassword,
          })

        if (error) {
          throw new Error('Password saat ini salah.')
        }

        if (data.user?.id !== user.id) {
          throw new Error('Identitas akun tidak cocok. Silakan login ulang.')
        }
      }

      // BUAT ATAU PERBARUI PASSWORD SEKALIGUS SIMPAN PENANDA
      const { error: updateError } = await supabase.auth.updateUser({
        password,
        data: {
          ...user.user_metadata,
          has_password: true,
        },
      })

      if (updateError) throw updateError

      setHasPassword(true)
      setCurrentPassword('')
      setPassword('')
      setConfirmPassword('')

      setMessage(
        hasPassword
          ? 'Password berhasil diperbarui!'
          : 'Password berhasil dibuat! Sekarang kamu bisa login menggunakan email dan password.'
      )
    } catch (error) {
      console.error('UPDATE PASSWORD ERROR:', error)

      setErrorMessage(
        error.message || 'Gagal membuat atau memperbarui password.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-content">
      <div className="panel mx-auto max-w-2xl p-6 sm:p-8">

        <button
          type="button"
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-[#887b91] hover:text-pink-600"
        >
          <ArrowLeft size={17} />
          Kembali
        </button>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-pink-400">
            PilahRasa
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#4a3b53]">
            Pengaturan Akun
          </h1>

          <p className="mt-2 text-sm text-[#887b91]">
            Kelola informasi dan metode login akun PilahRasa kamu.
          </p>
        </div>

        {/* INFORMASI EMAIL */}
        <div className="mb-6 rounded-xl border border-[#f5dce9] bg-[#fff9fc] p-4">
          <p className="text-xs text-[#887b91]">
            Email akun
          </p>

          <p className="mt-1 break-all text-sm font-semibold text-[#4a3b53]">
            {email}
          </p>
        </div>

        {/* STATUS GOOGLE CALENDAR */}
        <div className="mb-6 rounded-xl border border-[#f5dce9] bg-[#fff9fc] p-4">
          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-pink-500">
              <CalendarDays size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#4a3b53]">
                Google Calendar
              </p>

              <p className="mt-1 text-xs text-[#887b91]">
                {calendarLoading
                  ? 'Sedang memeriksa koneksi kalender...'
                  : calendarConnected
                    ? 'Kalender berhasil terhubung dengan PilahRasa.'
                    : 'Kalender belum terhubung dengan PilahRasa.'}
              </p>
            </div>

            {!calendarLoading && (
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  calendarConnected
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {calendarConnected ? 'Aktif' : 'Tidak aktif'}
              </span>
            )}

          </div>
        </div>

        {/* STATUS PASSWORD */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <Lock size={18} className="text-pink-500" />

            <h2 className="font-semibold text-[#4a3b53]">
              Keamanan Password
            </h2>
          </div>

          <p className="mt-2 text-sm text-[#887b91]">
            {checkingAccount
              ? 'Memeriksa metode login akun...'
              : hasPassword
                ? 'Akun kamu sudah memiliki password. Masukkan password saat ini untuk menggantinya.'
                : 'Akun kamu belum memiliki password. Buat password agar bisa login menggunakan email dan password.'}
          </p>
        </div>

        {/* FORM PASSWORD */}
        {!checkingAccount && hasPassword !== null && (
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* PASSWORD SAAT INI */}
            {hasPassword && (
              <div>
                <label className="mb-2 block text-sm font-medium text-[#4a3b53]">
                  Password saat ini
                </label>

                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    placeholder="Masukkan password saat ini"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-[#eadce8] bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-pink-400"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#887b91]"
                    aria-label={
                      showCurrentPassword
                        ? 'Sembunyikan password'
                        : 'Tampilkan password'
                    }
                  >
                    {showCurrentPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {/* PASSWORD BARU */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#4a3b53]">
                {hasPassword ? 'Password baru' : 'Buat password'}
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#eadce8] bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-pink-400"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#887b91]"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* KONFIRMASI PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#4a3b53]">
                Konfirmasi password baru
              </label>

              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Ulangi password baru"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#eadce8] bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-pink-400"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#887b91]"
                  aria-label={
                    showConfirmPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* PESAN ERROR */}
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {errorMessage}
              </p>
            )}

            {/* PESAN BERHASIL */}
            {message && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                <CheckCircle size={17} />
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-pink-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Memproses...'
                : hasPassword
                  ? 'Ubah Password'
                  : 'Buat Password'}
            </button>

          </form>
        )}

        {checkingAccount && (
          <p className="text-sm text-gray-500">
            Memuat pengaturan akun...
          </p>
        )}

        {!checkingAccount && hasPassword === null && errorMessage && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {errorMessage}
          </p>
        )}

      </div>
    </main>
  )
}
