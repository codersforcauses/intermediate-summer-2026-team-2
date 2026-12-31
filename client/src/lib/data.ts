export type Status =
  | "Saved"
  | "Applied"
  | "Interviewing"
  | "Rejected"
  | "Received Offer";
export const statuses: Status[] = [
  "Saved",
  "Applied",
  "Interviewing",
  "Rejected",
  "Received Offer",
];
export type Board = "saved-jobs" | "applications" | "completed";
export type Page = "dashboard" | Board | "calendar";
export interface Job {
  id: string;
  company: string;
  title: string;
  location: string;
  workStyle: string;
  salary: string;
  url: string;
  status: Status;
  deadline: string;
  applied: string;
  completed: string;
  interview: string;
  interviewTime: string;
  interviewType: string;
  meeting: string;
  notes: string;
  contact: string;
}
export type EventKind = "Deadline" | "Interview" | "Follow-up" | "Reminder";
export interface CalendarEvent {
  id: string;
  date: string;
  time: string;
  title: string;
  detail: string;
  kind: EventKind;
  jobId?: string;
}
export function blankJob(): Job {
  return {
    id: "",
    company: "",
    title: "",
    location: "",
    workStyle: "",
    salary: "",
    url: "",
    status: "Saved",
    deadline: "",
    applied: "",
    completed: "",
    interview: "",
    interviewTime: "",
    interviewType: "Online",
    meeting: "",
    notes: "",
    contact: "",
  };
}
const job = (
  id: string,
  company: string,
  title: string,
  status: Status,
  other: Partial<Job> = {},
): Job => ({ ...blankJob(), id, company, title, status, ...other });
export const seedJobs: Job[] = [
  job("1", "Linear", "Senior Product Designer", "Saved", {
    location: "San Francisco",
    workStyle: "Remote",
    deadline: "2026-12-04",
  }),
  job("2", "Notion", "Product Designer", "Saved", {
    location: "New York",
    workStyle: "Hybrid",
    deadline: "2026-12-06",
  }),
  job("3", "Ramp", "Product Designer", "Saved", {
    location: "New York",
    workStyle: "Hybrid",
    deadline: "2026-11-28",
  }),
  job("4", "Canva", "Frontend Developer", "Saved", {
    location: "Sydney",
    workStyle: "Hybrid",
    deadline: "2026-12-12",
  }),
  job("5", "Atlassian", "Software Engineer", "Saved", {
    location: "Perth",
    workStyle: "Remote",
    deadline: "2026-12-10",
  }),
  job("6", "Airbnb", "UX Designer", "Saved", {
    location: "Remote",
    deadline: "2026-12-18",
  }),
  job("7", "Shopify", "Design Systems Engineer", "Saved", {
    location: "Remote",
  }),
  job("8", "Dropbox", "Product Designer", "Saved", {
    location: "Remote",
    deadline: "2026-12-22",
  }),
  job("9", "Figma", "Product Designer", "Interviewing", {
    applied: "2026-11-20",
    interview: "2026-11-28",
    interviewTime: "10:00",
    meeting: "Online meeting",
    notes: "Prepare portfolio walkthrough.",
  }),
  job("10", "Vercel", "Design Engineer", "Applied", {
    applied: "2026-11-18",
    location: "Remote",
  }),
  job("11", "Adobe", "UX Designer", "Interviewing", {
    applied: "2026-11-10",
    interview: "2026-11-30",
    interviewTime: "11:00",
  }),
  job("12", "Spotify", "Frontend Engineer", "Interviewing", {
    applied: "2026-11-16",
    interview: "2026-12-02",
    interviewTime: "14:30",
  }),
  job("13", "Microsoft", "Graduate Software Engineer", "Applied", {
    applied: "2026-11-17",
  }),
  job("14", "GitHub", "Software Engineer", "Applied", {
    applied: "2026-11-19",
  }),
  job("15", "Wise", "Product Designer", "Applied", { applied: "2026-11-21" }),
  job("16", "Slack", "Frontend Engineer", "Applied", { applied: "2026-11-22" }),
  job("17", "Stripe", "Product Designer", "Received Offer", {
    applied: "2026-11-04",
    completed: "2026-11-24",
  }),
  job("18", "Webflow", "Brand Designer", "Rejected", {
    applied: "2026-11-10",
    completed: "2026-11-21",
  }),
  job("19", "Duolingo", "UX Designer", "Received Offer", {
    applied: "2026-10-25",
    completed: "2026-11-16",
  }),
  job("20", "Asana", "Product Designer", "Rejected", {
    applied: "2026-10-24",
    completed: "2026-11-10",
  }),
  job("21", "Miro", "Design Engineer", "Rejected", {
    applied: "2026-10-21",
    completed: "2026-11-04",
  }),
  job("22", "Intercom", "Product Designer", "Rejected", {
    applied: "2026-10-19",
    completed: "2026-11-02",
  }),
];
export const seedEvents: CalendarEvent[] = [
  {
    id: "mock-interview",
    date: "2026-11-28",
    time: "10:00",
    title: "Portfolio interview",
    detail: "Figma · Product Designer",
    kind: "Interview",
    jobId: "9",
  },
  {
    id: "manual-1",
    date: "2026-11-28",
    time: "14:00",
    title: "Follow up with recruiter",
    detail: "Vercel · Reminder",
    kind: "Follow-up",
    jobId: "10",
  },
  {
    id: "mock-deadline",
    date: "2026-11-28",
    time: "",
    title: "Application deadline",
    detail: "Ramp · Product Designer",
    kind: "Deadline",
    jobId: "3",
  },
  {
    id: "mock-nov30",
    date: "2026-11-30",
    time: "11:00",
    title: "Interview",
    detail: "Adobe · UX Designer",
    kind: "Interview",
    jobId: "11",
  },
  {
    id: "manual-2",
    date: "2026-11-04",
    time: "",
    title: "Application submitted",
    detail: "Stripe · Product Designer",
    kind: "Reminder",
    jobId: "17",
  },
  {
    id: "manual-3",
    date: "2026-11-10",
    time: "",
    title: "Recruiter follow-up",
    detail: "Webflow · Brand Designer",
    kind: "Reminder",
    jobId: "18",
  },
  {
    id: "manual-4",
    date: "2026-11-16",
    time: "",
    title: "Application submitted",
    detail: "Spotify · Frontend Engineer",
    kind: "Reminder",
    jobId: "12",
  },
  {
    id: "manual-5",
    date: "2026-11-24",
    time: "",
    title: "Review offer",
    detail: "Stripe · Product Designer",
    kind: "Reminder",
    jobId: "17",
  },
];
export function boardFor(s: Status): Board {
  return s === "Saved"
    ? "saved-jobs"
    : s === "Applied" || s === "Interviewing"
      ? "applications"
      : "completed";
}
export function fromDate(s: string) {
  return new Date(s + "T12:00:00");
}
export function dateKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function formatDate(s: string) {
  return s
    ? fromDate(s).toLocaleDateString("en-GB", {
        month: "short",
        day: "2-digit",
      })
    : "Not set";
}
export function formatTime(s: string) {
  if (!s) return "All day";
  const [h, m] = s.split(":").map(Number);
  return (
    (h % 12 || 12) +
    ":" +
    String(m).padStart(2, "0") +
    " " +
    (h >= 12 ? "PM" : "AM")
  );
}
export const pages: { key: Page; label: string; href: string }[] = [
  { key: "dashboard", label: "Home", href: "/dashboard/" },
  { key: "saved-jobs", label: "Saved Jobs", href: "/saved-jobs/" },
  { key: "applications", label: "Applications", href: "/applications/" },
  { key: "completed", label: "Completed", href: "/completed/" },
  { key: "calendar", label: "Calendar", href: "/calendar/" },
];
