# ApplyFlow — Job Application Tracking Platform

## Overview

ApplyFlow is a web-based job application management platform designed to help job seekers organise, monitor, and manage their job applications in one place.

Instead of tracking applications across spreadsheets, emails, and notes, users can record job opportunities, monitor their application progress, manage interview schedules, and set personalised reminders through an interactive dashboard.

The dashboard consists of four main boards: Saved Jobs, Applications, Completed, and Calendar. These boards provide a centralised workspace where users can manage their entire job application lifecycle while keeping track of important deadlines, interviews, and follow-up activities.

## Features

### Feature 1 — User Authentication & Profile

- Register and log in securely using an email address and password.
- Support Google account sign-in.
- Log out and manage account details.
- Update personal information, including name, email, and password.
- Manage personal preferences, including reminder timing and notification settings.
- Ensure that each user's job applications and personal information remain private.

### Feature 2 — Personal Dashboard

- Display the total number of job applications submitted.
- Display three summary cards showing the number of saved jobs, active applications, and completed applications.
- Provide sidebar navigation to Home, Saved Jobs, Applications, Completed, and Calendar, with access to profile settings.
- Provide an Add Job button on the Home page.
- Provide four main boards within the dashboard:
  - **Saved Jobs Board:** Display job opportunities that users are interested in but have not yet applied for.
  - **Applications Board:** Display active job applications, including submitted applications and ongoing interviews.
  - **Completed Board:** Display applications that have reached a final outcome, including rejected applications and received offers.
  - **Calendar Board:** Display upcoming application deadlines, scheduled interviews, and follow-up reminders.
- Provide preview sections for the three application boards on the Home page, with links to their dedicated pages.
- Arrange the three application boards vertically on the left and the Calendar Board on the right.
- Automatically move job records between the three application boards based on their current status.
- Allow users to access and manage job records directly from their respective boards.
- Automatically update dashboard information when records are created, updated, or deleted.
- Synchronise calendar events with information recorded in the application boards.

### Feature 3 — Application Management

- Create, view, edit, and delete job application records.
- Record job information, including:
  - Job title
  - Company name
  - Job location
  - Salary or salary range
  - Job posting URL
  - Job description
  - Application deadline
  - Application submission date
  - Application completion date
- Track application statuses:
  - Saved
  - Applied
  - Interviewing
  - Rejected
  - Received Offer
- Automatically move job records between boards when their application status changes.
- Search for job applications by company name or job title.
- Filter job applications by status.
- View detailed information and related records for individual job applications.

### Feature 4 — Interview Scheduler

- Schedule one or multiple interviews linked to a job application.
- Record interview information, including date, time, location, and meeting link.
- Specify the interview type:
  - Phone interview
  - Online interview
  - In-person interview
- Add interview preparation notes.
- Edit, reschedule, or cancel scheduled interviews.
- Automatically display scheduled interviews in the calendar.
- View upcoming interviews through a calendar or agenda view.

### Feature 5 — Company & Notes Management

- Store company information, including company name, website, and relevant details.
- Record recruiter information, including contact name, email address, and phone number.
- Add, edit, and delete notes associated with individual job applications.
- Record communication history, interview feedback, and follow-up details.
- Review company information and application history before attending interviews.

### Feature 6 — Calendar Management

- Display an interactive monthly calendar within the Calendar Board on the personal dashboard.
- Allow users to navigate between months and view events for a selected date.
- Provide access to a dedicated Calendar page for managing events and reminders.
- Display upcoming application deadlines, interviews, and follow-up reminders.
- Automatically generate calendar events based on information recorded in the other three boards:
  - **Saved Jobs Board:** Create a deadline reminder when an application deadline is recorded.
  - **Applications Board:** Create an interview event when an interview date and time are recorded.
  - **Completed Board:** Create a follow-up reminder when an application outcome is recorded, based on the user's personal preferences.
- Use different colours and labels to distinguish deadlines, interviews, and follow-up reminders.
- Allow users to select calendar events to view their details and associated job applications.
- Allow users to manually create, edit, and delete reminders.
- Automatically update associated calendar events when job application or interview information changes.
- Allow users to customise reminder timing through their personal preferences.
- Synchronise calendar events with Google Calendar when the integration is enabled.

