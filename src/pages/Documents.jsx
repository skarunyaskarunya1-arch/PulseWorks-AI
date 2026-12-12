import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function Documents() {
  const [doc, setDoc] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(path, body, onDone) {
    setLoading(true);
    setAnswer("");
    try {
      onDone(await apiRequest(`/api/docs${path}`, { method: "POST", body }));
    } catch (error) {
      setAnswer(error.message);
    }
    setLoading(false);
  }

  function upload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    setDoc(null);
    run("/upload", form, setDoc);
  }

  const show = (result) => setAnswer(result.answer);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Documents</h1>
      <input type="file" onChange={upload} disabled={loading} />
      {doc && (
        <div className="flex flex-wrap gap-2">
          <p className="w-full font-semibold">{doc.name}</p>
          <input className="flex-1 rounded-lg border px-3 py-2" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about this document" />
          <button className="rounded-lg border px-4" disabled={loading || !question.trim()} onClick={() => run(`/${doc.id}/ask`, JSON.stringify({ question }), show)}>Ask</button>
          <button className="rounded-lg border px-4" disabled={loading} onClick={() => run(`/${doc.id}/summarize`, "{}", show)}>Summarize</button>
        </div>
      )}
      {loading && <p>Working...</p>}
      <p className="whitespace-pre-wrap">{answer}</p>
    </div>
  );
}