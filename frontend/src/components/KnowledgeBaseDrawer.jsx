import { useEffect, useRef, useState } from "react";
import { Database, Trash2, Upload, X } from "lucide-react";
import { deleteKnowledgeDocument, getKnowledgeDocuments, uploadKnowledgeDocuments } from "../features/knowledgeBase.api";

export default function KnowledgeBaseDrawer({ open, onClose }) {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) getKnowledgeDocuments().then(setDocuments).catch(() => setDocuments([]));
  }, [open]);

  const handleUpload = async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    setUploading(true);
    try {
      const result = await uploadKnowledgeDocuments(files);
      setDocuments((current) => [...result.documents, ...current]);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  if (!open) return null;
  return <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
    <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-[#10131b] border-l border-white/10 p-5" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2 text-slate-100"><Database size={18} /> Knowledge Base</div>
        <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18} /></button>
      </div>
      <input ref={inputRef} type="file" multiple accept=".pdf,.txt,text/plain,application/pdf" className="hidden" onChange={handleUpload} />
      <button disabled={uploading} onClick={() => inputRef.current?.click()} className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm text-white disabled:opacity-50">
        <Upload size={15} /> {uploading ? "Indexing..." : "Upload documents"}
      </button>
      <div className="mt-5 space-y-2">
        {documents.map((document) => <div key={document._id} className="flex items-center justify-between rounded-lg border border-white/[0.06] px-3 py-2">
          <div className="min-w-0"><p className="truncate text-sm text-slate-200">{document.name}</p><p className="text-xs text-slate-500">{document.chunks} chunks</p></div>
          <button onClick={async () => { await deleteKnowledgeDocument(document._id); setDocuments((current) => current.filter((item) => item._id !== document._id)); }} className="text-slate-500 hover:text-red-400"><Trash2 size={15} /></button>
        </div>)}
        {!documents.length && <p className="text-center text-sm text-slate-600">No indexed documents yet.</p>}
      </div>
    </aside>
  </div>;
}
