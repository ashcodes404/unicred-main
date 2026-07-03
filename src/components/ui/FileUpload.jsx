// src/components/ui/FileUpload.jsx
// ─────────────────────────────────────────────────────────────
// A single-file uploader for certificates / proofs / offer letters.
//
// The student picks a file → it's uploaded to Cloudinary through our own
// backend (/api/uploads) → the returned hosted URL is handed back via
// onChange(url). The parent form stores that URL in its existing
// certificateUrl / proofUrl / offerLetterUrl field, and the normal
// create/update request persists it — no other form logic changes.
//
//   <FileUpload
//     label="Certificate (optional)"
//     value={form.certificateUrl}
//     onChange={(url) => setField("certificateUrl", url)}
//     error={errors.certificateUrl}
//   />
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from "react";
import { uploadFile } from "../../api/uploads.api";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function FileUpload({
  label,
  value,                 // current URL (may be "" or undefined)
  onChange,              // onChange(url) — "" clears it
  error,                 // validation error from the parent form
  accept = "image/png,image/jpeg,image/webp,application/pdf",
  disabled,
  buttonLabel,           // overrides the default "Upload file"/"Replace file" text
  style = {},
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState(""); // upload-specific error
  const [confirm, setConfirm] = useState(null); // null | "pick" | "remove"

  const hasError = !!(error || localError);

  // Confirm before opening the picker / clearing, so photos/PDFs aren't
  // changed by accident.
  function requestPick() {
    if (disabled || uploading) return;
    setConfirm("pick");
  }
  function requestRemove() {
    if (disabled) return;
    setConfirm("remove");
  }
  function handleConfirm() {
    const action = confirm;
    setConfirm(null);
    if (action === "pick") inputRef.current?.click();
    else if (action === "remove") { setLocalError(""); onChange?.(""); }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    // Reset the input so picking the SAME file again still fires onChange.
    e.target.value = "";
    if (!file) return;

    setLocalError("");
    setUploading(true);
    try {
      const res = await uploadFile(file);
      const url = res?.data?.url;
      if (!url) throw new Error("Upload succeeded but no URL was returned.");
      onChange?.(url);
    } catch (err) {
      setLocalError(err?.response?.data?.message ?? err?.message ?? "Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", ...style }}>
      {label && (
        <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--text-secondary)" }}>
          {label}
        </span>
      )}

      {/* Hidden native input, driven by the styled button below */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFile}
        disabled={disabled || uploading}
        style={{ display: "none" }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={requestPick}
          disabled={disabled || uploading}
          style={{
            fontSize:     "0.8rem",
            fontWeight:    500,
            padding:      "8px 14px",
            borderRadius: "var(--radius-sm)",
            cursor:        disabled || uploading ? "not-allowed" : "pointer",
            color:        "var(--text-accent)",
            background:   "var(--accent-light)",
            border:       "1px solid var(--accent-border)",
            opacity:       disabled || uploading ? 0.6 : 1,
          }}
        >
          {uploading ? "Uploading…" : buttonLabel ? buttonLabel : value ? "Replace file" : "Upload file"}
        </button>

        {/* Once uploaded, show a link to the hosted file + a way to clear it */}
        {value && !uploading && (
          <>
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: "0.8rem", color: "var(--text-accent)", textDecoration: "underline" }}
            >
              View uploaded file
            </a>
            <button
              type="button"
              onClick={requestRemove}
              disabled={disabled}
              style={{
                fontSize:   "0.8rem",
                color:      "var(--danger)",
                background: "none",
                border:     "none",
                cursor:     "pointer",
                padding:     0,
              }}
            >
              Remove
            </button>
          </>
        )}
      </div>

      {hasError && (
        <p style={{ fontSize: "0.75rem", color: "var(--danger)", margin: 0 }}>
          {error || localError}
        </p>
      )}

      <ConfirmDialog
        isOpen={!!confirm}
        title={confirm === "remove" ? "Remove file?" : "Change file?"}
        message={
          confirm === "remove"
            ? "Are you sure you want to remove this file?"
            : value
              ? "Are you sure you want to change this file?"
              : "Are you sure you want to upload this file?"
        }
        confirmText={confirm === "remove" ? "Yes, remove" : "Yes, continue"}
        confirmVariant={confirm === "remove" ? "danger" : "primary"}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

export default FileUpload;
