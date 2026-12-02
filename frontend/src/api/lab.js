export const METADATA_MARKER = "---AACM_METADATA---";

export async function streamLabSolutions(problem, language, onEvent, signal) {
  const response = await fetch("/api/lab/generate", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ problem, language }),
    signal
  });
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}));
    throw new Error(error || "Could not start the coding lab.");
  }
  if (!response.body) throw new Error("Streaming is unavailable.");
  const decoder = new TextDecoder();
  const reader = response.body.getReader();
  let pending = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop();
      for (const line of lines) {
        if (line.trim()) onEvent(JSON.parse(line));
      }
      if (done) {
        if (pending.trim()) onEvent(JSON.parse(pending));
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
