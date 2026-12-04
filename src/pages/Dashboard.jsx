import { Link } from "react-router-dom";
import {
  ClipboardList,
  Plus,
  Activity,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";

export default function Dashboard() {
  return (
    <section className="mx-auto max-w-7xl text-[#292B26]">

        <div className="mb-10">
          <p className="text-sm font-semibold text-[#DE7272]">
            PULSEWORKS AI / WORKSPACE
          </p>

          <h1 className="mt-3 font-serif text-4xl font-bold">
            Dashboard
          </h1>

          <p className="mt-2 text-[#77776E]">
            Manage your tasks and monitor your workspace activity.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">

          <div className="rounded-xl border border-[#DE7272]/20 bg-white p-6">
            <ClipboardList size={28} className="text-[#DE7272]" />
            <h2 className="mt-5 text-lg font-semibold">Task Management</h2>
            <p className="mt-2 text-sm text-gray-500">
              View and organize your tasks.
            </p>
            <Link to="/tasks" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#DE7272]">
              View Tasks <ArrowRight size={16} />
            </Link>
          </div>

          <div className="rounded-xl border border-[#FFCA88]/50 bg-white p-6">
            <Plus size={28} className="text-[#DE7272]" />
            <h2 className="mt-5 text-lg font-semibold">Create Task</h2>
            <p className="mt-2 text-sm text-gray-500">
              Create and assign a new task.
            </p>
            <Link to="/create-task" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#DE7272]">
              Create New Task <ArrowRight size={16} />
            </Link>
          </div>

          <div className="rounded-xl border border-[#B4E4D6] bg-white p-6">
            <Activity size={28} className="text-[#35483B]" />
            <h2 className="mt-5 text-lg font-semibold">Workspace Activity</h2>
            <p className="mt-2 text-sm text-gray-500">
              Monitor your workspace.
            </p>
            <span className="mt-5 inline-block text-sm font-semibold text-[#35483B]">
              Workspace Active
            </span>
          </div>

        </div>

        <div className="mt-8 rounded-xl bg-[#FFF6A9] p-8">
          <LayoutDashboard size={30} />
          <h2 className="mt-4 text-2xl font-semibold">
            Welcome to your workspace!
          </h2>
          <p className="mt-2 text-sm">
            Use your dashboard to access task management and workspace features.
          </p>
        </div>

    </section>
  );
}
