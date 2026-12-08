export default function Login({ onLogin }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#fff9fc]">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome to Pilah Rasa
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Masuk untuk mulai mengelola aktivitasmu.
        </p>

        <button
          onClick={onLogin}
          className="mt-8 w-full rounded-xl bg-pink-500 py-3 font-semibold text-white hover:bg-pink-600"
        >
          Continue with Google
        </button>
      </div>
    </main>
  )
}