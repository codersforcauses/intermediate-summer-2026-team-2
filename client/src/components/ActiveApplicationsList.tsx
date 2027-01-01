"use client";

import { useEffect, useState } from "react";

import api from "@/lib/api";

import { formatDate } from "../lib/data";
import DaysSinceApplied from "./DaysSinceApplied";

type Application = {
  id: number;
  company: string;
  role: string;
  applied_date: string | null;
  status: {
    name: string;
    group: string;
  };
};

export default function ActiveApplicationsList() {
  const [jobs, setJobs] = useState<Application[] | null>(null);
  const [error, setError] = useState("");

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
          <span className="status-pill">{job.status.name}</span>
        </div>
      ))}
    </section>
  );
}
