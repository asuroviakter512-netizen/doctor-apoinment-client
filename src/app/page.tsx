
import Link from "next/link";

function StethoscopeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M6 3v5a6 6 0 0 0 12 0V3" />
      <path d="M4 3h4M16 3h4" />
      <path d="M12 14v1a3 3 0 0 0 6 0v-1" />
      <circle cx="20" cy="12" r="2" />
    </svg>
  );
}

const photos = {
  hero: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1400&q=85",
  doctor: "https://images.unsplash.com/photo-1758691463333-c79215e8bc3b?auto=format&fit=crop&w=900&q=85",
  consultation: "https://images.unsplash.com/photo-1666214277730-e9c7e755e5a3?auto=format&fit=crop&w=900&q=85",
};

const specialties = [
  { name: "Cardiology", detail: "Heart & cardiovascular care", image: photos.doctor },
  { name: "General Medicine", detail: "Everyday health consultation", image: photos.consultation },
  { name: "Patient Care", detail: "Personalized medical attention", image: photos.hero },
];

const steps = [
  { number: "01", title: "Find a Doctor", description: "Explore qualified doctors and choose the right specialist for your needs." },
  { number: "02", title: "Book Appointment", description: "Choose your preferred date and available time slot." },
  { number: "03", title: "Get Quality Care", description: "Manage your appointment and receive professional care." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-800">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-teal-800"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <StethoscopeIcon />
            </span>
            <span>
              MediCare<span className="text-cyan-500">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/" className="text-teal-700">Home</Link>
            <Link href="#specialties" className="transition hover:text-teal-700">Specialties</Link>
            <Link href="#how-it-works" className="transition hover:text-teal-700">How It Works</Link>
            <Link href="#about" className="transition hover:text-teal-700">About Us</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden px-3 py-2 text-sm font-semibold text-slate-700 hover:text-teal-700 sm:block">
              Login
            </Link>
            <Link href="/register" className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition hover:bg-teal-800">
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#f2f9f8]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              Your Health, Our Priority
            </div>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Healthcare Made
              <span className="block text-teal-700">Simple & Accessible.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Connect with trusted healthcare professionals, find the right
              specialist, and book your doctor appointment with ease.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/doctors" className="rounded-lg bg-teal-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-teal-800">
                Find a Doctor <span className="ml-2">→</span>
              </Link>
              <Link href="/register" className="rounded-lg border border-slate-300 bg-white px-7 py-3.5 text-sm font-bold text-slate-700 transition hover:border-teal-600 hover:text-teal-700">
                Create Account
              </Link>
            </div>

            <div className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-teal-100 pt-7">
              <div>
                <p className="text-lg font-extrabold text-slate-900">Easy</p>
                <p className="mt-1 text-xs text-slate-500">Online booking</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">Secure</p>
                <p className="mt-1 text-xs text-slate-500">Appointments</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">Simple</p>
                <p className="mt-1 text-xs text-slate-500">Patient care</p>
              </div>
            </div>
          </div>

          {/* Real healthcare photography */}
          <div className="relative mx-auto w-full max-w-xl">
            <div
              role="img"
              aria-label="Doctor consulting a patient in a modern clinic"
              className="h-[360px] rounded-3xl bg-cover bg-center shadow-2xl shadow-teal-900/15 sm:h-[470px]"
              style={{ backgroundImage: `url("${photos.hero}")` }}
            />

            <div className="absolute -bottom-5 left-4 max-w-[230px] rounded-xl border border-slate-100 bg-white p-4 shadow-xl sm:-left-7 sm:max-w-[260px]">
              <div className="flex items-center gap-3">
                <div
                  role="img"
                  aria-label="Doctor portrait"
                  className="h-14 w-14 shrink-0 rounded-lg bg-cover bg-center"
                  style={{ backgroundImage: `url("${photos.doctor}")` }}
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">Professional Care</p>
                  <p className="mt-1 text-xs text-slate-500">Your health matters</p>
                </div>
              </div>
            </div>

            <div className="absolute -right-2 top-6 rounded-xl bg-white px-4 py-3 shadow-lg sm:-right-5">
              <p className="text-xs font-bold text-teal-800">MediCare</p>
              <p className="mt-1 text-xs text-slate-500">Care you can trust</p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section id="specialties" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700">
              Medical Departments
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Explore Our Specialties
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
              Find the medical care you need from the comfort of your home.
            </p>
          </div>
          <Link href="/doctors" className="text-sm font-bold text-teal-700 hover:text-teal-900">
            View Doctors →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {specialties.map((item) => (
            <Link
              href="/doctors"
              key={item.name}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                role="img"
                aria-label={item.name}
                className="h-52 bg-cover bg-center transition duration-500 group-hover:scale-[1.02]"
                style={{ backgroundImage: `url("${item.image}")` }}
              />
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-700">
                  {item.name}
                </h3>
                <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
                <p className="mt-5 text-sm font-bold text-teal-700">
                  Explore Department →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-24 bg-[#f4f8f8] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700">
              Simple Process
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Book Your Appointment in 3 Steps
            </h2>
            <p className="mt-4 text-sm text-slate-500">
              A simple and convenient way to manage your healthcare.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
                <p className="text-4xl font-extrabold text-teal-100">{step.number}</p>
                <h3 className="mt-5 text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
        <div
          role="img"
          aria-label="Doctor providing medical care to a patient"
          className="h-[330px] rounded-3xl bg-cover bg-center shadow-lg sm:h-[400px]"
          style={{ backgroundImage: `url("${photos.consultation}")` }}
        />

        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700">
            About MediCare
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            Better Access to Healthcare Starts Here.
          </h2>
          <p className="mt-5 text-sm leading-8 text-slate-600">
            MediCare is a doctor appointment management platform designed
            to make healthcare access easier. Patients can find doctors
            and manage appointments, doctors can manage their schedules,
            and administrators can oversee the platform.
          </p>
          <Link href="/register" className="mt-7 inline-flex rounded-lg bg-teal-700 px-6 py-3 font-bold text-white transition hover:bg-teal-800">
            Join MediCare →
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-teal-800 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Take the First Step Towards Better Health
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-teal-100">
            Create your account and make managing doctor appointments easier.
          </p>
          <Link href="/register" className="mt-8 inline-flex rounded-lg bg-white px-7 py-3.5 text-sm font-bold text-teal-800 transition hover:bg-teal-50">
            Get Started Today →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
          <div>
            <Link href="/" className="text-2xl font-extrabold text-white">
              MediCare<span className="text-teal-400">.</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-7">
              Making healthcare accessible, simple and convenient.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-white">Quick Links</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link href="/" className="hover:text-white">Home</Link>
              <Link href="/doctors" className="hover:text-white">Find Doctors</Link>
              <Link href="/login" className="hover:text-white">Login</Link>
              <Link href="/register" className="hover:text-white">Register</Link>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-white">Our Platform</h3>
            <p className="mt-4 text-sm leading-7">
              Patient appointments, doctor schedules and administration
              in one convenient platform.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-5 text-center text-xs">
          © 2026 MediCare. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
