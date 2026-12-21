"use client";

import { isAxiosError } from "axios";
import { ArrowRight, ArrowUpRight, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import JobForm, { type Job } from "@/components/jobs/JobForm";
import api from "@/lib/api";

// ==================== API Types ====================

type ApplicationStatus = {
  id: number;
  name: string;
  group: string;
  code: string | null;
};

type ApplicationResponse = {
  id: number;
  company: string;
  role: string;
  job_url: string | null;
  deadline: string | null;
  notes: string | null;
  status: ApplicationStatus;
  applied_date: string | null;
  completed_date: string | null;
};

// ==================== Date Helpers ====================

function getDate(offset: number) {
  const date = new Date();

  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

// ==================== API Helpers ====================

// Convert backend data into frontend Job objects
function convertToJob(application: ApplicationResponse): Job {
  return {
    id: application.id,
    company: application.company,
    role: application.role,
    location: "",
    jobUrl: application.job_url ?? "",
    deadline: application.deadline ?? "",
    notes: application.notes ?? "",
  };
}

// Convert frontend Job objects into backend data
function convertToPayload(job: Job) {
  return {
    company: job.company.trim(),
    role: job.role.trim(),
    job_url: job.jobUrl.trim(),
    deadline: job.deadline || null,
    notes: job.notes.trim(),
  };
}

// Include Django session cookies and CSRF token
function getRequestConfig() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("csrftoken="));

  const csrfToken = cookie
    ? decodeURIComponent(cookie.slice("csrftoken=".length))
    : "";

  return {
    withCredentials: true,
    headers: csrfToken
      ? {
          "X-CSRFToken": csrfToken,
        }
      : {},
  };
}

// Only allow HTTP and HTTPS job links
function isValidJobUrl(url: string) {
  try {
    const parsedUrl = new URL(url);

    return parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:";
  } catch {
    return false;
  }
}

// Return a readable API error message
function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    if (error.response.status === 403) {
      return "Please check your login session and CSRF settings.";
    }

    if (error.response.status === 401) {
      return "Please sign in to access your saved jobs.";
    }

    if (error.response.status === 404) {
      return "This job could not be found.";
    }

    if (error.response.status === 400) {
      return "Please check the information you entered.";
    }
  }

  return "Something went wrong. Please try again.";
}

// ==================== Saved Jobs Page ====================

