"use client";

import { ArrowRight, ArrowUpRight, Plus, Search, X } from "lucide-react";
import { useState } from "react";

// Job data type
type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  deadline: string;
  jobUrl: string;
  notes: string;
};

// Generate dates relative to today
function getDate(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Mock job data
function createMockJobs(): Job[] {
  return [
    {
      id: 8,
      company: "Linear",
      role: "Senior Product Designer",
      location: "San Francisco · Remote",
      deadline: getDate(8),
      jobUrl: "https://linear.app/careers",
      notes: "",
    },
    {
      id: 7,
      company: "Notion",
      role: "Product Designer",
      location: "New York · Hybrid",
      deadline: getDate(10),
      jobUrl: "https://www.notion.com/careers",
      notes: "",
    },
    {
      id: 6,
      company: "Ramp",
      role: "Product Designer",
      location: "New York · On-site",
      deadline: getDate(0),
      jobUrl: "https://ramp.com/careers",
      notes: "",
    },
    {
      id: 5,
      company: "Atlassian",
      role: "Senior UX Designer",
      location: "Austin · Remote",
      deadline: getDate(12),
      jobUrl: "https://www.atlassian.com/company/careers",
      notes: "",
    },
    {
      id: 4,
      company: "Loom",
      role: "Product Designer",
      location: "San Francisco · Remote",
      deadline: getDate(14),
      jobUrl: "https://www.loom.com/careers",
      notes: "",
    },
    {
      id: 3,
      company: "Miro",
      role: "Interaction Designer",
      location: "Amsterdam · Hybrid",
      deadline: getDate(16),
      jobUrl: "https://miro.com/careers",
      notes: "",
    },
    {
      id: 2,
      company: "Canva",
      role: "Product Designer",
      location: "Sydney · Remote",
      deadline: getDate(18),
      jobUrl: "https://www.lifeatcanva.com",
      notes: "",
    },
    {
      id: 1,
      company: "Airbnb",
      role: "Experience Designer",
      location: "San Francisco · Hybrid",
      deadline: getDate(20),
      jobUrl: "https://careers.airbnb.com",
      notes: "",
    },
  ];
}

// Empty form data
const emptyJob: Job = {
  id: 0,
  company: "",
  role: "",
  location: "",
  deadline: "",
  jobUrl: "",
  notes: "",
};

export default function SavedJobsPage() {
  // State management
  const [savedJobs, setSavedJobs] = useState<Job[]>(createMockJobs);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [sort, setSort] = useState("newest");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<Job>(emptyJob);
  const [message, setMessage] = useState("");

  // Current date
  const today = getDate(0);
  const nextWeek = getDate(7);

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

  // Closing soon jobs
  const closingSoonJobs = savedJobs.filter(
    (job) => job.deadline && job.deadline >= today && job.deadline < nextWeek,
  );

  // Today's deadlines
  const deadlineToday = savedJobs.filter(
    (job) => job.deadline === today,
  ).length;

  // Filter jobs
  const filteredJobs = activeTab === "closing" ? closingSoonJobs : savedJobs;

  // Search and sort jobs
  const displayedJobs = filteredJobs
    .filter(
      (job) =>
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.role.toLowerCase().includes(search.toLowerCase()),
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

  // Open Add Job modal
  function handleAddJob() {
    setFormData(emptyJob);
    setShowModal(true);
    setMessage("");
  }

  // Open Edit Job modal
  function handleEditJob(job: Job) {
    setFormData(job);
    setShowModal(true);
    setMessage("");
  }

  // Save a new or edited job
  function handleSaveJob(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.company.trim() || !formData.role.trim()) {
      window.alert("Please enter a company and role.");
      return;
    }

    if (formData.id === 0) {
      const newJob = {
        ...formData,
        id: Date.now(),
      };

      setSavedJobs([newJob, ...savedJobs]);
      setMessage("Job added successfully.");
      setSearch("");
      setActiveTab("all");
      setSort("newest");
    } else {
      setSavedJobs(
        savedJobs.map((job) => (job.id === formData.id ? formData : job)),
      );

      setMessage("Job updated successfully.");
    }

    setShowModal(false);
  }

  // Delete a saved job
  function handleDeleteJob(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this job?",
    );

    if (!confirmed) return;

    setSavedJobs(savedJobs.filter((job) => job.id !== id));
    setShowModal(false);
    setMessage("Job removed successfully.");
  }

  // Mark a job as applied (frontend demo)
  function handleMarkApplied(job: Job) {
    setSavedJobs(savedJobs.filter((item) => item.id !== job.id));

    setMessage(`${job.company} marked as applied.`);
  }

  // Format date
  function formatDate(date: string) {
    if (!date) return "—";

    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  }

  // Reusable input styles
  const inputStyle =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

  return (
    <div
      className="min-h-screen bg-[#f7f9fb] px-4 py-6 text-slate-800 md:px-8 md:py-10"
      style={{ fontFamily: "Inter, Arial, sans-serif" }}
    >
      {/* ==================== Header ==================== */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-800">Saved Jobs</h1>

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
            className="flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            <Plus size={16} />
            Add Job
          </button>
        </div>
      </div>

      {/* ==================== Toolbar ==================== */}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        {/* Filter tabs */}

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            aria-pressed={activeTab === "all"}
            className={`flex-1 whitespace-nowrap rounded-lg px-5 py-3 text-sm font-medium transition-colors sm:min-w-40 ${
              activeTab === "all"
                ? "border border-slate-200 bg-white text-slate-800"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            All saved
            <span className="ml-2">{savedJobs.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("closing")}
            aria-pressed={activeTab === "closing"}
            className={`flex-1 whitespace-nowrap rounded-lg px-5 py-3 text-sm font-medium transition-colors sm:min-w-40 ${
              activeTab === "closing"
                ? "border border-slate-200 bg-white text-slate-800"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            Closing soon
            <span className="ml-2">{closingSoonJobs.length}</span>
          </button>
        </div>

        {/* Search and sorting */}

        <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search company or role"
              placeholder="Search company or role"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none placeholder:text-slate-500 focus:border-slate-500 sm:w-72"
            />
          </div>

          <select
            aria-label="Sort jobs"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="deadline">Deadline first</option>
            <option value="company">Company A–Z</option>
          </select>
        </div>
      </div>

      {/* ==================== Feedback ==================== */}

      {message && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ==================== Job Table ==================== */}

      <div className="mt-8 rounded-lg border border-slate-200 bg-white px-4 py-6 md:px-6">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="py-4 font-normal">Company / role</th>

                <th className="py-4 font-normal">Location</th>

                <th className="py-4 font-normal">Deadline</th>

                <th className="py-4 font-normal">Job posting</th>

                <th className="py-4 font-normal">Actions</th>
              </tr>
            </thead>

            <tbody>
              {displayedJobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-slate-200 transition-colors last:border-0 hover:bg-slate-50"
                >
                  {/* Company and role */}

                  <td className="py-3 pr-4">
                    <p className="text-base font-medium text-slate-800">
                      {job.company}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">{job.role}</p>
                  </td>

                  {/* Location */}

                  <td className="py-3 pr-4 text-sm text-slate-500">
                    {job.location || "—"}
                  </td>

                  {/* Deadline */}

                  <td
                    className={`py-3 pr-4 text-sm ${
                      job.deadline && job.deadline <= today
                        ? "text-red-600"
                        : "text-slate-800"
                    }`}
                  >
                    {formatDate(job.deadline)}
                  </td>

                  {/* Job posting */}

                  <td className="py-3 pr-4">
                    {/^https?:\/\//i.test(job.jobUrl) ? (
                      <a
                        href={job.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-slate-700 hover:underline"
                      >
                        View posting
                        <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>

                  {/* Actions */}

                  <td className="py-3">
                    <div className="flex items-center gap-6">
                      <button
                        type="button"
                        onClick={() => handleEditJob(job)}
                        className="text-sm text-slate-500 hover:text-slate-900 hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMarkApplied(job)}
                        className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-slate-700 hover:underline"
                      >
                        Mark applied
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty state */}

        {displayedJobs.length === 0 && (
          <div className="py-16 text-center text-slate-500">
            {savedJobs.length === 0
              ? "No saved jobs yet. Add your first job."
              : "No jobs match your search or filters."}
          </div>
        )}

        {/* Table footer */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <p>
            Showing {displayedJobs.length} of {savedJobs.length} saved jobs
          </p>

          <p>Updated just now</p>
        </div>
      </div>

      {/* ==================== Bottom Banner ==================== */}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-6">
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

      {/* ==================== Add / Edit Job Modal ==================== */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-form-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 id="job-form-title" className="text-2xl font-semibold">
                {formData.id === 0 ? "Add Job" : "Edit Job"}
              </h2>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowModal(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-5">
              <div>
                <label
                  htmlFor="company"
                  className="mb-2 block text-sm font-medium"
                >
                  Company *
                </label>

                <input
                  id="company"
                  type="text"
                  required
                  placeholder="Enter company name"
                  value={formData.company}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      company: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="role"
                  className="mb-2 block text-sm font-medium"
                >
                  Role *
                </label>

                <input
                  id="role"
                  type="text"
                  required
                  placeholder="Enter job title"
                  value={formData.role}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      role: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="mb-2 block text-sm font-medium"
                >
                  Location
                </label>

                <input
                  id="location"
                  type="text"
                  placeholder="Perth · Hybrid"
                  value={formData.location}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      location: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="jobUrl"
                  className="mb-2 block text-sm font-medium"
                >
                  Job Link
                </label>

                <input
                  id="jobUrl"
                  type="url"
                  pattern="https?://.*"
                  placeholder="https://example.com"
                  value={formData.jobUrl}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      jobUrl: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="deadline"
                  className="mb-2 block text-sm font-medium"
                >
                  Application Deadline
                </label>

                <input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      deadline: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-medium"
                >
                  Notes
                </label>

                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Add any notes..."
                  value={formData.notes}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      notes: event.target.value,
                    })
                  }
                  className={inputStyle}
                />
              </div>

              {/* Form buttons */}

              <div className="flex items-center justify-between gap-3 pt-2">
                <div>
                  {formData.id !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(formData.id)}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-slate-700 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
