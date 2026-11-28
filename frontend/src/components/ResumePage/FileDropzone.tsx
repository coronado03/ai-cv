"use client";

import { useRef, useState } from "react";
import { RiUploadCloud2Line, RiFilePdf2Line } from "react-icons/ri";

type FileDropzoneProps = {
  file: File | null;
  error?: string;
  onFileChange: (file: File | null) => void;
};

export default function FileDropzone({ file, error, onFileChange }: FileDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0] ?? null;
    onFileChange(dropped);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-foreground">
        Resume (PDF)
      </label>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`mt-1.5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragOver
            ? "border-accent bg-accent-light"
            : error
              ? "border-red-500/40 bg-red-500/5"
              : file
                ? "border-accent/40 bg-accent-light"
                : "border-border bg-surface hover:border-accent/30"
        }`}
      >
        {file ? (
          <RiFilePdf2Line className="h-10 w-10 text-accent" />
        ) : (
          <RiUploadCloud2Line className="h-10 w-10 text-muted" />
        )}

        {file ? (
          <p className="mt-3 text-sm font-medium text-foreground">
            {file.name}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm font-medium text-foreground">
              Drag &amp; drop your PDF here
            </p>
            <p className="mt-1 text-xs text-muted">PDF only — max 5 MB</p>
          </>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-accent/40 hover:bg-surface"
        >
          {file ? "Change file" : "Choose file"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}
