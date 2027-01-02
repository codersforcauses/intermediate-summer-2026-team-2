"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import api from "@/lib/api";
import { dateKey } from "@/lib/data";

type CalendarEvent = {
  id: number;
  title: string;
  event_type: string;
  date: string;
  time: string | null;
  all_day: boolean;
  application: number | null;
};

type Application = {
  id: number;
  company: string;
  role: string;
};

type EventCalendarProps = {
  compact?: boolean;
};

const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const eventLabels: Record<string, string> = {
  interview: "Interview",
  deadline: "Deadline",
  follow_up: "Reminder",
  reminder: "Reminder",
};

// Generate a six-week calendar starting on Monday.
function generateCalendarDays(date: Date): Date[] {
  const year = date.getFullYear();
  const month = date.getMonth();

  const firstDay = new Date(year, month, 1);

  const offset = (firstDay.getDay() + 6) % 7;

  return Array.from(
    { length: 42 },
    (_, index) => new Date(year, month, index - offset + 1),
  );
}

// Convert Django time into a readable format.
function formatTime(time: string | null): string {
  if (!time) return "All day";

  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";

  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function EventCalendar({ compact = false }: EventCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [applications, setApplications] = useState<Application[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  // Use the browser's local date.
  useEffect(() => {
    setSelectedDate(new Date());
  }, []);

  // Fetch events and applications from Django.
  useEffect(() => {
    const controller = new AbortController();

    async function loadCalendarData() {
      try {
        setLoading(true);
        setError("");

        const config = {
          withCredentials: true,
          signal: controller.signal,
        };

        const [eventsResponse, applicationsResponse] = await Promise.all([
          api.get<CalendarEvent[]>("/events/", config),
          api.get<Application[]>("/applications/", config),
        ]);

        if (controller.signal.aborted) return;

        setEvents(eventsResponse.data);
        setApplications(applicationsResponse.data);
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Unable to load your schedule. Please check your login and try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCalendarData();

    return () => controller.abort();
  }, [retry]);

  if (!selectedDate) {
    return (
      <div className="p-6 text-sm text-slate-500">Loading calendar...</div>
    );
  }

  const currentDate = selectedDate;

  const today = new Date();

  const calendarDays = generateCalendarDays(currentDate);

  const selectedDateKey = dateKey(currentDate);

  const todayKey = dateKey(today);

  const monthTitle = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const monthLabel = currentDate
    .toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
    .toUpperCase();

  const scheduleTitle = currentDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Group events by date.
  const eventsByDate = new Map<string, CalendarEvent[]>();

  for (const event of events) {
    const existing = eventsByDate.get(event.date) ?? [];

    existing.push(event);

    eventsByDate.set(event.date, existing);
  }

  // Display timed events first, followed by all-day events.
  for (const dayEvents of eventsByDate.values()) {
    dayEvents.sort((a, b) => {
      if (a.all_day !== b.all_day) {
        return a.all_day ? 1 : -1;
      }

      return (a.time ?? "").localeCompare(b.time ?? "");
    });
  }

  const selectedEvents = eventsByDate.get(selectedDateKey) ?? [];

  const applicationsById = new Map(
    applications.map((application) => [application.id, application]),
  );

  function changeMonth(direction: number) {
    setSelectedDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + direction,
        1,
      ),
    );
  }

  function goToToday() {
    setSelectedDate(new Date());
  }

  return (
    <>
      {/* Page header */}
      {!compact && (
        <header className="dashboard-header">
          <div>
            <h1>Calendar</h1>

            <p>Make room for your next opportunity.</p>
          </div>

          <div className="header-actions">
            <span className="month-label">{monthLabel}</span>

            <button
              type="button"
              className="primary-button"
              disabled
              title="Job form integration coming soon"
            >
              <Plus size={16} />
              Add Job
            </button>
          </div>
        </header>
      )}

      {/* Calendar container */}
      <section
        className={`min-w-0 rounded-lg border border-slate-200 bg-white ${
          compact ? "p-4" : "p-4 md:p-6"
        }`}
      >
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-2 font-medium underline"
            >
              Try again
            </button>
          </div>
        )}

        <div
          className={
            compact
              ? "flex flex-col gap-5"
              : "grid min-w-0 gap-6 lg:grid-cols-[2fr_1fr]"
          }
        >
          {/* Left calendar */}
          <div className="min-w-0">
            {/* Month navigation */}
            <div className="mb-6 flex items-center justify-between gap-2">
              <h2
                className={
                  compact
                    ? "text-base font-semibold text-slate-800"
                    : "text-lg font-semibold text-slate-800"
                }
              >
                {monthTitle}
              </h2>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goToToday}
                  className="rounded-md px-2 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Today
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            {/* Weekday names */}
            <div className="mb-5 grid grid-cols-7">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-slate-500"
                >
                  {compact ? day.charAt(0) : day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 border-l border-t border-slate-200">
              {calendarDays.map((day) => {
                const key = dateKey(day);

                const dayEvents = eventsByDate.get(key) ?? [];

                const isSelected = key === selectedDateKey;

                const isToday = key === todayKey;

                const isCurrentMonth =
                  day.getMonth() === currentDate.getMonth();

                const firstEvent = dayEvents[0];

                const application =
                  firstEvent?.application != null
                    ? applicationsById.get(firstEvent.application)
                    : undefined;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    aria-pressed={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={`${day.toLocaleDateString("en-US", {
                      dateStyle: "full",
                    })}, ${dayEvents.length} events`}
                    className={`flex min-w-0 flex-col items-start overflow-hidden border-b border-r border-slate-200 text-left transition-colors ${
                      compact
                        ? "min-h-11 p-1"
                        : "min-h-16 p-1 sm:min-h-24 sm:p-2"
                    } ${
                      isSelected ? "bg-slate-100" : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-6 min-w-6 items-center justify-center rounded-full text-sm ${
                        isToday
                          ? "bg-slate-700 font-semibold text-white"
                          : isCurrentMonth
                            ? "text-slate-800"
                            : "text-slate-400"
                      }`}
                    >
                      {day.getDate()}
                    </span>

                    {dayEvents.length > 0 && (
                      <span className="ml-2 mt-1 block h-1 w-1 shrink-0 rounded-full bg-slate-700" />
                    )}

                    {/* Selected day's event preview */}
                    {!compact && isSelected && firstEvent && (
                      <div className="mt-1 hidden w-full min-w-0 sm:block">
                        <p className="truncate text-xs text-slate-700">
                          {firstEvent.all_day
                            ? "All day"
                            : formatTime(firstEvent.time)}
                          {" · "}
                          {application?.company ?? firstEvent.title}
                        </p>

                        {dayEvents.length > 1 && (
                          <p className="mt-1 text-xs text-slate-500">
                            + {dayEvents.length - 1} more
                          </p>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Calendar legend */}
            {!compact && (
              <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-slate-500">
                {["Interviews", "Deadlines", "Reminders"].map((label) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />

                    {label}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right schedule */}
          <aside
            className={
              compact
                ? "min-w-0 border-t border-slate-200 pt-5"
                : "min-w-0 border-t border-slate-200 pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"
            }
          >
            <p className="text-xs font-medium uppercase text-slate-500">
              Your Schedule
            </p>

            <h2 className="mt-5 text-lg font-semibold text-slate-800">
              {scheduleTitle}
            </h2>

            {!compact && (
              <p className="mt-5 text-sm text-slate-500">
                A clear view of what’s next.
              </p>
            )}

            {/* Loading state */}
            {loading && (
              <p className="mt-6 text-sm text-slate-500">
                Loading your schedule...
              </p>
            )}

            {/* Empty state */}
            {!loading && !error && selectedEvents.length === 0 && (
              <div className="mt-6 rounded-lg border border-dashed border-slate-200 p-4">
                <p className="text-sm font-medium text-slate-700">
                  No events scheduled
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  You have no events planned for this day.
                </p>
              </div>
            )}

            {/* Event list */}
            {!loading && !error && (
              <div className="mt-6 space-y-6">
                {selectedEvents.map((event) => {
                  const application =
                    event.application !== null
                      ? applicationsById.get(event.application)
                      : undefined;

                  return (
                    <article key={event.id} className="min-w-0 break-words">
                      <p className="text-xs text-slate-500">
                        {event.all_day ? "All day" : formatTime(event.time)}
                      </p>

                      <h3 className="mt-2 text-base font-semibold text-slate-800">
                        {event.title}
                      </h3>

                      {application && (
                        <p className="mt-1 text-sm text-slate-700">
                          {application.company}
                          {" · "}
                          {application.role}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        {eventLabels[event.event_type] ?? event.event_type}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}

            {compact ? (
              <Link
                href="/calendar"
                className="mt-6 inline-block text-sm font-medium text-slate-700 hover:underline"
              >
                Open calendar →
              </Link>
            ) : (
              <button
                type="button"
                disabled
                title="Event form coming soon"
                className="mt-7 flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
              >
                <Plus size={15} />
                Add reminder
              </button>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
