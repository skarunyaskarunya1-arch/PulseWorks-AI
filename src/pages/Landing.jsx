
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
  Users,
  Activity,
  FolderKanban,
  Shield,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: LockKeyhole,
    title: "Secure by Design",
    description:
      "Protect your workspace with security-focused access and controlled information sharing.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Bring your team together with a shared environment for communication and collaboration.",
  },
  {
    icon: Activity,
    title: "Activity Monitoring",
    description:
      "Keep track of workspace activity and maintain visibility across important operations.",
  },
  {
    icon: FolderKanban,
    title: "Workspace Management",
    description:
      "Organize projects, manage tasks and keep your team's work structured.",
  },
];

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#F2EFE7] text-[#292B26]">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-[#35483B]/15 bg-[#F2EFE7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-[#A65F4B]">Home</a>
            <a href="#features" className="hover:text-[#A65F4B]">Features</a>
            <a href="#about" className="hover:text-[#A65F4B]">About</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-md px-4 py-2 text-sm font-semibold text-[#35483B] hover:bg-[#35483B]/10 sm:block"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-md bg-[#35483B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#29392E]"
            >
              Get Started <ArrowRight size={15} className="ml-1 inline" />
            </Link>
          </div>

        </div>
      </nav>

      {/* Hero */}
      <section
        id="home"
        className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 md:grid-cols-2 md:py-32"
      >
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#35483B]/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#35483B]">
            <Shield size={14} />
            Secure Enterprise Workspace
          </div>

          <h1 className="max-w-xl font-serif text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
            Work smarter.
            <span className="block text-[#35483B]">
              Stay secure.
            </span>
            Grow together.
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#66675F]">
            A unified digital workspace designed to simplify team
            collaboration, organize daily operations and keep your
            enterprise information protected.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="rounded-md bg-[#35483B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#29392E]"
            >
              Create your workspace <ArrowRight size={16} className="ml-2 inline" />
            </Link>

            <Link
              to="/login"
              className="rounded-md border border-[#35483B]/30 px-7 py-3.5 text-sm font-semibold text-[#35483B] transition hover:bg-[#35483B]/10"
            >
              Sign in
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-3 text-sm text-[#77776E]">
            <span className="h-2 w-2 rounded-full bg-[#64866B]" />
            Built for secure and organized teamwork
          </div>
        </div>

        {/* Workspace preview */}
        <div className="relative">
          <div className="rounded-xl border border-[#35483B]/15 bg-white p-6 shadow-sm md:p-8">

            <div className="flex items-center justify-between border-b border-[#35483B]/10 pb-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#88877D]">
                  Workspace overview
                </p>
                <h3 className="mt-2 text-xl font-semibold">
                  Your operations, organized.
                </h3>
              </div>
              <ShieldCheck className="text-[#35483B]" size={30} />
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#F2EFE7] p-5">
                <FolderKanban className="text-[#35483B]" />
                <p className="mt-4 text-2xl font-bold">Projects</p>
                <p className="mt-1 text-xs text-[#77776E]">Organized workspace</p>
              </div>

              <div className="rounded-lg bg-[#F2EFE7] p-5">
                <Users className="text-[#A65F4B]" />
                <p className="mt-4 text-2xl font-bold">Teams</p>
                <p className="mt-1 text-xs text-[#77776E]">Connected people</p>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-[#35483B]/15 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Workspace security</span>
                <span className="text-xs font-semibold text-[#64866B]">
                  Protected
                </span>
              </div>
              <div className="mt-4 h-2 rounded-full bg-[#E7E5DC]">
                <div className="h-2 w-4/5 rounded-full bg-[#35483B]" />
              </div>
              <p className="mt-3 text-xs text-[#77776E]">
                Security-focused workspace management
              </p>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-lg bg-[#35483B] p-4 text-white">
              <Zap size={20} className="text-[#C49A50]" />
              <div>
                <p className="text-sm font-semibold">One connected workspace</p>
                <p className="mt-1 text-xs text-white/70">
                  Manage work with greater clarity
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-6 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A65F4B]">
              What we offer
            </p>

            <h2 className="mt-4 font-serif text-4xl font-semibold text-[#292B26]">
              Everything your team needs to work better.
            </h2>

            <p className="mt-5 leading-7 text-[#77776E]">
              Bring essential workspace capabilities together in one
              organized and security-focused environment.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-lg border border-[#35483B]/15 p-7 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <Icon size={27} className="text-[#35483B]" />

                  <h3 className="mt-6 text-lg font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#77776E]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* About */}
      <section id="about" className="px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <ShieldCheck size={36} className="mx-auto text-[#35483B]" />

          <h2 className="mt-5 font-serif text-3xl font-semibold">
            A workspace built around trust.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#77776E]">
            PulseWorks AI brings structure, visibility and security
            together to help modern teams manage their work confidently.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-block rounded-md bg-[#35483B] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#29392E]"
          >
            Get started today <ArrowRight size={16} className="ml-2 inline" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#35483B]/15 bg-[#35483B] px-6 py-8 text-[#F2EFE7]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p className="font-semibold">PulseWorks AI</p>
          <p className="text-xs text-white/65">
            © 2026 PulseWorks AI. All rights reserved.
          </p>
        </div>
      </footer>

    </main>
  );
}
