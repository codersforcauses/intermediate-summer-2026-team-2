"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

// Shared job data type
export type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  jobUrl: string;
  deadline: string;
  notes: string;
};

// Properties received from the parent component
type Props = {
  job?: Job;
  onSave: (job: Job) => void | Promise<void>;
  onClose: () => void;
  onDelete?: (id: number) => void | Promise<void>;
};

// Form field configuration
const fields = [
  ["company", "Company", "text"],
  ["role", "Role", "text"],
  ["location", "Location", "text"],
  ["jobUrl", "Job Link", "url"],
  ["deadline", "Application Deadline", "date"],
] as const;

// Shared input styles
const input = "mt-1 block w-full rounded-lg border border-slate-300 p-2.5";

export default function JobForm({ job, onSave, onClose, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Open the modal when the component appears
  useEffect(() => {
    const modal = dialog.current;

    modal?.showModal();

    return () => modal?.close();
  }, []);

  // Handle saving and deleting
  async function run(action: () => void | Promise<void>) {
    setBusy(true);
    setError("");

    try {
      await action();
    } catch {
      setError("Could not save changes. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // Handle form submission
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const data = new FormData(e.currentTarget);

    const read = (name: string) => String(data.get(name) ?? "").trim();

    // Required field validation
    if (!read("company") || !read("role")) {
      setError("Company and role are required.");
      return;
    }

    void run(() =>
      onSave({
        id: job?.id ?? 0,
        company: read("company"),
        role: read("role"),
        location: read("location"),
        jobUrl: read("jobUrl"),
        deadline: read("deadline"),
        notes: read("notes"),
      }),
    );
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="job-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!busy) onClose();
      }}
      className="m-auto max-h-[90vh] w-11/12 max-w-lg overflow-y-auto rounded-xl bg-white p-6 text-slate-800 shadow-xl backdrop:bg-black/30 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="space-y-4 text-sm">
          {/* Modal header */}

          <div className="flex items-center justify-between">
            <h2 id="job-title" className="text-2xl font-semibold">
              {job ? "Edit Job" : "Add Job"}
            </h2>

            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="text-2xl"
            >
              ×
            </button>
          </div>

          {/* Form fields */}

          {fields.map(([name, label, type]) => {
            const required = name === "company" || name === "role";

            return (
              <label key={name} className="block">
                {label}
                {required && " *"}

                <input
                  className={input}
                  name={name}
                  type={type}
                  required={required}
                  pattern={type === "url" ? "https?://.*" : undefined}
                  defaultValue={job?.[name] ?? ""}
                />
              </label>
            );
          })}

          {/* Notes */}

          <label className="block">
            Notes
            <textarea
              name="notes"
              rows={3}
              className={input}
              defaultValue={job?.notes ?? ""}
            />
          </label>

          {/* Error message */}

          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}

          {/* Form actions */}

          <div className="flex items-center gap-4">
            {job && onDelete && (
              <button
                type="button"
                className="text-red-700"
                onClick={() => void run(() => onDelete(job.id))}
              >
                Delete
              </button>
            )}

            <button type="button" className="ml-auto" onClick={onClose}>
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
