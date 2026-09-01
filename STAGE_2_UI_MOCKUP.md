# Stage 2 - UI Visual Mockup

## Dashboard View (Updated)

```
┌────────────────────────────────────────────────────────────────────┐
│  🎯 Job Tracker Dashboard                                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  KPI CARDS ROW                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────┐│
│  │ Total Apps   │  │ Interviewing │  │ Offered      │  │Rejected││
│  │      12      │  │      5       │  │      2       │  │   3    ││
│  │ 100%         │  │  41.7%       │  │  16.7%       │  │ 25%    ││
│  └──────────────┘  └──────────────┘  └──────────────┘  └────────┘│
│                                                                     │
│  STATUS FLOW CHART (Large)                                          │
│  ╔════════════════════════════════════════════════════════════╗   │
│  ║        Applied(12) → Interview(5) → Offered(2)             ║   │
│  ║                              ↘ Rejected(3)                ║   │
│  ║  Success Rate: 16.7% | Interview Rate: 41.7%              ║   │
│  ║  Conversion Rate: 40%                                      ║   │
│  ╚════════════════════════════════════════════════════════════╝   │
│                                                                     │
│  TWO-COLUMN CHARTS ROW                                              │
│  ┌───────────────────────┐  ┌───────────────────────┐             │
│  │ Top Companies         │  │ Performance by Email  │             │
│  │                       │  │                       │             │
│  │ Google    ████████    │  │ harsh@gmail.com       │             │
│  │ Amazon    ██████      │  │ Applied: 12           │             │
│  │ Meta      ████        │  │ Interviews: 50%       │             │
│  │ Microsoft ██          │  │ Offers: 25%           │             │
│  │                       │  │                       │             │
│  │ (Shows all statuses)  │  │ harsh@work            │             │
│  │                       │  │ Applied: 8            │             │
│  │                       │  │ Interviews: 62.5%     │             │
│  │                       │  │ Offers: 37.5%         │             │
│  └───────────────────────┘  └───────────────────────┘             │
│                                                                     │
│  RESUME PERFORMANCE (Full width)                                    │
│  ┌───────────────────────────────────────────────────────────┐    │
│  │ main.pdf        Used: 8   Interviews: 50%  Offers: 25%    │    │
│  │ concise.pdf     Used: 6   Interviews: 66%  Offers: 33%    │    │
│  │ startup.pdf     Used: 3   Interviews: 33%  Offers: 0%     │    │
│  └───────────────────────────────────────────────────────────┘    │
│                                                                     │
│  RECENT APPLICATIONS (Table)                                        │
│  ┌──────────┬──────────┬─────────┬──────────┬────────┐           │
│  │Company   │Role      │Applied  │Email     │Status  │           │
│  ├──────────┼──────────┼─────────┼──────────┼────────┤           │
│  │Google    │SWE       │Aug 31   │gmail...  │Interview│          │
│  │Amazon    │PM        │Aug 30   │gmail...  │Applied │           │
│  │Meta      │ML Eng    │Aug 29   │work...   │Rejected│           │
│  └──────────┴──────────┴─────────┴──────────┴────────┘           │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

---

## Application Detail Modal (Right Sidebar)

```
┌──────────────────────────────────────┐
│ ✕ Google — Software Engineer      [X]│  ← Closes modal
├──────────────────────────────────────┤
│ [Interview] status                   │  ← Badge
│ 📍 Mountain View, CA                │
│                                      │
│ APPLICATION DETAILS                  │
│ ┌──────────────────────────────────┐ │
│ │ Applied Date:    2026-08-31      │ │
│ │ Job ID:          JX-2024-1234    │ │
│ │ Email Used:      harsh@gmail.com │ │
│ │ Resume:          main.pdf (v2)   │ │
│ │ Referral:        Yes · John      │ │
│ └──────────────────────────────────┘ │
│                                      │
│ 📋 STATUS HISTORY                   │
│ ┌──────────────────────────────────┐ │
│ │ • 2 days ago → Interview        │ │
│ │   └─ "Phone screen passed"      │ │
│ │ • 5 days ago → Applied          │ │
│ │   └─ "Submitted application"    │ │
│ │                                  │ │
│ │ [+ Add Status] button            │ │
│ └──────────────────────────────────┘ │
│                                      │
│ 📝 INTERVIEW NOTES                  │
│ ┌──────────────────────────────────┐ │
│ │ Technical interview               │ │
│ │ Interviewer: Jane Smith           │ │
│ │ Rating: ⭐⭐⭐⭐ (4/5)             │ │
│ │ 2 days ago                        │ │
│ │                                  │ │
│ │ "Discussed system design...      │ │
│ │  Went very well, good rapport."  │ │
│ │                                  │ │
│ │ [+ Add Interview Note]            │ │
│ └──────────────────────────────────┘ │
│                                      │
│ ✓ NEXT ACTIONS                      │
│ ┌──────────────────────────────────┐ │
│ │ UPCOMING:                        │ │
│ │ ○ Send Follow-up Email            │ │
│ │   └─ Due in 3 days                │ │
│ │                                  │ │
│ │ ○ Interview Preparation          │ │
│ │   └─ Due in 5 days                │ │
│ │                                  │ │
│ │ COMPLETED:                       │ │
│ │ ✓ Research company (2 days ago)  │ │
│ │                                  │ │
│ │ [+ Add Action]                    │ │
│ └──────────────────────────────────┘ │
│                                      │
└──────────────────────────────────────┘
```

---

## Add/Edit Status Modal (Inside Detail Panel)

```
┌──────────────────────────────────────┐
│ Add Status Update                    │
├──────────────────────────────────────┤
│                                      │
│ NEW STATUS                           │
│ ┌──────────────────────────────────┐ │
│ │ ▼ Interview (Selected)           │ │
│ │   - Applied                      │ │
│ │   - Interview                    │ │
│ │   - Offered                      │ │
│ │   - Rejected                     │ │
│ │   - Withdrawn                    │ │
│ └──────────────────────────────────┘ │
│                                      │
│ NOTE (optional)                      │
│ ┌──────────────────────────────────┐ │
│ │ "Phone screen passed. Asked      │ │
│ │  about system design. Scheduled  │ │
│ │  for on-site interview on Sep 5" │ │
│ └──────────────────────────────────┘ │
│                                      │
│          [Cancel] [Save Status]      │
│                                      │
└──────────────────────────────────────┘
```

---

## Interview Notes Template Selection

```
┌──────────────────────────────────────┐
│ Add Interview Note                   │
├──────────────────────────────────────┤
│                                      │
│ INTERVIEW TEMPLATE                   │
│ ┌──────────────────────────────────┐ │
│ │ ▼ General                        │ │
│ │   - Behavioral                   │ │
│ │   - Technical                    │ │
│ │   - System Design                │ │
│ │   - General                      │ │
│ └──────────────────────────────────┘ │
│ 💡 Tip: "What were key takeaways?   │ │
│        What to follow up on?"        │
│                                      │
│ INTERVIEWER NAME (optional)          │
│ ┌──────────────────────────────────┐ │
│ │ Jane Smith                       │ │
│ └──────────────────────────────────┘ │
│                                      │
│ RATING (1-5)                         │
│ ⭐ ⭐ ⭐ ⭐ ○                        │
│                                      │
│ NOTES                                │
│ ┌──────────────────────────────────┐ │
│ │ Great technical discussion.      │ │
│ │ Asked about database scaling.    │ │
│ │ Went well. Feel confident.       │ │
│ └──────────────────────────────────┘ │
│                                      │
│      [Cancel] [Save Interview Note]  │
│                                      │
└──────────────────────────────────────┘
```

---

## Next Actions Form

```
┌──────────────────────────────────────┐
│ Add Next Action                      │
├──────────────────────────────────────┤
│                                      │
│ ACTION TYPE                          │
│ ┌──────────────────────────────────┐ │
│ │ ▼ Send Follow-up Email           │ │
│ │   - Send Follow-up Email         │ │
│ │   - Interview Preparation        │ │
│ │   - Other                        │ │
│ └──────────────────────────────────┘ │
│                                      │
│ DESCRIPTION (optional)               │
│ ┌──────────────────────────────────┐ │
│ │ Email about next steps timeline  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ DUE DATE *                           │
│ ┌──────────────────────────────────┐ │
│ │ 2026-09-02    📅                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│        [Cancel] [Add Action]         │
│                                      │
└──────────────────────────────────────┘
```

---

## Upcoming Actions Display (In Modal)

```
UPCOMING:
┌──────────────────────────────────────┐
│ ○ Send Follow-up Email                │
│   └─ Due in 3 days (Sep 3, 2026)     │
│   └─ 🔴 OVERDUE (Red highlight)     │
│                                      │
│ ○ Interview Preparation              │
│   └─ Due in 5 days (Sep 5, 2026)     │
│   └─ 🟡 Due tomorrow                │
└──────────────────────────────────────┘

