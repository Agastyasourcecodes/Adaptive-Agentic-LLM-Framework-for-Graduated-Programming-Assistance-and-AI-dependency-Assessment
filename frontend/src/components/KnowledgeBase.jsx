import { useEffect, useRef, useState } from "react";
import { BookOpen, FileText, LoaderCircle, Trash2, Upload } from "lucide-react";
import api from "../api/client";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const acceptedFormats = /\.(pdf|docx|txt|md|markdown)$/i;

export default function KnowledgeBase({ children }) {
  const fileInput = useRef(null);
  const notesDialog = useRef(null);
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState("");
  const [working, setWorking] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState([]);
  const [manageError, setManageError] = useState(null);
  const [uploadedCount, setUploadedCount] = useState(0);

  useEffect(() => {
    let active = true;
    api.listKnowledgeDocuments()
      .then(({ documents }) => { if (active) setDocuments(documents); })
      .catch((error) => { if (active) setErrors([error.message]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function uploadFiles(files) {
    if (loading || uploading || working || !files.length) return;
    setErrors([]);
    setUploadedCount(0);
    let added = 0;
    for (const file of files) {
      if (!acceptedFormats.test(file.name) || !file.size || file.size > MAX_FILE_BYTES) {
        setErrors((previous) => [...previous, `${file.name} must be a nonempty PDF, DOCX, TXT, or Markdown file up to 5 MB.`]);
        continue;
      }
      setUploading(file.name);
      try {
        const { document } = await api.uploadKnowledgeDocument(file);
        setDocuments((previous) => [document, ...previous]);
        added += 1;
      } catch (error) {
        setErrors((previous) => [...previous, `${file.name} · ${error.message}`]);
      }
    }
    setUploading("");
    setUploadedCount(added);
  }

  async function manageDocument(document, action) {
    setManageError(null);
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
      setManageError(error.message);
    } finally {
      setWorking(null);
    }
  }

  const busy = loading || Boolean(uploading) || working !== null;

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`flex w-fit max-w-full items-center rounded-xl transition-colors ${dragging ? "bg-lavenderSoft" : ""}`}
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
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-ink/30 bg-ivory px-2 text-xs font-semibold text-ink hover:bg-lavenderSoft disabled:opacity-60 sm:px-3 sm:text-sm"
                title="Upload PDF, DOCX, TXT, or Markdown notes up to 5 MB each"
                aria-describedby="notes-rag-description"
                disabled={busy}
                onClick={() => fileInput.current.click()}
              >
                <Upload aria-hidden="true" className="h-4 w-4 shrink-0" />
                Upload Notes
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-ink hover:bg-lavenderSoft"
                aria-label="Manage uploaded notes"
                title="Manage uploaded notes"
                aria-haspopup="dialog"
                onClick={() => notesDialog.current.showModal()}
              >
                <BookOpen aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p id="notes-rag-description" className="mt-1.5 max-w-sm text-xs leading-relaxed text-graphite">
            RAG finds relevant passages in your enabled notes to personalize L6 implementation hints.
          </p>
        </div>
        {children}
      </div>

      <div role="status" className="empty:hidden text-xs font-medium text-graphite">
        {uploading && (
          <div className="flex items-center gap-2 break-all">
            <LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
            Processing {uploading}…
          </div>
        )}
        {!uploading && uploadedCount > 0 && `${uploadedCount} ${uploadedCount === 1 ? "note" : "notes"} uploaded.`}
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-xl border border-ink bg-terracottaSoft p-3 text-sm font-medium [overflow-wrap:anywhere]">
          {errors.map((error, index) => <li key={index}>{error}</li>)}
        </ul>
      )}
      <dialog
        ref={notesDialog}
        aria-labelledby="knowledge-title"
        className="surface-panel m-auto max-h-[85vh] w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto p-5 backdrop:bg-ink/40 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="knowledge-title" className="card-title mb-0">Uploaded Notes</h2>
          <button type="button" className="btn-ghost" onClick={() => notesDialog.current.close()}>Close</button>
        </div>
        <p className="mb-3 text-sm text-graphite">
          {loading ? "Loading your notes…" : `${documents.length} of 10 documents`}
        </p>
        {manageError && <p role="alert" className="mb-3 rounded-xl bg-terracottaSoft p-3 text-sm">{manageError}</p>}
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
          <div className="mt-4 space-y-2 rounded-xl border-2 border-ink bg-skySoft p-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="min-w-0 text-sm font-bold [overflow-wrap:anywhere]">{preview.name}</h3>
              <button type="button" className="btn-ghost shrink-0" onClick={() => setPreview(null)}>Close</button>
            </div>
            <div role="region" aria-label="Extracted document text" tabIndex={0} className="max-h-60 overflow-y-auto whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
              {preview.text}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
