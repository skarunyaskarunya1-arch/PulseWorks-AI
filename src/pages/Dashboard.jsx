import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Plus,
  Activity,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";
import { apiRequest, apiUrl } from "@/lib/api";
import AiWorkspacePanel from "@/components/AiWorkspacePanel";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  useEffect(() => { if (apiUrl) apiRequest("/api/tasks").then(setTasks).catch(() => undefined); }, []);
  const stats = [["Total tasks", tasks.length, "#DE7272"], ["Pending", tasks.filter((task) => task.status === "Pending").length, "#FFCA88"], ["In progress", tasks.filter((task) => task.status === "In Progress").length, "#B4E4D6"], ["Completed", tasks.filter((task) => task.status === "Completed").length, "#D9C2F0"]];
  return (
    <section className="mx-auto max-w-7xl text-[#292B26]">

        <div className="relative mb-8 overflow-hidden rounded-[28px] bg-[#FFF6A9] px-6 py-8 md:px-10 md:py-10">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#FFCA88]/60 blur-2xl" />
          <p className="relative text-xs font-bold uppercase tracking-[.2em] text-[#DE7272]">PulseWorks AI / workspace</p>
          <h1 className="relative mt-3 max-w-2xl font-serif text-4xl font-bold tracking-tight md:text-5xl">Good work starts with a clear view.</h1>
          <p className="relative mt-3 max-w-xl text-sm leading-6 text-[#5f6058]">Manage your team’s momentum, surface the important work, and turn today’s priorities into progress.</p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([label, value, color]) => <div key={label} className="rounded-2xl border border-[#292B26]/10 bg-white p-5 shadow-[0_8px_25px_rgba(41,43,38,.05)] transition hover:-translate-y-1"><div className="flex items-center justify-between"><p className="text-sm text-[#77776E]">{label}</p><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} /></div><p className="mt-3 text-3xl font-bold" style={{ color }}>{value}</p><p className="mt-1 text-xs text-[#999]">Live workspace count</p></div>)}
        </div>

        <AiWorkspacePanel tasks={tasks} />

        <div className="mt-8 grid gap-6 md:grid-cols-3">

          <div className="rounded-2xl border border-[#DE7272]/20 bg-white p-6 shadow-sm transition hover:-translate-y-1">
            <ClipboardList size={28} className="text-[#DE7272]" />
            <h2 className="mt-5 text-lg font-semibold">Task Management</h2>
            <p className="mt-2 text-sm text-gray-500">
              View and organize your tasks.
            </p>
            <Link to="/tasks" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#DE7272]">
              View Tasks <ArrowRight size={16} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#FFCA88]/50 bg-white p-6 shadow-sm transition hover:-translate-y-1">
            <Plus size={28} className="text-[#DE7272]" />
            <h2 className="mt-5 text-lg font-semibold">Create Task</h2>
            <p className="mt-2 text-sm text-gray-500">
              Create and assign a new task.
            </p>
            <Link to="/create-task" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#DE7272]">
              Create New Task <ArrowRight size={16} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#B4E4D6] bg-white p-6 shadow-sm transition hover:-translate-y-1">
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

        <div className="mt-8 rounded-2xl border border-[#292B26]/10 bg-white p-8 shadow-sm">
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