export default function SavedJobsPage() {
  // ==================== State Management ====================

  const [savedJobs, setSavedJobs] = useState<Job[]>([]);

  const [search, setSearch] = useState("");

  const [activeTab, setActiveTab] = useState("all");

  const [sort, setSort] = useState("newest");

  const [showModal, setShowModal] = useState(false);

  const [selectedJob, setSelectedJob] = useState<Job | undefined>(undefined);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [actionError, setActionError] = useState("");

  const [applyingId, setApplyingId] = useState<number | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  // ==================== Fetch Saved Jobs ====================

  useEffect(() => {
    const controller = new AbortController();

    async function fetchSavedJobs() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<ApplicationResponse[]>(
          "/applications/",
          {
            withCredentials: true,
            signal: controller.signal,
          },
        );

        const jobs = response.data
          .filter((application) => application.status.group === "wishlist")
          .map(convertToJob);

        setSavedJobs(jobs);
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Failed to fetch saved jobs:", error);

        setError(getErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchSavedJobs();

    return () => controller.abort();
  }, [retryCount]);

  // ==================== Date Information ====================

  const today = getDate(0);

  const nextWeek = getDate(7);

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  // ==================== Filter Jobs ====================

  const closingSoonJobs = savedJobs.filter(
    (job) => job.deadline && job.deadline >= today && job.deadline < nextWeek,
  );

  const deadlineToday = savedJobs.filter(
    (job) => job.deadline === today,
  ).length;

  const filteredJobs = activeTab === "closing" ? closingSoonJobs : savedJobs;

  // ==================== Search and Sort ====================

  const displayedJobs = filteredJobs
    .filter(
      (job) =>
        job.company.toLowerCase().includes(search.trim().toLowerCase()) ||
        job.role.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => {
      if (sort === "oldest") {
        return a.id - b.id;
      }

      if (sort === "deadline") {
        return (a.deadline || "9999").localeCompare(b.deadline || "9999");
      }

      if (sort === "company") {
        return a.company.localeCompare(b.company);
      }

      return b.id - a.id;
    });

  // ==================== Open Add Job Form ====================

  function handleAddJob() {
    setSelectedJob(undefined);
    setShowModal(true);
    setMessage("");
    setActionError("");
  }

  // ==================== Open Edit Job Form ====================

  function handleEditJob(job: Job) {
    setSelectedJob(job);
    setShowModal(true);
    setMessage("");
    setActionError("");
  }

  // ==================== Add and Edit Jobs ====================

  async function handleSaveJob(job: Job) {
    try {
      setMessage("");
      setActionError("");

      const payload = convertToPayload(job);

      if (job.id === 0) {
        // Create a new job in the database
        const response = await api.post<ApplicationResponse>(
          "/applications/",
          payload,
          getRequestConfig(),
        );

        const newJob = convertToJob(response.data);

        setSavedJobs((previousJobs) => [newJob, ...previousJobs]);

        setMessage("Job added successfully.");

        setSearch("");
        setActiveTab("all");
        setSort("newest");
      } else {
        // Update an existing job in the database
        const response = await api.patch<ApplicationResponse>(
          `/applications/${job.id}/`,
          payload,
          getRequestConfig(),
        );

        const updatedJob = convertToJob(response.data);

        setSavedJobs((previousJobs) =>
          previousJobs.map((item) =>
            item.id === updatedJob.id ? updatedJob : item,
          ),
        );

        setMessage("Job updated successfully.");
      }

      setShowModal(false);
      setSelectedJob(undefined);
    } catch (error) {
      console.error("Failed to save job:", error);

      setActionError(getErrorMessage(error));

      throw error;
    }
  }

  // ==================== Delete Job ====================

  async function handleDeleteJob(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this job?",
    );

    if (!confirmed) return;

    try {
      setMessage("");
      setActionError("");

      await api.delete(`/applications/${id}/`, getRequestConfig());

      setSavedJobs((previousJobs) =>
        previousJobs.filter((job) => job.id !== id),
      );

      setShowModal(false);
      setSelectedJob(undefined);

      setMessage("Job removed successfully.");
    } catch (error) {
      console.error("Failed to delete job:", error);

      setActionError(getErrorMessage(error));

      throw error;
    }
  }

  // ==================== Mark Applied ====================

  async function handleMarkApplied(job: Job) {
    if (applyingId !== null) return;

    try {
      setApplyingId(job.id);
      setMessage("");
      setActionError("");

      // Fetch available application statuses
      const response = await api.get<ApplicationStatus[]>(
        "/application-statuses/",
        {
          withCredentials: true,
        },
      );

      // Find the built-in Awaiting Response status
      const appliedStatus = response.data.find(
        (status) =>
          status.group === "applications" &&
          status.code === "awaiting_response",
      );

      if (!appliedStatus) {
        setActionError("The application status could not be found.");
        return;
      }

      // Update the existing database record
      await api.post<ApplicationResponse>(
        `/applications/${job.id}/set-status/`,
        {
          status_id: appliedStatus.id,
        },
        getRequestConfig(),
      );

      // Remove the job from the Saved Jobs list
      setSavedJobs((previousJobs) =>
        previousJobs.filter((item) => item.id !== job.id),
      );

      setMessage(`${job.company} marked as applied.`);
    } catch (error) {
      console.error("Failed to update application status:", error);

      setActionError(getErrorMessage(error));
    } finally {
      setApplyingId(null);
    }
  }

  // ==================== Loading State ====================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f9fb]">
        <p className="text-slate-500" role="status">
          Loading saved jobs...
        </p>
      </div>
    );
  }

  // ==================== Error State ====================

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f7f9fb] px-6">
        <h1 className="text-2xl font-semibold text-slate-800">
          Unable to load saved jobs
        </h1>

        <p className="text-center text-slate-500" role="alert">
          {error}
        </p>

        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="rounded-lg bg-slate-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Try again
        </button>
      </div>
    );
  }

  // ==================== Page Layout ====================

  return (
    <div
      className="min-h-screen bg-[#f7f9fb] px-4 py-6 text-slate-800 md:px-8 md:py-10"
      style={{ fontFamily: "Inter, Arial, sans-serif" }}
    >
      {/* ==================== Header ==================== */}

      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-800">
            Saved Jobs
          </h1>

          <p className="mt-2 text-base text-slate-500">
            Your next opportunity starts here.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <span className="hidden text-sm uppercase text-slate-500 sm:block">
            {currentMonth}
          </span>

          <button
            type="button"
            onClick={handleAddJob}
            className="flex items-center gap-2 rounded-lg bg-slate-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <Plus size={17} />
            Add Job
          </button>
        </div>
      </div>

      {/* ==================== Toolbar ==================== */}

      <div className="mt-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        {/* Filter tabs */}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`rounded-lg border px-6 py-3 text-sm font-medium transition md:px-10 ${
              activeTab === "all"
                ? "border-slate-200 bg-white text-slate-800"
                : "border-transparent text-slate-500 hover:bg-slate-100"
            }`}
          >
            All saved
            <span className="ml-2">{savedJobs.length}</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "closing"}
            onClick={() => setActiveTab("closing")}
            className={`rounded-lg border px-6 py-3 text-sm font-medium transition md:px-10 ${
              activeTab === "closing"
                ? "border-slate-200 bg-white text-slate-800"
                : "border-transparent text-slate-500 hover:bg-slate-100"
            }`}
          >
            Closing soon
            <span className="ml-2">{closingSoonJobs.length}</span>
          </button>
        </div>

        {/* Search and sorting */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search company or role"
              placeholder="Search company or role"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-500 focus:border-slate-400"
            />
          </div>

          <select
            aria-label="Sort jobs"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-slate-400"
          >
            <option value="newest">Newest first</option>

            <option value="oldest">Oldest first</option>

            <option value="deadline">Deadline first</option>

            <option value="company">Company A–Z</option>
          </select>
        </div>
      </div>

      {/* ==================== Success Message ==================== */}

      {message && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-800"
        >
          <span>{message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ==================== Action Error ==================== */}

      {actionError && (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700"
        >
          <span>{actionError}</span>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setActionError("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ==================== Saved Jobs Table ==================== */}

      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="w-[27%] py-4 pr-4 font-normal">
                  Company / role
                </th>

                <th className="w-[20%] py-4 pr-4 font-normal">Location</th>

                <th className="w-[13%] py-4 pr-4 font-normal">Deadline</th>

                <th className="w-[14%] py-4 pr-4 font-normal">Job posting</th>

                <th className="py-4 font-normal">Actions</th>
              </tr>
            </thead>

            <tbody>
              {displayedJobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-slate-200 transition last:border-b-0 hover:bg-slate-50"
                >
                  {/* Company and role */}

                  <td className="py-4 pr-4">
                    <p className="font-medium text-slate-800">{job.company}</p>

                    <p className="mt-1 text-sm text-slate-500">{job.role}</p>
                  </td>

                  {/* Location */}

                  <td className="py-4 pr-4 text-sm text-slate-500">
                    {job.location || "—"}
                  </td>

                  {/* Deadline */}

                  <td
                    className={`whitespace-nowrap py-4 pr-4 text-sm ${
                      job.deadline && job.deadline <= today
                        ? "text-red-500"
                        : "text-slate-800"
                    }`}
                  >
                    {formatDate(job.deadline)}
                  </td>

                  {/* External job link */}

                  <td className="py-4 pr-4">
                    {job.jobUrl && isValidJobUrl(job.jobUrl) ? (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-slate-700 hover:underline"
                      >
                        View posting
                        <ArrowUpRight size={16} />
                      </a>
                    ) : (
                      <span className="text-sm text-slate-400">—</span>
                    )}
                  </td>

                  {/* Job actions */}

                  <td className="py-4">
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={() => handleEditJob(job)}
                        disabled={applyingId === job.id}
                        className="text-sm text-slate-500 transition hover:text-slate-900 disabled:opacity-50"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleMarkApplied(job)}
                        disabled={applyingId !== null}
                        className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-slate-700 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {applyingId === job.id ? "Updating..." : "Mark applied"}

                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ==================== Empty State ==================== */}

        {displayedJobs.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <h2 className="text-lg font-medium text-slate-800">
              {savedJobs.length === 0
                ? "No saved jobs yet"
                : "No matching jobs found"}
            </h2>

            <p className="text-sm text-slate-500">
              {savedJobs.length === 0
                ? "Save a job to start tracking your opportunities."
                : "Try a different search or filter."}
            </p>

            {savedJobs.length === 0 ? (
              <button
                type="button"
                onClick={handleAddJob}
                className="mt-2 flex items-center gap-2 rounded-lg bg-slate-700 px-5 py-3 text-sm text-white hover:bg-slate-800"
              >
                <Plus size={16} />
                Add Job
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveTab("all");
                }}
                className="mt-2 text-sm font-medium text-slate-700 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* ==================== Table Footer ==================== */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
          <span>
            Showing {displayedJobs.length} of {savedJobs.length} saved jobs
          </span>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            disabled={applyingId !== null}
            className="transition hover:text-slate-800 hover:underline disabled:opacity-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* ==================== Bottom Information Card ==================== */}

      <div className="mt-6 flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            A small next step can change everything.
          </h2>

          <p className="mt-2 text-base text-slate-500">
            Save a role today. Mark it applied when you’re ready — it moves
            straight into Applications.
          </p>
        </div>

        <p className="whitespace-nowrap text-sm font-medium text-slate-700">
          {deadlineToday} deadline{deadlineToday === 1 ? "" : "s"} today
        </p>
      </div>

      {/* ==================== Shared Job Form ==================== */}

      {showModal && (
        <JobForm
          job={selectedJob}
          onSave={handleSaveJob}
          onClose={() => {
            setShowModal(false);
            setSelectedJob(undefined);
          }}
          onDelete={handleDeleteJob}
        />
      )}
    </div>
  );
}
