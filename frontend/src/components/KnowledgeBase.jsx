import { useEffect, useRef, useState } from "react";
import { BookOpen, FileText, LoaderCircle, Trash2, Upload } from "lucide-react";
import api from "../api/client";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const acceptedFormats = /\.(pdf|docx|txt|md|markdown)$/i;

export default function KnowledgeBase() {
  const fileInput = useRef(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState("");
  const [working, setWorking] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let active = true;
    api.listKnowledgeDocuments()
      .then(({ documents }) => { if (active) setDocuments(documents); })
      .catch((error) => { if (active) setErrors([error.message]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function uploadFiles(files) {
    if (loading || uploading || working) return;
    setErrors([]);
    for (const file of files) {
      if (!acceptedFormats.test(file.name) || !file.size || file.size > MAX_FILE_BYTES) {
        setErrors((previous) => [...previous, `${file.name} must be a nonempty PDF, DOCX, TXT, or Markdown file up to 5 MB.`]);
        continue;
      }
      setUploading(file.name);
      try {
        const { document } = await api.uploadKnowledgeDocument(file);
        setDocuments((previous) => [document, ...previous]);
      } catch (error) {
        setErrors((previous) => [...previous, `${file.name} · ${error.message}`]);
      }
    }
    setUploading("");
  }

  async function manageDocument(document, action) {
    setErrors([]);
    setWorking(document._id);
    try {
      if (action === "view") {
        const result = await api.getKnowledgeDocument(document._id);
        setPreview(result.document);
      } else if (action === "toggle") {
        const result = await api.updateKnowledgeDocument(document._id, !document.enabled);
        setDocuments((previous) => previous.map((item) => item._id === document._id ? result.document : item));
      } else {
        await api.deleteKnowledgeDocument(document._id);
        setDocuments((previous) => previous.filter((item) => item._id !== document._id));
        setPreview((previous) => previous?._id === document._id ? null : previous);
      }
    } catch (error) {
      setErrors([error.message]);
    } finally {
      setWorking(null);
    }
  }

  const busy = loading || Boolean(uploading) || working !== null;

  return (
    <section aria-labelledby="knowledge-title" className="surface-panel space-y-4 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl border-2 border-ink bg-butter p-2 shadow-brutal-sm">
          <BookOpen aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h2 id="knowledge-title" className="card-title mb-0">Knowledge Base</h2>
          <p className="text-sm font-medium text-graphite">
            Add your coding notes, strategies, and tips. Relevant enabled notes can inform L6 implementation hints.
          </p>
        </div>
      </div>

      <div
        className={`rounded-2xl border-2 border-dashed border-ink p-4 transition-colors ${dragging ? "bg-lavender" : "bg-lavenderSoft"}`}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!event.dataTransfer.types.includes("Files")) return;
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => { event.preventDefault(); }}
        onDragLeave={(event) => {
          event.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          void uploadFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.docx,.txt,.md,.markdown"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files);
            event.target.value = "";
            void uploadFiles(files);
          }}
        />
        <button type="button" className="btn-secondary" disabled={busy} onClick={() => fileInput.current.click()}>
          <Upload aria-hidden="true" className="h-4 w-4" />
          Upload notes
        </button>
        <p className="mt-2 text-sm font-medium text-graphite">
          Drop files here or choose PDF, DOCX, TXT, or Markdown. Up to 5 MB per file.
        </p>
      </div>

      <div role="status" className="text-sm font-semibold text-ink">
        {uploading && (
          <div className="flex items-center gap-2 break-all">
            <LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
            Processing {uploading}…
          </div>
        )}
        {loading ? "Loading your notes…" : `${documents.length} of 10 documents`}
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl border border-ink bg-terracottaSoft p-3 text-sm font-medium [overflow-wrap:anywhere]">
          {errors.map((error, index) => <li key={index}>{error}</li>)}
        </ul>
      )}
      {documents.length > 0 && (
        <ul className="space-y-2">
          {documents.map((document) => (
            <li key={document._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink bg-cream p-3">
              <div className="flex min-w-0 items-start gap-2">
                <FileText aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold [overflow-wrap:anywhere]">{document.name}</p>
                  <p className="text-xs font-medium text-graphite">
                    {working === document._id ? "Updating…" : document.enabled ? "Enabled" : "Disabled"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <button type="button" className="btn-ghost disabled:opacity-50" disabled={busy} onClick={() => manageDocument(document, "view")}>View</button>
                <button type="button" className="btn-ghost disabled:opacity-50" disabled={busy} onClick={() => manageDocument(document, "toggle")}>
                  {document.enabled ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  className="btn-ghost disabled:opacity-50"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Delete "${document.name}" from your Knowledge Base?`)) {
                      void manageDocument(document, "delete");
                    }
                  }}
                >
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {preview && (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-skySoft p-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="min-w-0 text-sm font-bold [overflow-wrap:anywhere]">{preview.name}</h3>
            <button type="button" className="btn-ghost shrink-0" onClick={() => setPreview(null)}>Close</button>
          </div>
          <div role="region" aria-label="Extracted document text" tabIndex={0} className="max-h-60 overflow-y-auto whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
            {preview.text}
          </div>
        </div>
      )}
    </section>
  );
}
