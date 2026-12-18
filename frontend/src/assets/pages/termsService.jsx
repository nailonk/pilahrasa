
export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-[#F8F9FC] text-gray-800">
      <header className="border-b bg-white">
        <div className="max-w-5xl mx-auto px-6 py-5 flex justify-between items-center">
          <a href="/" className="text-xl font-bold text-indigo-600">
            PILAHRASA
          </a>
          <a href="/" className="text-sm text-gray-600 hover:text-indigo-600">
            Kembali ke Beranda
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-sm font-semibold text-indigo-600 mb-3">
            SYARAT DAN KETENTUAN
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Terms of Service
          </h1>
          <p className="text-sm text-gray-500">
            Terakhir diperbarui: 18 Desember 2026
          </p>
          <p className="mt-5 leading-7 text-gray-600">
            Selamat datang di PilahRasa. Dengan mengakses atau
            menggunakan layanan ini, pengguna dianggap telah
            membaca dan memahami ketentuan penggunaan berikut.
          </p>
        </div>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="text-xl font-bold mb-3">
              1. Tentang PilahRasa
            </h2>
            <p className="text-gray-600">
              PilahRasa merupakan platform pengelolaan aktivitas
              dan produktivitas yang menyediakan fitur Task
              Management, Google Calendar Integration, Pomodoro,
              dan Analisis Produktivitas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              2. Pendaftaran Akun
            </h2>
            <p className="text-gray-600">
              Pengguna harus memberikan informasi yang benar
              saat membuat akun dan bertanggung jawab menjaga
              keamanan informasi autentikasi masing-masing.
              Pengguna tidak diperkenankan menggunakan akun
              orang lain tanpa izin.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              3. Penggunaan Layanan
            </h2>
            <p className="text-gray-600 mb-3">
              Pengguna setuju untuk menggunakan PilahRasa
              secara wajar dan tidak menyalahgunakan layanan.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>Tidak mencoba mengakses data pengguna lain.</li>
              <li>Tidak mengganggu keamanan atau operasional aplikasi.</li>
              <li>Tidak menggunakan layanan untuk aktivitas ilegal.</li>
              <li>Menjaga keamanan akun masing-masing.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              4. Integrasi Google Calendar
            </h2>
            <p className="text-gray-600">
              Penggunaan integrasi Google Calendar bersifat
              berdasarkan persetujuan pengguna. Pengguna dapat
              menghubungkan atau mencabut akses akun Google
              sesuai pengaturan yang tersedia. Sinkronisasi
              bergantung pada ketersediaan layanan Google dan
              koneksi aplikasi.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              5. Ketersediaan Layanan
            </h2>
            <p className="text-gray-600">
              PilahRasa berupaya menyediakan layanan dengan baik.
              Namun, akses dapat terganggu karena pemeliharaan,
              gangguan teknis, atau kendala pada layanan pihak ketiga.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              6. Data dan Privasi
            </h2>
            <p className="text-gray-600">
              Pengelolaan informasi pribadi pengguna dijelaskan
              lebih lanjut dalam Privacy Policy PilahRasa.
              Dengan menggunakan layanan, pengguna memahami
              bahwa informasi diproses sesuai kebijakan tersebut.
            </p>
            <a
              href="/privacy-policy"
              className="inline-block mt-3 text-indigo-600 font-medium hover:underline"
            >
              Baca Privacy Policy →
            </a>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              7. Perubahan Layanan dan Ketentuan
            </h2>
            <p className="text-gray-600">
              Fitur maupun ketentuan penggunaan dapat diperbarui
              sesuai perkembangan PilahRasa. Perubahan akan
              dicantumkan pada halaman ini.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              8. Penghentian Penggunaan
            </h2>
            <p className="text-gray-600">
              Pengguna dapat berhenti menggunakan PilahRasa.
              Untuk permintaan penghapusan akun dan data,
              pengguna dapat menghubungi pengelola melalui
              kontak resmi PilahRasa.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              9. Hubungi Kami
            </h2>
            <p className="text-gray-600">
              Untuk pertanyaan mengenai ketentuan penggunaan,
              silakan hubungi pengelola PilahRasa melalui:
            </p>
            <p className="mt-3 font-medium text-indigo-600">
              [MASUKKAN EMAIL RESMI PILAHRASA]
            </p>
          </section>
        </div>

        <div className="border-t mt-12 pt-6 text-sm text-gray-500 flex flex-wrap gap-4">
          <a href="/privacy-policy" className="hover:text-indigo-600">
            Privacy Policy
          </a>
          <a href="/" className="hover:text-indigo-600">
            Beranda
          </a>
        </div>
      </main>
    </div>
  );
}
