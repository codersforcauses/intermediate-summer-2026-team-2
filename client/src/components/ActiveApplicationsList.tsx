"use client";

import { useEffect, useState } from "react";

import api from "@/lib/api";

import { formatDate } from "../lib/data";
import DaysSinceApplied from "./DaysSinceApplied";

type ApplicationStatus = {
  id: number;
  name: string;
  group: string;
};

type Application = {
  id: number;
  company: string;
  role: string;
  applied_date: string | null;
  status: ApplicationStatus;
};

export default function ActiveApplicationsList() {
  const [jobs, setJobs] = useState<Application[] | null>(null);
  const [error, setError] = useState("");
  const [statuses, setStatuses] = useState<ApplicationStatus[]>([]);
  const [statusError, setStatusError] = useState(false);

  const [savingId, setSavingId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState("");

  async function updateStatus(jobId: number, statusId: number) {
    setSavingId(jobId);
    setSaveError("");

    try {
      const { data } = await api.post<Application>(
        `/applications/${jobId}/set-status/`,
        { status_id: statusId },
        {
          withCredentials: true,
          withXSRFToken: true,
          xsrfCookieName: "csrftoken",
          xsrfHeaderName: "X-CSRFToken",
        },
      );

      setJobs((current) => {
        if (current === null) return null;

        return current
          .map((job) => (job.id === jobId ? data : job))
          .filter((job) => job.status.group === "applications");
      });
    } catch (err) {
      console.error(err);
      setSaveError("Could not save the status. Please try again.");
    } finally {
      setSavingId(null);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadStatuses() {
      try {
        const { data } = await api.get<ApplicationStatus[]>(
          "/application-statuses/",
          {
            withCredentials: true,
            signal: controller.signal,
          },
        );

        setStatuses(
          data.filter(
            (status) =>
              status.group === "applications" || status.group === "completed",
          ),
        );
      } catch {
        if (!controller.signal.aborted) setStatusError(true);
      }
    }

    void loadStatuses();
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      try {
        const response = await api.get<Application[]>("/applications/", {
          withCredentials: true,
          signal: controller.signal,
        });

        const activeJobs = response.data.filter(
          (job) => job.status.group === "applications",
        );

        setJobs(activeJobs);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setError("Unable to load applications. Please try again.");
      }
    }

    void loadJobs();
    return () => controller.abort();
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (jobs === null) return <p role="status">Loading applications…</p>;
  if (jobs.length === 0) return <p>No active applications yet.</p>;

  return (
    <section className="panel">
      {saveError && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {saveError}
        </p>
      )}
      {savingId !== null && <p role="status">Saving…</p>}
      {jobs.map((job) => (
        <div className="job-row" key={job.id}>
          <div className="job-info">
            <p className="job-name">
              {job.company} / {job.role}
            </p>
            <p className="job-meta">
              {job.applied_date ? (
                <>
                  Applied {formatDate(job.applied_date)}
                  <DaysSinceApplied date={job.applied_date} />
                </>
              ) : (
                "Application date unavailable"
              )}
            </p>
          </div>
          {statuses.length > 0 ? (
            <select
              aria-label={`Update status for ${job.company} ${job.role}`}
              className="max-w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
              value={job.status.id}
              disabled={savingId !== null}
              onChange={(event) =>
                void updateStatus(job.id, Number(event.target.value))
              }
            >
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="status-pill">
              {statusError ? "Could not load statuses" : job.status.name}
            </span>
          )}
        </div>
      ))}
    </section>
  );
}
