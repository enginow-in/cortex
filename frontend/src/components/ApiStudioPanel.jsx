import { useState } from "react";
import { Play, Send } from "lucide-react";
import api from "../utils/axios";

export default function ApiStudioPanel({ artifact }) {
  const [tab, setTab] = useState("mock");
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/users/:id");
  const [body, setBody] = useState('{"name":"Cortex"}');
  const [result, setResult] = useState(null);
  const studio = artifact.api || {};
  const execute = async () => setResult((await api.post("/api/agent/mock-api/execute", { method, path, body: JSON.parse(body || "null") })).data);
  return <div className="flex h-full flex-col bg-[#0d0f14] text-slate-200"><div className="border-b border-white/[0.06] p-4"><h2 className="text-sm font-semibold">API Designer & Mock Studio</h2><p className="mt-1 text-xs text-slate-500">OpenAPI 3.0 · Postman 2.1 · SDK generator</p></div><div className="flex border-b border-white/[0.06]">{[["mock","Live Mock"],["openapi","OpenAPI"],["postman","Postman"],["sdk","SDKs"]].map(([key,label]) => <button key={key} onClick={() => setTab(key)} className={`px-3 py-3 text-xs ${tab === key ? "border-b-2 border-indigo-500 text-indigo-300" : "text-slate-500"}`}>{label}</button>)}</div><div className="flex-1 overflow-auto p-4 text-xs">{tab === "mock" && <div className="space-y-3"><div className="flex gap-2"><select value={method} onChange={(event) => setMethod(event.target.value)} className="rounded bg-white/5 p-2 text-slate-200">{["GET","POST","PUT","DELETE"].map((item) => <option key={item}>{item}</option>)}</select><input value={path} onChange={(event) => setPath(event.target.value)} className="flex-1 rounded border border-white/10 bg-white/5 p-2 text-slate-200" /></div><textarea value={body} onChange={(event) => setBody(event.target.value)} className="h-24 w-full rounded border border-white/10 bg-black/20 p-2 font-mono text-slate-300" /><button onClick={execute} className="inline-flex items-center gap-2 rounded bg-indigo-600 px-3 py-2 text-xs text-white"><Play size={13} /> Send request</button>{result && <div className="rounded border border-white/10 p-3"><p className={result.status >= 400 ? "text-red-400" : "text-emerald-400"}>{result.status} {result.statusText} · {result.latency}ms</p><pre className="mt-2 overflow-auto text-slate-400">{JSON.stringify(result.data, null, 2)}</pre></div>}</div>}{tab === "openapi" && <pre className="whitespace-pre-wrap text-slate-400">{studio.openapiYaml}</pre>}{tab === "postman" && <pre className="whitespace-pre-wrap text-slate-400">{studio.postman}</pre>}{tab === "sdk" && <pre className="whitespace-pre-wrap text-slate-400">{studio.sdk}</pre>}</div></div>;
}
