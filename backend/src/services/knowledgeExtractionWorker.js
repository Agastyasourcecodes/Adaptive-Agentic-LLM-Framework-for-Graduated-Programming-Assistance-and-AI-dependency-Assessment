import { parentPort, workerData } from "node:worker_threads";
import { createRequire } from "node:module";
import { buffer } from "node:stream/consumers";
import { SaxesParser } from "saxes";
import yauzl from "yauzl";

const require = createRequire(import.meta.url);
const MAX_DOCX_XML_BYTES = 2 * 1024 * 1024;
const MAX_PDF_PAGES = 50;
const WORD_NAMESPACES = new Set([
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  "http://purl.oclc.org/ooxml/wordprocessingml/main"
]);

async function extractDocx(data) {
  const zip = await yauzl.fromBufferPromise(Buffer.from(data));
  for await (const entry of zip.eachEntry()) {
    if (entry.fileName !== "word/document.xml") continue;
    if (entry.uncompressedSize > MAX_DOCX_XML_BYTES) throw new Error("DOCX body is too large.");
    const xml = await buffer(await zip.openReadStreamPromise(entry));
    const parser = new SaxesParser({ xmlns: true });
    const parts = [];
    let inText = false;
    parser.on("opentag", ({ uri, local }) => {
      if (!WORD_NAMESPACES.has(uri)) return;
      if (local === "t") inText = true;
      if (local === "tab") parts.push("\t");
      if (local === "br" || local === "cr") parts.push("\n");
    });
    parser.on("text", (text) => {
      if (inText) parts.push(text);
    });
    parser.on("closetag", ({ uri, local }) => {
      if (!WORD_NAMESPACES.has(uri)) return;
      if (local === "t") inText = false;
      if (local === "p") parts.push("\n");
    });
    parser.write(new TextDecoder("utf-8", { fatal: true }).decode(xml)).close();
    return parts.join("");
  }
  throw new Error("DOCX body was not found.");
}

async function extractPdf(data) {
  const { PDFParse } = require("pdf-parse");
  const parser = new PDFParse({ data, stopAtErrors: true, isEvalSupported: false });
  try {
    const result = await parser.getText({
      partial: Array.from({ length: MAX_PDF_PAGES }, (_, index) => index + 1)
    });
    if (result.total > MAX_PDF_PAGES) return { error: "Upload a PDF with at most 50 pages." };
    return { text: result.pages.map(({ text }) => text).join("\n\n") };
  } finally {
    await parser.destroy();
  }
}

async function extract({ data, format }) {
  if (format === "pdf") return extractPdf(data);
  if (format === "docx") return { text: await extractDocx(data) };
  const text = new TextDecoder("utf-8", { fatal: true }).decode(data);
  if (text.includes("\0")) throw new Error("Invalid text file.");
  return { text };
}

try {
  parentPort.postMessage(await extract(workerData));
} catch {
  parentPort.postMessage({ error: "Could not read this file. Check its format and remove any password protection." });
}
