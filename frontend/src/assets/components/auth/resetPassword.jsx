<<<<<<< HEAD

=======
>>>>>>> dd2a1ad (Upload perbaikan UI/UX Landing Page)
import { useState } from 'react'
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

export default function ResetPassword({ onComplete }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    setErrorMsg('')
    setSuccessMsg('')

    if (password.length < 8) {
      setErrorMsg('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak sama.')
      return
    }

    try {
      setLoading(true)

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) throw sessionError

      if (!sessionData.session) {
        throw new Error(
          'Sesi reset password tidak ditemukan. Silakan minta tautan reset baru.'
        )
      }

      const { error } = await supabase.auth.updateUser({
        password,
        data: {
          ...sessionData.session.user.user_metadata,
          has_password: true,
        },
      })

      if (error) throw error

      setSuccessMsg('Password berhasil diperbarui! Mengarahkan ke halaman login...')

      // Keluar dari sesi pemulihan agar pengguna login kembali.
      const { error: signOutError } =
        await supabase.auth.signOut({ scope: 'local' })

      if (signOutError) throw signOutError

      setTimeout(() => {
        onComplete?.()
      }, 1500)

    } catch (error) {
      console.error('RESET PASSWORD ERROR:', error)
      setErrorMsg(
        error.message || 'Gagal memperbarui password. Silakan coba kembali.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff9fc] px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#f5dce9] bg-white p-7 shadow-sm sm:p-9">

        <div className="mb-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0f5]">
            <Lock size={22} className="text-pink-500" />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-[#4a3b53]">
            Reset Password
          </h1>

          <p className="mt-2 text-sm text-[#887b91]">
            Buat password baru untuk akun PilahRasa kamu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#4a3b53]">
              Password baru
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                minLength={8}
                required
                className="w-full rounded-xl border border-[#eadce8] px-4 py-3 pr-12 text-sm outline-none focus:border-pink-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#887b91]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#4a3b53]">
              Konfirmasi password baru
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
                minLength={8}
                required
                className="w-full rounded-xl border border-[#eadce8] px-4 py-3 pr-12 text-sm outline-none focus:border-pink-400"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#887b91]"
              >
                {showConfirmPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p role="status" className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle size={17} />
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(successMsg)}
            className="w-full rounded-xl bg-pink-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Simpan Password Baru'}
          </button>

        </form>
      </div>
    </main>
  )
}
