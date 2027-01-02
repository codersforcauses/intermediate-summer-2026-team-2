import {
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  CircleCheck,
  ExternalLink,
  Home,
  Plus,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import {
  type Board,
  boardFor,
  formatDate,
  type Job,
  type Page,
  seedEvents,
  seedJobs,
} from "../lib/data";
import Brand from "./Brand";
import CalendarPanel from "./CalendarPanel";
import EventCalendar from "./EventCalendar";

interface DashboardProps {
  page?: Page;
  preview?: boolean;
}

const navigation = [
  {
    key: "saved-jobs",
    label: "Saved Jobs",
    href: "/saved-jobs",
    icon: Bookmark,
  },
  {
    key: "applications",
    label: "Applications",
    href: "/applications",
    icon: BriefcaseBusiness,
  },
  {
    key: "completed",
    label: "Completed",
    href: "/completed",
    icon: CircleCheck,
  },
  {
    key: "calendar",
    label: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
  },
] as const;

const boards: {
  key: Board;
  title: string;
  countLabel: string;
}[] = [
  {
    key: "saved-jobs",
    title: "Saved Jobs",
    countLabel: "saved",
  },
  {
    key: "applications",
    title: "Applications",
    countLabel: "in progress",
  },
  {
    key: "completed",
    title: "Completed",
    countLabel: "finished",
  },
];

const pageTitles: Record<Page, string> = {
  dashboard: "Dashboard",
  "saved-jobs": "Saved Jobs",
  applications: "Applications",
  completed: "Completed",
  calendar: "Calendar",
};

const pageDescriptions: Record<Page, string> = {
  dashboard: "A little structure. A lot more possibility.",
  "saved-jobs": "Keep your next opportunity in sight.",
  applications: "Track applications in progress.",
  completed: "Review your application outcomes.",
  calendar: "Keep track of interviews, deadlines and reminders.",
};

/* ---------------------------------
   Sidebar
---------------------------------- */

function Sidebar({ page, preview }: { page: Page; preview: boolean }) {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* Home / Logo */}
      <div className="sidebar-brand">
        {preview ? (
          <Brand compact />
        ) : (
          <Link href="/dashboard" aria-label="Home" title="Home">
            <Brand compact />
          </Link>
        )}
      </div>

      {/* Navigation icons */}
      <nav className="sidebar-nav">
        {navigation.map((item) => {
          const Icon = item.icon;

          const className = "nav-item " + (page === item.key ? "active" : "");

          if (preview) {
            return (
              <span key={item.key} className={className}>
                <Icon size={19} />
              </span>
            );
          }

          return (
            <Link
              key={item.key}
              href={item.href}
              className={className}
              title={item.label}
              aria-label={item.label}
              aria-current={page === item.key ? "page" : undefined}
            >
              <Icon size={19} />
            </Link>
          );
        })}
      </nav>

      {/* Profile placeholder */}
      <div className="sidebar-bottom">
        <div className="avatar" title="Profile">
          <UserRound size={18} />
        </div>
      </div>
    </aside>
  );
}

/* ---------------------------------
   Job Row
---------------------------------- */

function JobRow({ job }: { job: Job }) {
  const isSaved = job.status === "Saved";

  const isCompleted = boardFor(job.status) === "completed";

  const secondaryText = isSaved
    ? [job.location, job.workStyle].filter(Boolean).join(" · ")
    : isCompleted
      ? `Completed ${formatDate(job.completed)}`
      : `Applied ${formatDate(job.applied)}`;

  const statusClass = job.status.toLowerCase().replaceAll(" ", "-");

  return (
    <div className="job-row">
      {/* Job information */}
      <div className="job-info">
        <p className="job-name">
          {job.company} / {job.title}
        </p>

        <p className="job-meta">{secondaryText}</p>
      </div>

      {/* Saved job actions */}
      {isSaved ? (
        <div className="saved-actions">
          <div className="deadline">
            <span>Deadline</span>

            <strong>{formatDate(job.deadline)}</strong>
          </div>

          <ExternalLink size={14} className="text-slate-500" />

          <button className="text-button" disabled>
            Mark applied
          </button>

          <button className="text-button" disabled>
            Edit
          </button>
        </div>
      ) : (
        <span className={`status-pill ${statusClass}`}>{job.status}</span>
      )}
    </div>
  );
}