COMPLETED:
┌──────────────────────────────────────┐
│ ✓ Research company                   │
│   └─ Completed 2 days ago            │
└──────────────────────────────────────┘
```

---

## CSV Import/Export UI

```
DATA MANAGEMENT
┌─────────────────────────────────────┐
│                                     │
│ [⬇️ Export to CSV] [⬆️ Import CSV]  │
│                                     │
│ ✓ Export creates: job-applications- │
│   2026-08-31.csv                   │
│                                     │
│ ✓ Import requires columns:          │
│   Company, Job Title, Applied Date, │
│   Email Used, Resume Tag            │
│                                     │
│ Import Status: ✓ Success!           │
│ Imported 3 applications             │
│                                     │
└─────────────────────────────────────┘
```

---

## Chart Components Visual

### Status Flow Chart
```
VISUAL: ███████████ Applied(12)
        →→→→→
        █████ Interview(5)
        ↙ ↘
        ████ Offered(2)
        ███ Rejected(3)

Success Rate: 16.7%
Interview Rate: 41.7%
Conversion Rate: 40%
```

### Company Bar Chart
```
Google    |████████| 8 apps
Amazon    |██████| 6 apps
Meta      |████| 4 apps
Microsoft |██| 2 apps

Legend: Applied | Interview | Offered | Rejected
        🟦 Blue   🟪 Purple   🟩 Green  🟥 Red
