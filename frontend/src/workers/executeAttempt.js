import { getQuickJS } from "quickjs-emscripten";

const MAX_OUTPUT = 12000;
const MAX_SOURCE = 64000;

export async function executeAttempt(source) {
  if (source.length > MAX_SOURCE) {
    return { output: "", error: "Run a snippet of up to 64,000 characters." };
  }

  const quickJS = await getQuickJS();
  const vm = quickJS.newContext();
  const deadline = Date.now() + 2000;
  let output = "";
  let truncated = false;
  vm.runtime.setMemoryLimit(16 * 1024 * 1024);
  vm.runtime.setMaxStackSize(512 * 1024);
  vm.runtime.setInterruptHandler(() => Date.now() >= deadline);

  try {
    const write = vm.newFunction("write", (line) => {
      if (truncated) return;
      const text = vm.getString(line);
      const remaining = MAX_OUTPUT - output.length;
      output += text.slice(0, remaining);
      truncated = text.length > remaining;
    });
    vm.setProp(vm.global, "__writeAttemptOutput", write);
    write.dispose();
    vm.unwrapResult(vm.evalCode(`
      ((write) => {
        const format = (value) => {
          if (typeof value !== "object" || value === null) return String(value);
          try { return JSON.stringify(value) ?? String(value); }
          catch { return String(value); }
        };
        const log = (...values) => write(values.map(format).join(" ") + "\\n");
        globalThis.console = { log, info: log, warn: log, error: log };
        delete globalThis.__writeAttemptOutput;
      })(globalThis.__writeAttemptOutput);
    `, "console.js")).dispose();

    const result = vm.evalCode(source, "attempt.js");
    let error = null;
    if (result.error) {
      const detail = result.error.consume(vm.dump);
      error = Date.now() >= deadline
        ? "Execution stopped after 2 seconds."
        : String(detail?.message ?? detail ?? "Execution failed.").slice(0, 1000);
    } else {
      result.value.dispose();
    }
    return { output: truncated ? `${output}\n[Output truncated]` : output, error };
  } finally {
    vm.dispose();
  }
}
