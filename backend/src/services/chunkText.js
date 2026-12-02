export function chunkText(text, maxChars = 700, overlap = 100) {
  const clean = text.trim();
  if (!clean) return [];

  const chunks = [];
  for (let start = 0; start < clean.length; start += maxChars - overlap) {
    const end = Math.min(clean.length, start + maxChars);
    const chunk = clean.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end === clean.length) break;
  }
  return chunks;
}