### Feature 7 — Google Calendar Integration

- Allow users to connect their Google accounts to ApplyFlow.
- Request user permission to access Google Calendar.
- Synchronise application deadlines, scheduled interviews, and follow-up reminders with Google Calendar.
- Update associated Google Calendar events when users modify or cancel events in ApplyFlow.
- Allow users to access synchronised schedules across multiple devices through the Google Calendar website and mobile application.
- Allow users to enable or disable Google Calendar synchronisation.

## Optional Features

### Job Posting Autofill

- Allow users to enter a job posting URL.
- Automatically extract available job information, such as job title, company name, location, and job description.
- Allow users to review and modify extracted information before saving the job record.

### Job Search Analytics

- Calculate the interview conversion rate based on submitted applications.
- Display the number of applications that have progressed to the interview stage.
- Provide insights into job application outcomes and overall job search performance.

## User Experience

### User Journey 1 — New User Registration

1. The user visits the ApplyFlow landing page and learns about the platform's features.
2. The user selects the registration option and creates an account using an email address and password or a Google account.
3. After successful registration, the user is redirected to their personal dashboard.
4. The dashboard displays four boards: Saved Jobs, Applications, Completed, and Calendar. The three application boards display empty states, and the Calendar Board displays the calendar without scheduled events.
5. The user can configure personal preferences, including deadline reminders and follow-up reminder timing.
6. The user can optionally connect their Google Calendar account to synchronise future events.
7. The user selects the Add Job button to create their first job opportunity and begins using the platform.

### User Journey 2 — Managing Job Applications

1. The user finds a job opportunity that they are interested in applying for.
2. The user logs in to ApplyFlow and creates a new job record by entering the relevant job information.
3. The job record is initially assigned the Saved status and appears in the Saved Jobs board.
4. If an application deadline is provided, the system automatically creates a deadline reminder in the calendar.
5. After submitting the job application, the user selects Mark Applied or updates the status to Applied and records the submission date.
6. The system automatically moves the job record from the Saved Jobs board to the Applications board.
7. The user can update application information, add notes, record recruiter contacts, and track recruitment progress.
8. When the user receives an interview invitation, they update the application status to Interviewing and record the interview details.
9. Once the application reaches a final outcome, the user updates the status to Rejected or Received Offer and records the completion date.
10. The system automatically moves the application to the Completed board and generates a follow-up reminder according to the user's preferences.
11. The user can review previous applications and their outcomes at any time.

### User Journey 3 — Preparing for an Interview

1. The user receives an interview invitation from a company.
2. The user opens the relevant job application in the Applications board.
3. The user updates the application status to Interviewing.
4. The user records the interview date, time, interview type, and meeting location or online meeting link.
5. The system automatically creates an interview event in the ApplyFlow calendar.
6. If Google Calendar synchronisation is enabled, the interview event is also added to the user's Google Calendar.
7. Before the interview, the user reviews the job description, company information, recruiter contacts, and preparation notes.
8. The user attends the interview and records feedback or additional notes afterwards.
9. If another interview is required, the user can schedule an additional interview under the same application.
10. When the final outcome is received, the user updates the application status, and the application moves to the Completed board.

### User Journey 4 — Managing Calendar Events and Reminders

1. The user logs in and accesses their personal dashboard.
2. The user checks the Calendar Board alongside the other three application boards or opens the dedicated Calendar page from the sidebar.
3. The calendar displays automatically generated deadlines, interviews, and follow-up reminders.
4. The user selects a date to view scheduled events.
5. The user selects an event to access its details or navigate to the associated job application.
6. The user can modify event information, adjust reminder timing, or create additional reminders.
7. When information changes in any application board, the associated calendar event is automatically updated.
8. If Google Calendar synchronisation is enabled, the updated schedule is also reflected in Google Calendar.

### User Journey 5 — Managing Personal Preferences

1. The user opens their profile settings.
2. The user updates their personal information or reminder preferences.
3. The user configures how far in advance they would like to receive application deadline and interview reminders.
4. The user configures when follow-up reminders should be created after receiving an application outcome.
5. The user can connect or disconnect their Google Calendar account.
6. The system saves the updated preferences and applies them to future reminders and calendar events.
