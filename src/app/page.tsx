import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-white">MyPlan</h1>
        <div className="flex gap-3">
          <Link
            href="/auth/login"
            className="px-4 py-2 text-sm font-medium text-white hover:text-primary-200 transition"
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className="px-4 py-2 text-sm font-medium bg-white text-primary-700 rounded-lg hover:bg-primary-50 transition"
          >
            Daftar Gratis
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
            Planning & Reward
            <br />
            <span className="text-primary-200">Tracker</span>
          </h2>
          <p className="mt-6 text-lg md:text-xl text-primary-100 max-w-2xl mx-auto">
            Buat rencana, lacak progress setiap poin/task, dan hadiahi diri
            sendiri saat mencapai target. Sistem reminder harian memastikan kamu
            tetap on track.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="px-8 py-3 text-lg font-semibold bg-white text-primary-700 rounded-xl hover:bg-primary-50 shadow-lg transition"
            >
              Mulai Sekarang
            </Link>
            <Link
              href="/auth/login"
              className="px-8 py-3 text-lg font-semibold text-white border-2 border-white/30 rounded-xl hover:bg-white/10 transition"
            >
              Sudah Punya Akun
            </Link>
          </div>
        </div>

        <div className="mt-24 grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Plan & Task",
              desc: "Buat plan dengan banyak poin/task. Atur target, bobot, dan deadline masing-masing.",
            },
            {
              title: "Progress Tracking",
              desc: "Lihat progress per poin dan total plan secara real-time dengan weighted average.",
            },
            {
              title: "Reward System",
              desc: "Atur hadiah berdasarkan threshold persentase atau jadwal waktu. Motivasi diri sendiri!",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/10 backdrop-blur rounded-xl p-6 text-white"
            >
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-primary-100 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center py-6 text-primary-200 text-sm">
        MyPlan &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
