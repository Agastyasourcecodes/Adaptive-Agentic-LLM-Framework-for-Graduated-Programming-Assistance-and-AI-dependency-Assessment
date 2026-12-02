import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";

const syntax = { cpp, java, javascript, python };
const theme = EditorView.theme({
  "&": { minWidth: "0", fontSize: "12px", backgroundColor: "#fffdf7" },
  ".cm-scroller": { height: "19rem", overflow: "auto" },
  ".cm-gutters": { backgroundColor: "#f6f2e9" }
});

export default function LabCodeEditor({ code, language, label }) {
  const container = useRef(null);
  const editor = useRef(null);

  useEffect(() => {
    const view = new EditorView({
      parent: container.current,
      extensions: [
        basicSetup, syntax[language](), theme, EditorState.readOnly.of(true),
        EditorView.editable.of(false),
        EditorView.contentAttributes.of({ "aria-label": label, tabindex: "0" })
      ]
    });
    editor.current = view;
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, [language, label]);

  useEffect(() => {
    const view = editor.current;
    const previous = view.state.doc.toString();
    if (previous === code) return;
    const from = code.startsWith(previous) ? previous.length : 0;
    view.dispatch({ changes: { from, to: previous.length, insert: code.slice(from) } });
  }, [code, language, label]);

  return <div ref={container} className="overflow-hidden rounded-xl border border-ink/40" />;
}
