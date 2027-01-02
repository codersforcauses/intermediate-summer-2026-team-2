"use client";

import axios from "axios";
import { Trash2, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import api from "@/lib/api";

export type CalendarEvent = {
  id: number;
  title: string;
  event_type: string;
  date: string;
  time: string | null;
  all_day: boolean;
  application: number | null;
};

export type Application = {
  id: number;
  company: string;
  role: string;
};

type EventFormProps = {
  event?: CalendarEvent;
  selectedDate: string;
  applications: Application[];
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete: (id: number) => void;
};

const eventTypes = [
  {
    value: "interview",
    label: "Interview",
  },
  {
    value: "deadline",
    label: "Deadline",
  },
  {
    value: "follow_up",
    label: "Reminder",
  },
];

const inputStyle =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100";

const selectStyle = `${inputStyle} h-12 cursor-pointer`;

const labelStyle = "mb-2 block text-sm font-medium text-slate-700";

// Read the Django CSRF token.
function getCSRFToken(): string {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("csrftoken="));

  return cookie ? decodeURIComponent(cookie.slice("csrftoken=".length)) : "";
}

// Convert API errors into readable messages.
function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    if (error.response.status === 401 || error.response.status === 403) {
      return "Your session or security token may have expired. Please sign in again.";
    }

    if (error.response.status === 404) {
      return "This event could not be found.";
    }

    const data = error.response.data;

    if (data && typeof data === "object") {
      const messages = Object.values(data)
        .flat()
        .filter((message) => typeof message === "string");

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }
  }

  return "Unable to complete this action. Please try again.";
}

export default function EventForm({
  event,
  selectedDate,
  applications,
  onClose,
  onSave,
  onDelete,
}: EventFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isEditing = Boolean(event);

  const [title, setTitle] = useState(event?.title ?? "");

  const [eventType, setEventType] = useState(event?.event_type ?? "follow_up");

  const [date, setDate] = useState(event?.date ?? selectedDate);

  const [time, setTime] = useState(event?.time?.slice(0, 5) ?? "");

  const [allDay, setAllDay] = useState(event?.all_day ?? false);

  const [applicationId, setApplicationId] = useState(
    event?.application?.toString() ?? "",
  );

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const busy = saving || deleting;

  // Open the modal when the component is mounted.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  // Create or update an event.
  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();

    if (busy) return;

    setError("");

    if (!title.trim()) {
      setError("Please enter an event title.");
      return;
    }

    if (!date) {
      setError("Please select a date.");
      return;
    }

    if (!allDay && !time) {
      setError("Please select a time or enable All day.");
      return;
    }

    const csrfToken = getCSRFToken();

    if (!csrfToken) {
      setError(
        "Security token is missing. Please sign in to Django and refresh the page.",
      );
      return;
    }

    const payload = {
      title: title.trim(),
      event_type: eventType,
      date,
      time: allDay ? null : time,
      all_day: allDay,
      application: applicationId ? Number(applicationId) : null,
    };

    const config = {
      withCredentials: true,
      headers: {
        "X-CSRFToken": csrfToken,
      },
    };

    try {
      setSaving(true);

      if (event) {
        const response = await api.patch<CalendarEvent>(
          `/events/${event.id}/`,
          payload,
          config,
        );

        onSave(response.data);
      } else {
        const response = await api.post<CalendarEvent>(
          "/events/",
          payload,
          config,
        );

        onSave(response.data);
      }
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // Delete an existing event.
  async function handleDelete() {
    if (!event || busy) return;

    setError("");

    const csrfToken = getCSRFToken();

    if (!csrfToken) {
      setError("Security token is missing. Please sign in again.");
      return;
    }

    try {
      setDeleting(true);

      await api.delete(`/events/${event.id}/`, {
        withCredentials: true,
        headers: {
          "X-CSRFToken": csrfToken,
        },
      });

      onDelete(event.id);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-form-title"
      onCancel={(e) => {
        e.preventDefault();

        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="p-5 sm:p-7">
        {/* Modal header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="event-form-title"
              className="text-xl font-semibold text-slate-800"
            >
              {isEditing ? "Edit event" : "Add event"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {isEditing
                ? "Update your event details."
                : "Schedule an interview, deadline or reminder."}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close event form"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            {/* Event title */}
            <div>
              <label htmlFor="event-title" className={labelStyle}>
                Event title
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="event-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Google Technical Interview"
                maxLength={200}
                required
                className={inputStyle}
              />
            </div>

            {/* Event type */}
            <div>
              <label htmlFor="event-type" className={labelStyle}>
                Event type
                <span className="ml-1 text-red-500">*</span>
              </label>

              <select
                id="event-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className={selectStyle}
              >
                {eventTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date and time */}
            <div
              className={
                allDay
                  ? "grid grid-cols-1"
                  : "grid grid-cols-1 gap-4 sm:grid-cols-2"
              }
            >
              <div className="min-w-0">
                <label htmlFor="event-date" className={labelStyle}>
                  Date
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  id="event-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className={inputStyle}
                />
              </div>

              {!allDay && (
                <div className="min-w-0">
                  <label htmlFor="event-time" className={labelStyle}>
                    Time
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    id="event-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className={inputStyle}
                  />
                </div>
              )}
            </div>

            {/* All-day event */}
            <div className="flex items-center gap-3">
              <input
                id="event-all-day"
                type="checkbox"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-slate-700"
              />

              <label
                htmlFor="event-all-day"
                className="cursor-pointer text-sm text-slate-700"
              >
                All day
              </label>
            </div>

            {/* Linked application */}
            <div>
              <label htmlFor="event-application" className={labelStyle}>
                Linked application
              </label>

              <select
                id="event-application"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                className={selectStyle}
              >
                <option value="">No linked application</option>

                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    {application.company} — {application.role}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Optionally link this event to a tracked job.
              </p>
            </div>

            {/* Delete confirmation */}
            {confirmDelete && event && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                  Delete this event?
                </p>

                <p className="mt-1 text-sm text-red-600">
                  This action cannot be undone.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700"
                  >
                    Keep event
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
                  >
                    {deleting ? "Deleting..." : "Delete event"}
                  </button>
                </div>
              </div>
            )}

            {/* Form actions */}
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              {isEditing && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="ml-auto rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={confirmDelete || busy}
                className="rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : isEditing
                    ? "Save changes"
                    : "Add event"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </dialog>
  );
}
