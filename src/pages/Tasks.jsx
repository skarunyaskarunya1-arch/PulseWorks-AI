import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ClipboardList, Plus } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function Tasks() {
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem("pulseworks_tasks") || "[]"));

  useEffect(() => {
    if (import.meta.env.VITE_API_URL) {
      apiRequest("/api/tasks")
        .then(setTasks)
        .catch(() => undefined);
    }
  }, []);


  return (
    <main className="min-h-screen bg-[#FFF6F0] px-6 py-12 text-[#292B26]">
      <div className="mx-auto max-w-6xl">

        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#DE7272]">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#DE7272]">
              Workspace Management
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold">
              My Tasks
            </h1>
            <p className="mt-2 text-sm text-[#77776E]">
              View and manage your saved tasks.
            </p>
          </div>

          <Link
            to="/create-task"
            className="inline-flex items-center gap-2 rounded-md bg-[#DE7272] px-5 py-3 text-sm font-semibold text-white hover:bg-[#29392E]"
          >
            <Plus size={17} />
            Create New Task
          </Link>
        </div>

        <div className="mb-6 rounded-lg border border-[#DE7272]/15 bg-white p-5">
          <p className="text-sm text-[#77776E]">Total Tasks</p>
          <h2 className="mt-2 text-3xl font-bold">{tasks.length}</h2>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-[#DE7272]/15 bg-white p-12 text-center">
            <ClipboardList size={40} className="mx-auto text-[#DE7272]" />
            <h2 className="mt-4 text-xl font-semibold">No tasks yet</h2>
            <p className="mt-2 text-sm text-[#77776E]">
              Create your first task to see it here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-[#DE7272]/15 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold">{task.title}</h2>
                  <span className="rounded-full bg-[#FFF6A9] px-3 py-1 text-xs font-semibold">
                    {task.priority}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-[#77776E]">
                  {task.description}
                </p>

                <div className="mt-5 space-y-2 border-t border-[#DE7272]/10 pt-4 text-sm">
                  <p><strong>Assigned to:</strong> {task.employee}</p>
                  <p><strong>Due date:</strong> {task.dueDate}</p>
                  <p><strong>Status:</strong> {task.status}</p>
                  <p className="text-xs text-[#999]">
                    Created: {task.createdAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
