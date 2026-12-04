import { CheckCircle2, Clock3, UserPlus } from "lucide-react";

const events = [["Workspace created", "Your PulseWorks workspace is ready to use.", CheckCircle2], ["Demo session started", "You signed in with local demo authentication.", UserPlus], ["Activity tracking enabled", "Workspace events will appear here as you work.", Clock3]];

export default function Activity() {
  return <section className="mx-auto max-w-5xl"><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#DE7272]">Workspace history</p><h1 className="mt-2 text-3xl font-bold">Activity</h1><p className="mt-2 text-[#77776E]">A clear record of what is happening in your workspace.</p></div><div className="rounded-2xl border border-[#292B26]/10 bg-white p-6 shadow-sm">{events.map(([title, description, Icon]) => <div key={title} className="flex gap-4 border-b border-[#292B26]/10 py-5 first:pt-0 last:border-0 last:pb-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B4E4D6]"><Icon size={18} /></span><div><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-[#77776E]">{description}</p></div><span className="ml-auto text-xs text-[#999]">Just now</span></div>)}</div></section>;
}