/* ---------------------------------
   Application Board
---------------------------------- */

function BoardPanel({
  board,
  preview,
}: {
  board: (typeof boards)[number];
  preview: boolean;
}) {
  const jobs = seedJobs.filter((job) => boardFor(job.status) === board.key);

  return (
    <section className="panel board-panel">
      <div className="panel-heading">
        <div className="board-title">
          <h2>{board.title}</h2>

          <span>
            {jobs.length} {board.countLabel}
          </span>
        </div>

        {preview ? (
          <span className="quiet-link">View all</span>
        ) : (
          <Link href={`/${board.key}`} className="quiet-link">
            View all
          </Link>
        )}
      </div>

      {/* Display only two records on Home */}
      <div>
        {jobs.slice(0, 2).map((job) => (
          <JobRow key={job.id} job={job} />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------
   Main Dashboard
---------------------------------- */

export default function Dashboard({
  page = "dashboard",
  preview = false,
}: DashboardProps) {
  const interviewCount = seedJobs.filter(
    (job) => job.status === "Interviewing",
  ).length;

  const offerCount = seedJobs.filter(
    (job) => job.status === "Received Offer",
  ).length;

  const subtitles = [
    "Saved for your next move",
    `${interviewCount} interviews in progress`,
    `${offerCount} offers received`,
  ];

  /* ---------------------------------
     Calendar Page
  ---------------------------------- */

  if (page === "calendar" && !preview) {
    return (
      <div className="dashboard-shell">
        <Sidebar page={page} preview={preview} />

        <main className="dashboard-content max-[601px]:box-border max-[601px]:w-full">
          <EventCalendar />
        </main>
      </div>
    );
  }

  const Content = preview ? "div" : "main";

  return (
    <div className={"dashboard-shell " + (preview ? "preview-shell" : "")}>
      <Sidebar page={page} preview={preview} />

      <Content className="dashboard-content">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>{pageTitles[page]}</h1>
            <p>{pageDescriptions[page]}</p>
          </div>

          {page === "dashboard" && (
            <div className="header-actions">
              {preview && <span className="month-label">NOV 2026</span>}

              <button className="primary-button" disabled>
                <Plus size={16} />
                Add Job
              </button>
            </div>
          )}
        </header>

        {page === "dashboard" ? (
          <>
            {/* Summary cards */}
            <div className="summary-grid">
              {boards.map((board, index) => {
                const count = seedJobs.filter(
                  (job) => boardFor(job.status) === board.key,
                ).length;

                return (
                  <section key={board.key} className="summary-card">
                    <div>
                      <h2>{board.title}</h2>
                      <p>{subtitles[index]}</p>
                    </div>

                    <strong>{count}</strong>
                  </section>
                );
              })}
            </div>

            {/* Dashboard boards */}
            <div className="dashboard-grid">
              <div className="boards">
                {boards.map((board) => (
                  <BoardPanel key={board.key} board={board} preview={preview} />
                ))}
              </div>

              {/* Keep mock data for the landing page preview */}
              {/* Load real events on the dashboard */}
              {preview ? (
                <CalendarPanel events={seedEvents} preview />
              ) : (
                <EventCalendar compact />
              )}
            </div>
          </>
        ) : (
          /* Placeholder for unfinished pages */
          <section className="panel placeholder-panel">
            <Home size={28} className="text-slate-500" />

            <p>This page is ready for the next development stage.</p>

            <Link href="/dashboard" className="secondary-button">
              Back to dashboard
            </Link>
          </section>
        )}
      </Content>
    </div>
  );
}
