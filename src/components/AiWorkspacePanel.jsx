import { useState } from "react";
import { BrainCircuit, Send, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/api";
import ReactMarkdown from "react-markdown";

function localInsight(tasks) {
  if (!tasks.length) return "Your workspace is ready for its first task. Start with one clear owner and a small next step.";
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const active = tasks.filter((task) => task.status === "In Progress").length;
  const done = tasks.filter((task) => task.status === "Completed").length;
  if (pending > active) return `You have ${pending} pending tasks. Pick the highest-impact one and move it into progress today.`;
  if (done === tasks.length) return "Great momentum: every visible task is completed. Review outcomes and plan the next sprint.";
  return `${active} task${active === 1 ? " is" : "s are"} in progress. Keep the active work focused and close one item before starting another.`;
}

function localAnswer(question, tasks) {
  const text = question.toLowerCase();
  if (!text.includes("task")) return "";
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const remaining = tasks.length - completed;
  if (text.includes("how many") || text.includes("left") || text.includes("remain")) return `You have ${remaining} task${remaining === 1 ? "" : "s"} left to complete (${completed} completed out of ${tasks.length}).`;
  if (text.includes("pending")) {
    const pending = tasks.filter((task) => task.status === "Pending").length;
    return `There ${pending === 1 ? "is" : "are"} ${pending} pending task${pending === 1 ? "" : "s"}.`;
  }
  return "";
}

export default function AiWorkspacePanel({ tasks }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hi! I’m your PulseWorks AI assistant. Ask me about your tasks, projects, priorities, or planning." }]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  async function generateInsight() {
    setLoading(true);
    try {
      const result = await apiRequest("/api/ai/insights", { method: "POST", body: JSON.stringify({ tasks }) });
      setMessages((items) => [...items, { role: "assistant", text: result.insight }]);
    } catch { setMessages((items) => [...items, { role: "assistant", text: localInsight(tasks), muted: true }]); }
    finally { setLoading(false); }
  }

  async function askAi(event) {
    event.preventDefault();
    const asked = question.trim();
    if (!asked || loading) return;
    setMessages((items) => [...items, { role: "user", text: asked }]);
    setQuestion("");
    setLoading(true);
    try {
      const result = await apiRequest("/api/ai/chat", { method: "POST", body: JSON.stringify({ question: asked, tasks }) });
      setMessages((items) => [...items, { role: "assistant", text: result.answer }]);
    } catch (error) {
      const fallback = localAnswer(asked, tasks);
      setMessages((items) => [...items, { role: "assistant", text: fallback || error.message || "AI could not answer right now.", muted: !fallback }]);
    } finally { setLoading(false); }
  }

  return <section className="relative overflow-hidden rounded-[28px] bg-[#292B26] p-5 text-white shadow-[0_18px_45px_rgba(41,43,38,.18)] md:p-7">
    <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#DE7272]/40 blur-2xl" />
    <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-white/10 p-2 text-[#FFF6A9]"><BrainCircuit size={22} /></span><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#FFF6A9]">PulseWorks intelligence</p><p className="mt-1 text-sm text-white/55">Your workspace conversation</p></div></div>
      <button onClick={generateInsight} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-[#FFF6A9] px-4 py-2.5 text-sm font-bold text-[#292B26] disabled:opacity-60"><Sparkles size={16} />Generate insight</button>
    </div>
    <div className="relative mt-5 space-y-4">
      {messages.map((message, index) => (
        <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "rounded-br-md bg-[#B4E4D6] text-[#292B26]" : "rounded-bl-md bg-white/10 text-white/90"}`}>
            <div className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
            {message.muted && <p className="mt-1 text-xs text-white/45">Local guidance · live AI is unavailable</p>}
          </div>
        </div>
      ))}
      {loading && <div className="flex justify-start"><div className="rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-sm text-white/55">Thinking…</div></div>}
    </div>
    <form onSubmit={askAi} className="relative mt-6 flex gap-2 rounded-2xl border border-white/10 bg-white/10 p-2"><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Message PulseWorks AI…" maxLength={1000} className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-white/45" /><button type="submit" disabled={loading || !question.trim()} aria-label="Send message" className="rounded-xl bg-[#B4E4D6] p-3 text-[#292B26] disabled:opacity-50"><Send size={17} /></button></form>
  </section>;
}
