import { executeAttempt } from "./executeAttempt.js";

self.addEventListener("message", async ({ data }) => {
  try {
    const { language, code } = data;
    if (language === "javascript") {
      self.postMessage(await executeAttempt(code));
    } else {
      const { executeBrowserLanguage } = await import("./executeBrowserLanguage.js");
      self.postMessage(await executeBrowserLanguage(data));
    }
  } catch {
    self.postMessage({ output: "", error: "The browser runner could not complete this run." });
  }
}, { once: true });
