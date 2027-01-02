# Calendar Events API

The Calendar Events API allows authenticated users to manage
interviews, application deadlines and follow-up reminders.

## Authentication

All endpoints require authentication.

Users can only access their own events and link events to
their own job applications.

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/events/ | Retrieve all user events |
| POST | /api/events/ | Create an event |
| GET | /api/events/{id}/ | Retrieve an event |
| PUT | /api/events/{id}/ | Replace an event |
| PATCH | /api/events/{id}/ | Partially update an event |
| DELETE | /api/events/{id}/ | Delete an event |

## Event Fields

| Field | Type | Required | Description |
|---|---|---|---|
| id | Integer | Read-only | Unique event ID |
| title | String | Yes | Event title, maximum 200 characters |
| event_type | String | Yes | Event category |
| date | Date | Yes | YYYY-MM-DD |
| time | Time | Conditional | Required for timed events |
| all_day | Boolean | No | Defaults to false |
| application | Integer or null | No | Linked application ID |

## Event Types

| Value | Display name |
|---|---|
| interview | Interview |
| deadline | Deadline |
| follow_up | Follow-up |

## Create an Event

POST /api/events/

### Example request

```json
{
  "title": "Google Technical Interview",
  "event_type": "interview",
  "date": "2027-01-15",
  "time": "10:00:00",
  "all_day": false,
  "application": 1
}
```

### Example response

HTTP 201 Created

```json
{
  "id": 1,
  "title": "Google Technical Interview",
  "event_type": "interview",
  "date": "2027-01-15",
  "time": "10:00:00",
  "all_day": false,
  "application": 1
}
```

## Retrieve Events

GET /api/events/

### Example response

HTTP 200 OK

```json
[
  {
    "id": 1,
    "title": "Google Technical Interview",
    "event_type": "interview",
    "date": "2027-01-15",
    "time": "10:00:00",
    "all_day": false,
    "application": 1
  },
  {
    "id": 2,
    "title": "Application Deadline",
    "event_type": "deadline",
    "date": "2027-01-20",
    "time": null,
    "all_day": true,
    "application": null
  }
]
```

## Update an Event

PATCH /api/events/1/

```json
{
  "date": "2027-01-18",
  "time": "14:00:00"
}
```

A successful update returns HTTP 200 OK.

## Delete an Event

DELETE /api/events/1/

A successful deletion returns HTTP 204 No Content.

## Validation Rules

- Events must have a title, event type and date.
- Timed events must include a valid time.
- All-day events automatically clear the time field.
- Users can only link their own applications.
- Deleting a linked application preserves the event.

## Dashboard Integration

The Dashboard can use GET /api/events/ to retrieve events.

- Filter events by the selected date.
- Display event indicators on calendar dates.
- Display the event title and time in the daily agenda.
- Display "All day" when all_day is true.
- Refresh event data after successful changes.

## Running Tests

From the server directory:

```bash
python manage.py test api.events -v 2
```