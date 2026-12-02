const MAX_OUTPUT = 12000;

async function runJava(code, stdin, write) {
  const [{ parseSnippet }, { Interpreter }, { registerAll }] = await Promise.all([
    import("java-runner/src/parser/snippet.ts"),
    import("java-runner/src/interpreter/interpreter.ts"),
    import("java-runner/src/runtime/index.ts")
  ]);
  const lines = stdin ? stdin.split(/\r?\n/) : [];
  let index = 0;
  const io = {
    print: write,
    println: (text) => write(`${text}\n`),
    requestInput: async () => {
      if (index === lines.length) throw new Error("No more program input.");
      return lines[index++];
    }
  };
  const interpreter = new Interpreter(io);
  registerAll(interpreter, io);
  await interpreter.run(parseSnippet(code).ast);
}

async function runCpp(code, stdin, write) {
  const { default: cpp } = await import("JSCPP");
  // Only expose headers suitable for the browser interpreter. In particular,
  // JSCPP's cstdlib implementation exposes a host-side system() function.
  const includes = Object.create(null);
  for (const header of ["iostream", "iomanip", "cmath", "cctype", "cstring", "math.h", "ctype.h", "string.h"]) {
    includes[header] = cpp.includes[header];
  }
  const exitCode = cpp.run.call({ includes }, code, stdin, { stdio: { write }, maxTimeout: 2000 });
  if (exitCode !== 0) throw new Error(`Program exited with code ${exitCode}.`);
}

async function runPython(code, stdin, write) {
  const { default: python } = await import("skulpt");
  const lines = stdin ? stdin.split(/\r?\n/) : [];
  let index = 0;
  python.configure({
    output: write,
    inputfun: () => {
      if (index === lines.length) throw new python.builtin.EOFError("No more program input.");
      return lines[index++];
    },
    execLimit: 2000,
    __future__: python.python3,
    read: (path) => {
      const files = python.builtinFiles.files;
      const supported = path === "src/builtin/sys.js" ||
        /^src\/lib\/(?:math|random|time)(?:\.js|\.py|\/__init__\.py)$/.test(path);
      if (!supported || !Object.hasOwn(files, path)) throw new Error(`Module unavailable: ${path}`);
      return files[path];
    }
  });
  await python.misceval.asyncToPromise(() => python.importMainWithBody("<stdin>", false, code, true));
}

const executors = { java: runJava, "c++": runCpp, python: runPython };

export async function executeBrowserLanguage({ language, code, stdin }) {
  if (code.length > 64000 || stdin.length > 16000) {
    return { output: "", error: "Use up to 64,000 characters of code and 16,000 characters of input." };
  }
  let output = "";
  let error = null;
  function write(text) {
    output = (output + text).slice(0, MAX_OUTPUT + 1);
  }
  try {
    await executors[language](code, stdin, write);
  } catch (failure) {
    error = String(failure?.message || failure).slice(0, 1600);
  }
  if (output.length > MAX_OUTPUT) output = `${output.slice(0, MAX_OUTPUT)}\n[Output truncated]`;
  return { output, error };
}
