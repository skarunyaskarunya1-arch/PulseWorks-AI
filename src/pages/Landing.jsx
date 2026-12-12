
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowRight,
  Users,
  Activity,
  FolderKanban,
  Shield,
  Zap,
  Plus,
  ClipboardList,
} from "lucide-react";

export default function Landing() {

  const isLoggedIn =
    localStorage.getItem("pulseworks_logged_in") === "true";
  const manager = localStorage.getItem("pulseworks_role") === "manager";
  return (
    <main className="min-h-screen bg-[#FFF6F0] text-[#292B26]">

      {/* Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-12">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-[#DE7272]" size={28} />
          <span className="text-xl font-bold">Secure Workspace</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>

          {isLoggedIn ? (
            <Link
              to="/dashboard"
              className="rounded-lg bg-[#DE7272] px-5 py-2.5 text-white"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="hover:text-[#DE7272]">
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-[#DE7272] px-5 py-2.5 text-white"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section
        id="home"
        className="grid min-h-[520px] items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-16"
      >
        <div>
          <p className="mb-4 font-semibold uppercase tracking-widest text-[#DE7272]">
            Secure Enterprise Workspace
          </p>

          <h1 className="font-serif text-5xl font-bold leading-tight md:text-6xl">
            Work smarter.
            <br />
            Stay secure.
            <br />
            Grow together.
          </h1>

          <p className="mt-6 max-w-lg leading-7 text-gray-600">
            Manage your team's work, organize tasks, and monitor
            workspace activities through one secure platform.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            {isLoggedIn ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-lg bg-[#DE7272] px-6 py-3 font-semibold text-white"
              >
                Go to Dashboard <ArrowRight size={18} />
              </Link>
            ) : (
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-lg bg-[#DE7272] px-6 py-3 font-semibold text-white"
              >
                Get Started <ArrowRight size={18} />
              </Link>
            )}

            <a
              href="#features"
              className="rounded-lg border border-[#DE7272] px-6 py-3 font-semibold"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-[#FFF6A9] p-10 md:p-14">
          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <ShieldCheck size={55} className="text-[#DE7272]" />

            <h2 className="mt-6 font-serif text-3xl font-bold">
              Your Work. Your Security.
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              A centralized workspace designed to make teamwork
              easier, safer, and more organized.
            </p>

            <div className="mt-8 flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-[#B4E4D6]" />
              <span className="text-sm font-medium">
                Workspace system active
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-6 py-20 md:px-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="font-semibold uppercase tracking-widest text-[#DE7272]">
              What We Offer
            </p>

            <h2 className="mt-3 font-serif text-4xl font-bold">
              Features Designed for Better Work
            </h2>

            <p className="mt-4 text-gray-500">
              Everything your team needs in one workspace.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Shield,
                title: "Secure by Design",
                description:
                  "Protect workspace access and keep your activities organized.",
              },
              {
                icon: Users,
                title: "Team Collaboration",
                description:
                  "Make teamwork easier with organized task assignments.",
              },
              {
                icon: Activity,
                title: "Activity Monitoring",
                description:
                  "Keep track of workspace activities and progress.",
              },
              {
                icon: FolderKanban,
                title: "Workspace Management",
                description:
                  "Manage projects and tasks from one central location.",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="rounded-xl border border-[#B4E4D6] p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <Icon size={32} className="text-[#DE7272]" />

                  <h3 className="mt-5 text-lg font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Task Management - Only visible after login */}
      {isLoggedIn && (
        <section className="px-6 py-20 md:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10">
              <p className="font-semibold uppercase tracking-widest text-[#DE7272]">
                Workspace
              </p>

              <h2 className="mt-3 font-serif text-4xl font-bold">
                Task Management
              </h2>

              <p className="mt-3 text-gray-600">
                Create tasks and manage your team's work.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {manager && (
              <div className="rounded-xl border border-[#DE7272]/30 bg-white p-8">
                <Plus size={35} className="text-[#DE7272]" />

                <h3 className="mt-5 text-xl font-bold">
                  Create New Task
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                  Add a new task and assign it to an employee.
                </p>

                <Link
                  to="/create-task"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-[#DE7272]"
                >
                  Create Task <ArrowRight size={18} />
                </Link>
              </div>
              )}
              <div className="rounded-xl border border-[#FFCA88] bg-white p-8">
                <ClipboardList size={35} className="text-[#DE7272]" />

                <h3 className="mt-5 text-xl font-bold">
                  View Tasks
                </h3>

                <p className="mt-3 text-sm text-gray-500">
                  View and organize all your saved tasks.
                </p>

                <Link
                  to="/tasks"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-[#DE7272]"
                >
                  View Tasks <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* About */}
      <section id="about" className="bg-[#B4E4D6]/40 px-6 py-20 md:px-16">
        <div className="mx-auto max-w-4xl text-center">
          <Zap size={35} className="mx-auto text-[#DE7272]" />

          <h2 className="mt-5 font-serif text-4xl font-bold">
            About PulseWorks AI
          </h2>

          <p className="mt-5 leading-8 text-gray-600">
            PulseWorks AI is a secure enterprise workspace designed
            to simplify task management, improve collaboration,
            and provide a more organized working environment.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#292B26] px-6 py-8 text-center text-sm text-white">
        <p>© 2026 PulseWorks AI. All rights reserved.</p>
        <p className="mt-2 text-white/60">
          Secure workspace. Smarter teamwork.
        </p>
      </footer>

    </main>
  );
}
