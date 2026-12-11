import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, BrainCircuit, CheckSquare, FolderKanban, LayoutDashboard, LogOut, Plus, Settings, ShieldCheck } from "lucide-react";
import { connectWorkspaceSocket } from "@/lib/socket";
import SystemBanner from "@/components/ui/SystemBanner";

const navigation = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["AI Assistant", "/ai-assistant", BrainCircuit],
  ["My Tasks", "/tasks", CheckSquare],
  ["Create Task", "/create-task", Plus, "manager"],
  ["Projects", "/projects", FolderKanban],
  ["Activity", "/activity", Activity],
  ["Settings", "/settings", Settings],
];

export default function WorkspaceShell() {
  const navigate = useNavigate();
  const email = localStorage.getItem("pulseworks_demo_email") || "demo@pulseworks.ai";
  const role = localStorage.getItem("pulseworks_role") || "employee";
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (role === "manager") return undefined;
    const show = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 5000); };
    return connectWorkspaceSocket((task) => show(task?._deleted ? "A manager removed one of your tasks." : `Task update: ${task?.title || "Your assigned task"}`), (project) => show(`Project update: ${project?.name || "Your project"}`));
  }, [role]);

  const logout = () => {
    localStorage.removeItem("pulseworks_logged_in");
    localStorage.removeItem("pulseworks_demo_email");
    localStorage.removeItem("pulseworks_demo_name");
    localStorage.removeItem("pulseworks_token");
    localStorage.removeItem("pulseworks_role");
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F8F4] text-[#292B26] lg:flex">
      {notice && <div role="status" className="fixed right-5 top-5 z-50 max-w-sm rounded-2xl border border-[#B4E4D6] bg-white px-5 py-4 shadow-[0_16px_40px_rgba(41,43,38,.18)]"><p className="text-xs font-bold uppercase tracking-widest text-[#DE7272]">PulseWorks update</p><p className="mt-1 text-sm font-semibold">{notice}</p></div>}
      <aside className="flex w-full flex-col bg-[#292B26] px-4 py-5 text-white lg:fixed lg:inset-y-0 lg:w-64">
        <NavLink to="/dashboard" className="flex items-center gap-3 px-3 pb-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DE7272]"><ShieldCheck size={22} /></span>
          <span><span className="block text-lg font-bold">PulseWorks</span><span className="block text-[11px] uppercase tracking-[0.2em] text-white/50">AI workspace</span></span>
        </NavLink>
        <nav className="flex gap-2 overflow-x-auto lg:block lg:flex-1 lg:space-y-1">
          {navigation.filter(([, , , requiredRole]) => !requiredRole || requiredRole === role).map(([label, to, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-[#DE7272] text-white" : "text-white/65 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={17} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-5 hidden border-t border-white/10 pt-4 lg:block">
          <p className="mb-3 truncate px-2 text-xs text-white/60">{email} · {role}</p>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/65 hover:bg-white/10 hover:text-white"><LogOut size={17} />Log out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 lg:ml-64">
        <SystemBanner />
        <div className="flex items-center justify-between border-b border-[#292B26]/10 bg-white px-5 py-4 sm:px-8">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DE7272]">Authenticated workspace</p><p className="mt-1 text-xs text-[#77776E]">Signed in to your account </p></div>
          <button onClick={logout} className="flex items-center gap-2 rounded-lg border border-[#292B26]/10 px-3 py-2 text-sm font-semibold hover:bg-[#FFF6A9] lg:hidden"><LogOut size={16} /><span className="hidden sm:inline">Log out</span></button>
        </div>
        <div className="p-5 sm:p-8"><Outlet /></div>
      </main>
    </div>
  );
}
