# Job Application Tracker

A full-fledged React + Vite web app for tracking job applications, interviews, follow-ups, priorities, contacts, and job-search performance.

## Features

- Add, edit, and delete job application records.
- Track company, role, location, source, status, priority, dates, recruiter contact, salary, job link, and notes.
- Dashboard metrics for total applications, interviews, offers, and response rate.
- Status board, upcoming follow-ups, interview cards, and reports.
- Search, filter, sort, and CSV export.
- Data persists in the browser with `localStorage`.
- Built with React components, Vite tooling, and Lucide icons.

## How to Run

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

If PowerShell blocks `npm.ps1`, use:

```bash
npm.cmd run dev
```

Build for production:

```bash
npm run build
```

## Project Files

- `index.html` - Vite entry HTML.
- `package.json` - Project metadata, dependencies, and scripts.
- `vite.config.js` - Vite React configuration.
- `src/main.jsx` - React app bootstrap.
- `src/App.jsx` - Application components, CRUD logic, filters, reports, and persistence.
- `src/styles.css` - Responsive professional UI styling.
