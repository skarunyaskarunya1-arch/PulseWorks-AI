import { useEffect, useState } from "react";
import { BrainCircuit, Sparkles } from "lucide-react";
import { apiRequest, apiUrl } from "@/lib/api";
import AiWorkspacePanel from "@/components/AiWorkspacePanel";

export default function AiAssistant() {
  const [tasks, setTasks] = useState([]);
  useEffect(() => { if (apiUrl) apiRequest("/api/tasks").then(setTasks).catch(() => undefined); }, []);

  return <section className="mx-auto max-w-6xl text-[#292B26]">
    <div className="mb-8 flex items-start gap-4">
      <span className="rounded-2xl bg-[#DE7272] p-3 text-white shadow-lg"><BrainCircuit size={28} /></span>
      <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#DE7272]">PulseWorks intelligence</p><h1 className="mt-2 text-4xl font-bold tracking-tight">AI Assistant</h1><p className="mt-2 max-w-2xl text-[#77776E]">Ask questions about your work or get practical help planning the next move.</p></div>
    </div>
    <div className="mb-6 grid gap-4 sm:grid-cols-3">
      {[['Workspace tasks', tasks.length], ['Open work', tasks.filter((task) => task.status !== 'Completed').length], ['Completed', tasks.filter((task) => task.status === 'Completed').length]].map(([label, value]) => <div key={label} className="rounded-2xl border border-[#292B26]/10 bg-white p-5 shadow-sm"><p className="text-sm text-[#77776E]">{label}</p><p className="mt-2 text-3xl font-bold text-[#DE7272]">{value}</p></div>)}
    </div>
    <AiWorkspacePanel tasks={tasks} />
    <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[#B4E4D6] bg-[#B4E4D6]/35 px-5 py-4 text-sm text-[#35483B]"><Sparkles size={18} /><span>Try asking: “Which task should I prioritize?” or “How many tasks are left?”</span></div>
  </section>;
}
