import { useState } from "react";
import { CheckCircle2, ExternalLink, GitPullRequest, Terminal } from "lucide-react";

export default function DevOpsStudioPanel({ artifact }) {
  const [tab, setTab] = useState("overview");
  const studio = artifact.devops || {};
  return <div className="flex h-full flex-col bg-[#0d0f14] text-slate-200">
    <div className="border-b border-white/[0.06] p-4"><div className="flex items-center gap-2"><GitPullRequest size={16} className="text-indigo-400" /><h2 className="text-sm font-semibold">{artifact.title}</h2></div><p className="mt-1 text-xs text-slate-500">Autonomous CI/CD simulation</p></div>
    <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">{(studio.steps || []).map((step, index) => <div key={step.label} className="flex items-center gap-1.5 text-[10px] text-slate-400"><CheckCircle2 size={14} className="text-emerald-400" /><span>{index + 1}. {step.label}</span>{index < studio.steps.length - 1 && <span className="ml-1 text-slate-700">→</span>}</div>)}</div>
    <div className="flex border-b border-white/[0.06]">{[["overview", "PR Overview"], ["diffs", "Git Diffs"], ["tests", "CI Tests"]].map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`px-4 py-3 text-xs ${tab === key ? "border-b-2 border-indigo-500 text-indigo-300" : "text-slate-500"}`}>{label}</button>)}</div>
    <div className="flex-1 overflow-auto p-4 text-xs">
      {tab === "overview" && <div className="space-y-4"><div><p className="mb-1 text-slate-500">Issue</p><p>{studio.issue}</p></div><div><p className="mb-1 text-slate-500">Summary</p><p className="leading-relaxed">{studio.summary}</p></div><div className="rounded-lg border border-indigo-400/20 bg-indigo-400/10 p-3"><p className="mb-1 text-slate-400">Live preview</p><a href={studio.previewUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-300">{studio.previewUrl} <ExternalLink size={12} /></a></div></div>}
      {tab === "diffs" && <div className="space-y-3">{(studio.diffs || []).map((diff) => <div key={diff.file} className="overflow-hidden rounded-lg border border-white/[0.08]"><p className="border-b border-white/[0.08] bg-white/[0.04] p-2 text-slate-300">{diff.file}</p><pre className="overflow-auto p-3 text-emerald-300">{diff.patch}</pre></div>)}</div>}
      {tab === "tests" && <div className="rounded-lg border border-white/[0.08] bg-black/20 p-3"><div className="mb-3 flex items-center gap-2 text-emerald-400"><Terminal size={14} /> {studio.tests?.runner} · {studio.tests?.passed}/{studio.tests?.total} passed · {studio.tests?.duration}</div>{(studio.tests?.logs || []).map((log) => <p key={log} className="font-mono text-slate-400">$ {log}</p>)}</div>}
    </div>
  </div>;
}
