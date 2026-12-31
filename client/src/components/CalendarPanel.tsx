import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { CalendarEvent, dateKey } from "../lib/data";

interface CalendarPanelProps {
  events: CalendarEvent[];
  preview?: boolean;
}

const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

const selectedDate = "2026-11-28";

const calendarDays = Array.from(
  { length: 42 },
  (_, index) => new Date(2026, 9, 26 + index, 12),
);

export default function CalendarPanel({
  events,
  preview = false,
}: CalendarPanelProps) {
  const dailyEvents = events.filter((event) => event.date === selectedDate);

  return (
    <section className="panel calendar-panel">
      {/* Calendar header */}
      <div className="panel-heading">
        <h2>Calendar</h2>

        {preview ? (
          <span className="quiet-link">Open calendar</span>
        ) : (
          <Link href="/calendar" className="quiet-link">
            Open calendar
          </Link>
        )}
      </div>

      {/* Calendar month */}
      <div className="calendar-toolbar">
        <span>November 2026</span>

        <div className="flex items-center gap-2">
          <button disabled aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>

          <button disabled aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Calendar dates */}
      <div className="calendar-grid">
        {weekdays.map((day, index) => (
          <div key={index} className="weekday">
            {day}
          </div>
        ))}

        {calendarDays.map((date) => {
          const key = dateKey(date);

          const hasEvent = events.some((event) => event.date === key);

          const isSelected = key === selectedDate;

          const isOutsideMonth = date.getMonth() !== 10;

          return (
            <div
              key={key}
              className={[
                "calendar-day",
                isSelected ? "chosen" : "",
                isOutsideMonth ? "outside" : "",
              ].join(" ")}
            >
              <span>{date.getDate()}</span>

              <span
                className={hasEvent ? "date-dot visible-dot" : "date-dot"}
              />
            </div>
          );
        })}
      </div>

      {/* Scheduled events */}
      <div className="agenda">
        <div className="agenda-heading">
          <h3>Saturday, November 28</h3>

          <span>{dailyEvents.length} events</span>
        </div>

        <div className="agenda-list">
          {dailyEvents.map((event) => (
            <div
              key={event.id}
              className={"agenda-event " + event.kind.toLowerCase()}
            >
              <span className="event-time">{event.time}</span>

              <span className="event-title">{event.title}</span>

              <span className="event-meta">{event.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
