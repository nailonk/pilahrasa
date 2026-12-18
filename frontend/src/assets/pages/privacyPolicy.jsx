export default function PrivacyPolicy() {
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
            KEBIJAKAN PRIVASI
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-gray-500">
            Terakhir diperbarui: 18 Desember 2026
          </p>
          <p className="mt-5 leading-7 text-gray-600">
            PilahRasa menghargai privasi setiap pengguna.
            Kebijakan ini menjelaskan bagaimana kami mengumpulkan,
            menggunakan, menyimpan, dan melindungi informasi
            pengguna ketika menggunakan layanan PilahRasa.
          </p>
        </div>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="text-xl font-bold mb-3">
              1. Informasi yang Kami Kumpulkan
            </h2>
            <p className="text-gray-600 mb-3">
              Saat menggunakan PilahRasa, beberapa informasi
              dapat diproses, antara lain:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>Informasi akun seperti nama dan alamat email.</li>
              <li>Informasi tugas, deskripsi, status, dan deadline.</li>
              <li>Data sesi fokus dan aktivitas Pomodoro.</li>
              <li>Informasi yang diperlukan untuk integrasi Google Calendar.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              2. Penggunaan Informasi
            </h2>
            <p className="text-gray-600">
              Informasi digunakan untuk menyediakan layanan
              autentikasi, pengelolaan tugas, pengaturan aktivitas,
              pencatatan sesi fokus, serta sinkronisasi tugas
              dengan Google Calendar apabila pengguna memberikan izin.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              3. Integrasi Google Calendar
            </h2>
            <p className="text-gray-600 mb-3">
              PilahRasa menyediakan integrasi Google Calendar
              untuk membantu pengguna menyinkronkan tugas dengan
              kalender Google mereka.
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-600">
              <li>
                Integrasi hanya dilakukan setelah pengguna memberikan izin.
              </li>
              <li>
                Akses digunakan untuk membuat, memperbarui, dan
                menghapus event yang berkaitan dengan tugas pengguna.
              </li>
              <li>
                Token akses Google dikelola oleh backend untuk
                menjalankan proses sinkronisasi.
              </li>
              <li>
                Pengguna dapat mencabut akses melalui pengaturan
                akun Google mereka.
              </li>
            </ul>
            <p className="text-gray-600 mt-3">
              Penggunaan informasi yang diperoleh melalui Google API
              mengikuti Google API Services User Data Policy,
              termasuk persyaratan Limited Use.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              4. Penyimpanan dan Keamanan Data
            </h2>
            <p className="text-gray-600">
              PilahRasa menggunakan layanan Supabase untuk
              autentikasi dan pengelolaan basis data, serta backend
              aplikasi untuk memproses permintaan pengguna.
              Kami menerapkan langkah-langkah pengamanan yang
              sesuai untuk melindungi informasi dari akses
              yang tidak sah.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              5. Pembagian Informasi
            </h2>
            <p className="text-gray-600">
              PilahRasa tidak menjual informasi pribadi pengguna.
              Informasi dapat diproses oleh penyedia layanan
              teknologi yang digunakan untuk menjalankan aplikasi,
              seperti Supabase dan Google, sesuai kebutuhan
              penyediaan layanan.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              6. Hak Pengguna
            </h2>
            <p className="text-gray-600">
              Pengguna dapat mengelola informasi akun, mencabut
              izin integrasi Google, serta mengajukan permintaan
              akses, koreksi, atau penghapusan data melalui
              kontak pengelola PilahRasa.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              7. Penyimpanan Data
            </h2>
            <p className="text-gray-600">
              Informasi disimpan selama diperlukan untuk
              menyediakan layanan atau memenuhi kewajiban
              yang berlaku. Permintaan penghapusan data dapat
              disampaikan kepada pengelola PilahRasa.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              8. Perubahan Kebijakan
            </h2>
            <p className="text-gray-600">
              Kebijakan ini dapat diperbarui apabila terdapat
              perubahan pada layanan atau pengelolaan data.
              Perubahan akan diinformasikan melalui halaman ini.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">
              9. Hubungi Kami
            </h2>
            <p className="text-gray-600">
              Jika memiliki pertanyaan mengenai kebijakan privasi
              atau pengelolaan data, silakan hubungi pengelola
              PilahRasa melalui:
            </p>
            <p className="mt-3 font-medium text-indigo-600">
              [MASUKKAN EMAIL RESMI PILAHRASA]
            </p>
          </section>
        </div>

        <div className="border-t mt-12 pt-6 text-sm text-gray-500 flex flex-wrap gap-4">
          <a href="/terms" className="hover:text-indigo-600">
            Terms of Service
          </a>
          <a href="/" className="hover:text-indigo-600">
            Beranda
          </a>
        </div>
      </main>
    </div>
  );
}