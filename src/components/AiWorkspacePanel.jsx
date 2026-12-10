import { useState } from "react";
import { BrainCircuit, Sparkles, RefreshCw } from "lucide-react";
import { apiRequest, apiUrl } from "@/lib/api";

function localInsight(tasks) {
  if (!tasks.length) return "Your workspace is ready for its first task. Start with one clear owner and a small next step.";
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const active = tasks.filter((task) => task.status === "In Progress").length;
  const done = tasks.filter((task) => task.status === "Completed").length;
  if (pending > active) return `You have ${pending} pending tasks. Pick the highest-impact one and move it into progress today.`;
  if (done === tasks.length) return "Great momentum: every visible task is completed. Review outcomes and plan the next sprint.";
  return `${active} task${active === 1 ? " is" : "s are"} in progress. Keep the active work focused and close one item before starting another.`;
}

export default function AiWorkspacePanel({ tasks }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState("local");

  async function generateInsight() {
    setLoading(true);
    try {
      if (!apiUrl) throw new Error("local");
      const result = await apiRequest("/api/ai/insights", { method: "POST", body: JSON.stringify({ tasks }) });
      setInsight(result.insight);
      setSource("ai");
    } catch {
      setInsight(localInsight(tasks));
      setSource("local");
    } finally { setLoading(false); }
  }

  return <section className="relative overflow-hidden rounded-[28px] bg-[#292B26] p-6 text-white shadow-[0_18px_45px_rgba(41,43,38,.18)] md:p-8">
    <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#DE7272]/40 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-[#B4E4D6]/25 blur-3xl" />
    <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-start">
      <div className="max-w-xl">
        <div className="mb-4 flex items-center gap-3"><span className="rounded-xl bg-white/10 p-2 text-[#FFF6A9]"><BrainCircuit size={22} /></span><span className="text-xs font-bold uppercase tracking-[.2em] text-[#FFF6A9]">PulseWorks intelligence</span></div>
        <h2 className="font-serif text-3xl font-bold">Make the next move clearer.</h2>
        <p className="mt-2 text-sm leading-6 text-white/65">Get a quick read on task health, focus areas, and what your team should prioritize next.</p>
        {insight && <div className="mt-5 rounded-2xl border border-white/10 bg-white/10 p-4 text-sm leading-6 text-white/90"><Sparkles className="mr-2 inline text-[#FFCA88]" size={16} />{insight}<p className="mt-2 text-xs text-white/45">{source === "ai" ? "Generated from your workspace data" : "Local guidance · add OPENAI_API_KEY for live AI"}</p></div>}
      </div>
      <button onClick={generateInsight} disabled={loading} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FFF6A9] px-5 py-3 text-sm font-bold text-[#292B26] transition hover:-translate-y-0.5 hover:bg-white disabled:opacity-60">{loading ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}{loading ? "Thinking..." : "Generate insight"}</button>
    </div>
  </section>;
}
