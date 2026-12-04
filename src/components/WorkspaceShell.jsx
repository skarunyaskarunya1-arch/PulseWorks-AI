import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, CheckSquare, FolderKanban, LayoutDashboard, LogOut, Plus, Settings, ShieldCheck } from "lucide-react";

const navigation = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["My Tasks", "/tasks", CheckSquare],
  ["Create Task", "/create-task", Plus],
  ["Projects", "/projects", FolderKanban],
  ["Activity", "/activity", Activity],
  ["Settings", "/settings", Settings],
];

export default function WorkspaceShell() {
  const navigate = useNavigate();
  const email = localStorage.getItem("pulseworks_demo_email") || "demo@pulseworks.ai";

  const logout = () => {
    localStorage.removeItem("pulseworks_logged_in");
    localStorage.removeItem("pulseworks_demo_email");
    localStorage.removeItem("pulseworks_token");
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F8F4] text-[#292B26] lg:flex">
      <aside className="flex w-full flex-col bg-[#292B26] px-4 py-5 text-white lg:fixed lg:inset-y-0 lg:w-64">
        <NavLink to="/dashboard" className="flex items-center gap-3 px-3 pb-8">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DE7272]"><ShieldCheck size={22} /></span>
          <span><span className="block text-lg font-bold">PulseWorks</span><span className="block text-[11px] uppercase tracking-[0.2em] text-white/50">AI workspace</span></span>
        </NavLink>
        <nav className="flex gap-2 overflow-x-auto lg:block lg:flex-1 lg:space-y-1">
          {navigation.map(([label, to, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-[#DE7272] text-white" : "text-white/65 hover:bg-white/10 hover:text-white"}`}>
              <Icon size={17} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-5 hidden border-t border-white/10 pt-4 lg:block">
          <p className="mb-3 truncate px-2 text-xs text-white/60">{email}</p>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/65 hover:bg-white/10 hover:text-white"><LogOut size={17} />Log out</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 lg:ml-64">
        <div className="flex items-center justify-between border-b border-[#292B26]/10 bg-white px-5 py-4 sm:px-8">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DE7272]">Authenticated workspace</p><p className="mt-1 text-xs text-[#77776E]">Demo mode · changes are saved locally in this browser</p></div>
          <button onClick={logout} className="flex items-center gap-2 rounded-lg border border-[#292B26]/10 px-3 py-2 text-sm font-semibold hover:bg-[#FFF6A9] lg:hidden"><LogOut size={16} /><span className="hidden sm:inline">Log out</span></button>
        </div>
        <div className="p-5 sm:p-8"><Outlet /></div>
      </main>
    </div>
  );
}
