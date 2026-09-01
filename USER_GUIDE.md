# Job Tracker Pro – User Guide

This app helps you track your job applications in one place and stay organized during your job search.

## 1. Open and run the app

From the project folder:

1. Install dependencies:
   npm install
2. Start the app:
   npm run dev
3. Open the local browser URL shown in the terminal, usually:
   http://localhost:5173/

If the port is busy, Vite may use another port such as 5174.

## 2. Main features

- Dashboard overview
  - Shows total applications, active stages, interview count, and recent performance.
- Add a job application
  - Enter company name, job title, date applied, email used, resume tag, referral info, and current status.
- Search and filter
  - Search by company or job title.
  - Filter by application status such as applied, interviewing, offered, rejected, and more.
- Status updates
  - Change an application status as the process moves forward.
- Application details
  - Open any entry to view status timeline, notes, and next steps.
- Interview notes
  - Add meeting notes and keep a record of interviews.
- Follow-up actions
  - Track next actions and due dates for follow-ups.
- CSV export/import
  - Export data to CSV for backup or sharing.
  - Import previously saved CSV records.

## 3. How to use it

### Add a new application
- Click the Add button in the sidebar.
- Fill in the required fields.
- Click Save.

### Edit an application
- Go to Applications.
- Click Edit on a row.
- Update the details and save.

### Update status
- Open the application list.
- Use the status dropdown or open the detail view to change stage.

### Search your list
- Use the search box at the top of the Applications page.
- Type a company name or job title.

### Review dashboard insights
- The dashboard gives a quick view of where you are in the process.
- It helps you see your progress and identify bottlenecks.

### Keep notes and reminders
- Open a job in detail view.
- Add interview notes or next actions with dates.

### Export data
- Go to Applications.
- Click Export CSV.
- Your file downloads automatically.

## 4. Notes

- Data is stored locally in the browser for quick personal use.
- This is a local-first tracker and is designed for daily job-search organization.

## 5. Support

If you want additional features later, the app can be expanded with:
- Gmail automation
- cloud sync
- reminder email notifications
- premium business features