```

### Email Performance Table
```
┌────────────────┬────────┬──────────┬────────┐
│ Email          │ Apps   │ Int Rate │Offer % │
├────────────────┼────────┼──────────┼────────┤
│harsh@gmail.com │ 12     │ 50%      │ 25%    │
│harsh@work.com  │ 8      │ 62.5%    │ 37.5%  │
└────────────────┴────────┴──────────┴────────┘
```

### Resume Performance Cards
```
╔════════════════════════╗
║ main.pdf               ║
║ Used: 8                ║
║ Interviews: 50%  ⭐    ║
║ Offers: 25%      ✓     ║
╚════════════════════════╝

╔════════════════════════╗
║ concise.pdf            ║
║ Used: 6                ║
║ Interviews: 66%  ⭐⭐  ║
║ Offers: 33%      ✓     ║
╚════════════════════════╝
```

---

## Applications List with Detail Modal

```
Left Side (Main View):
┌─────────────────────────────┐
│ Applications                │
│ [Search] [Status ▼] [CSV ▼] │
│                             │
│ Google    SWE    Interview  │
│ Amazon    PM     Applied    │
│ Meta      ML     Rejected   │
│ Microsoft Data   Applied    │
└─────────────────────────────┘
         (Click row)
               ↓
Right Side (Detail Modal):
┌─────────────────────────────┐
│ ✕ Google — SWE              │
│ [Interview]                 │
│ Applied: Aug 31             │
│ Email: harsh@gmail.com      │
│                             │
│ STATUS HISTORY              │
│ [Changes timeline]          │
│                             │
│ INTERVIEW NOTES             │
│ [Technical interview log]   │
│                             │
│ NEXT ACTIONS                │
│ [Due Sep 2: Follow-up]      │
└─────────────────────────────┘
```

---

## Key UI Improvements from Stage 1

| Component | Stage 1 | Stage 2 |
|-----------|---------|---------|
| Status view | Dropdown select | Full timeline modal |
| Details | Inline table | Rich side panel |
| Interview tracking | None | Templates + ratings |
| Action tracking | None | Due date + overdue |
| Visualizations | KPI cards | 4 charts |
| Data backup | None | CSV export |
| Data import | None | CSV import |
| Performance analysis | None | Multi-perspective charts |
| Modal space | None | Large right panel |
| Interactivity | Add/delete | Full CRUD + more |

---

*This mockup shows the complete Stage 2 user interface ready for implementation!*
