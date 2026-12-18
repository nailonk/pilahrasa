export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#F5F4F2] text-[#2A3D34]">
      <header className="border-b border-[#D99BA8]/70 bg-[#F5F4F2]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <a
            href="/"
            className="text-xl font-bold tracking-tight text-[#2A3D34]"
          >
            PILAHRASA
          </a>
          <a
            href="/"
            className="rounded-xl border border-[#D99BA8]/75 bg-[#F4D6DC]/55 px-3.5 py-2 text-xs font-semibold text-[#2A3D34] transition hover:bg-[#F4D6DC]"
          >
            Kembali ke Beranda
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-10 rounded-[20px] border border-[#D99BA8]/75 bg-[#F5F4F2] p-6 shadow-[0_4px_14px_rgba(42,61,52,0.03)] sm:p-8">
          <span className="inline-block rounded-full bg-[#F4D6DC] px-3 py-1 text-xs font-semibold text-[#2A3D34]">
            KEBIJAKAN PRIVASI
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#2A3D34] md:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-medium text-[#788E6C]">
            Terakhir diperbarui: 18 Desember 2026
          </p>
          <p className="mt-5 leading-7 text-[#2A3D34]/80">
            PilahRasa menghargai privasi setiap pengguna.
            Kebijakan ini menjelaskan bagaimana kami mengumpulkan,
            menggunakan, menyimpan, dan melindungi informasi
            pengguna ketika menggunakan layanan PilahRasa.
          </p>
        </div>

        <div className="space-y-6 leading-7">
          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              1. Informasi yang Kami Kumpulkan
            </h2>
            <p className="mb-3 text-sm text-[#2A3D34]/80">
              Saat menggunakan PilahRasa, beberapa informasi
              dapat diproses, antara lain:
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-[#2A3D34]/80 marker:text-[#788E6C]">
              <li>Informasi akun seperti nama dan alamat email.</li>
              <li>Informasi tugas, deskripsi, status, dan deadline.</li>
              <li>Data sesi fokus dan aktivitas Pomodoro.</li>
              <li>Informasi yang diperlukan untuk integrasi Google Calendar.</li>
            </ul>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              2. Penggunaan Informasi
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              Informasi digunakan untuk menyediakan layanan
              autentikasi, pengelolaan tugas, pengaturan aktivitas,
              pencatatan sesi fokus, serta sinkronisasi tugas
              dengan Google Calendar apabila pengguna memberikan izin.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              3. Integrasi Google Calendar
            </h2>
            <p className="mb-3 text-sm text-[#2A3D34]/80">
              PilahRasa menyediakan integrasi Google Calendar
              untuk membantu pengguna menyinkronkan tugas dengan
              kalender Google mereka.
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-[#2A3D34]/80 marker:text-[#788E6C]">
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
            <p className="mt-3 text-sm text-[#2A3D34]/80">
              Penggunaan informasi yang diperoleh melalui Google API
              mengikuti Google API Services User Data Policy,
              termasuk persyaratan Limited Use.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              4. Penyimpanan dan Keamanan Data
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              PilahRasa menggunakan layanan Supabase untuk
              autentikasi dan pengelolaan basis data, serta backend
              aplikasi untuk memproses permintaan pengguna.
              Kami menerapkan langkah-langkah pengamanan yang
              sesuai untuk melindungi informasi dari akses
              yang tidak sah.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              5. Pembagian Informasi
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              PilahRasa tidak menjual informasi pribadi pengguna.
              Informasi dapat diproses oleh penyedia layanan
              teknologi yang digunakan untuk menjalankan aplikasi,
              seperti Supabase dan Google, sesuai kebutuhan
              penyediaan layanan.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              6. Hak Pengguna
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              Pengguna dapat mengelola informasi akun, mencabut
              izin integrasi Google, serta mengajukan permintaan
              akses, koreksi, atau penghapusan data melalui
              kontak pengelola PilahRasa.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              7. Penyimpanan Data
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              Informasi disimpan selama diperlukan untuk
              menyediakan layanan atau memenuhi kewajiban
              yang berlaku. Permintaan penghapusan data dapat
              disampaikan kepada pengelola PilahRasa.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/70 bg-[#F5F4F2] p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              8. Perubahan Kebijakan
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              Kebijakan ini dapat diperbarui apabila terdapat
              perubahan pada layanan atau pengelolaan data.
              Perubahan akan diinformasikan melalui halaman ini.
            </p>
          </section>

          <section className="rounded-[20px] border border-[#D99BA8]/75 bg-[#F4D6DC]/35 p-6">
            <h2 className="mb-3 text-lg font-bold text-[#2A3D34]">
              9. Hubungi Kami
            </h2>
            <p className="text-sm text-[#2A3D34]/80">
              Jika memiliki pertanyaan mengenai kebijakan privasi
              atau pengelolaan data, silakan hubungi pengelola
              PilahRasa melalui:
            </p>
            <p className="mt-3 inline-block rounded-xl bg-[#2A3D34] px-3.5 py-2 text-xs font-semibold text-[#F5F4F2]">
              [MASUKKAN EMAIL RESMI PILAHRASA]
            </p>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-4 border-t border-dashed border-[#D99BA8] pt-6 text-xs font-semibold text-[#788E6C]">
          <a
            href="/terms"
            className="transition hover:text-[#2A3D34]"
          >
            Terms of Service
          </a>
          <a
            href="/"
            className="transition hover:text-[#2A3D34]"
          >
            Beranda
          </a>
        </div>
      </main>
    </div>
  );
}