'use client';

import { useEffect, useRef, useState } from 'react';

function ToolbarButton({ label, onClick }) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="inline-flex min-w-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#b9c9ff] hover:bg-[#f5f8ff]"
    >
      {label}
    </button>
  );
}

export default function RichTextEditor({ name, defaultValue = '', label }) {
  const editorRef = useRef(null);
  const [html, setHtml] = useState(defaultValue);
  const [sourceMode, setSourceMode] = useState(false);

  useEffect(() => {
    setHtml(defaultValue);
    if (editorRef.current && !sourceMode) {
      editorRef.current.innerHTML = defaultValue;
    }
  }, [defaultValue, sourceMode]);

  useEffect(() => {
    if (!sourceMode && editorRef.current) {
      editorRef.current.innerHTML = html;
    }
  }, [sourceMode]);

  function syncFromEditor() {
    if (editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
  }

  function runCommand(command, commandValue = null) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, commandValue);
    syncFromEditor();
  }

  function wrapBlock(tag) {
    runCommand('formatBlock', tag);
  }

  function insertLink() {
    const url = window.prompt('Link URL оруулна уу');
    if (!url) return;
    runCommand('createLink', url);
  }

  function toggleMode() {
    if (!sourceMode) {
      syncFromEditor();
      setSourceMode(true);
      return;
    }

    setSourceMode(false);
  }

  return (
    <div className="block">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-600">{label}</span>
        <button
          type="button"
          onClick={toggleMode}
          className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#3346a0] transition hover:bg-[#edf2ff]"
        >
          {sourceMode ? 'Visual' : 'HTML'}
        </button>
      </div>

      {!sourceMode ? (
        <div className="rounded-[1.4rem] border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 px-3 py-3">
            <ToolbarButton label="B" onClick={() => runCommand('bold')} />
            <ToolbarButton label="I" onClick={() => runCommand('italic')} />
            <ToolbarButton label="U" onClick={() => runCommand('underline')} />
            <ToolbarButton label="P" onClick={() => wrapBlock('p')} />
            <ToolbarButton label="H2" onClick={() => wrapBlock('h2')} />
            <ToolbarButton label="H3" onClick={() => wrapBlock('h3')} />
            <ToolbarButton label="UL" onClick={() => runCommand('insertUnorderedList')} />
            <ToolbarButton label="OL" onClick={() => runCommand('insertOrderedList')} />
            <ToolbarButton label="Link" onClick={insertLink} />
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={syncFromEditor}
            onBlur={syncFromEditor}
            className="min-h-[320px] rounded-b-[1.4rem] px-4 py-4 text-[15px] leading-7 text-slate-800 outline-none"
          />
        </div>
      ) : (
        <textarea
          value={html}
          onChange={(event) => setHtml(event.target.value)}
          rows={18}
          className="w-full rounded-[1.4rem] border border-slate-200 bg-white px-4 py-4 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
        />
      )}

      <textarea name={name} value={html} readOnly hidden />
    </div>
  );
}
