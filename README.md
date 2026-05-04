# Ridge Theory Lead Scanner

A Chrome extension for Ridge Theory to find B2B outreach leads from Indeed job listings. It scans job postings for keywords that suggest a company may need software development, automation, CRM, dashboards, or internal tools.

## Core Features

- **Scan Indeed Jobs:** Scrapes job listings directly from your active Indeed tab.
- **Rule-Based Scoring:** Automatically scores leads (1-100) based on high-value keywords.
- **Outreach Reason:** Generates a short explanation for why the company might be a good lead.
- **Local Storage:** All data stays in your browser. Deduplicates leads by job URL.
- **CSV Export:** Download your leads for outreach planning.

## Installation

1. Download or clone this folder to your computer.
2. Open Google Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (toggle in the top right).
4. Click **Load unpacked**.
5. Select the `indeed-lead-scanner` folder.
6. The extension is now installed! You may want to "pin" it to your toolbar.

## How to Use

1. Go to [Indeed.com](https://www.indeed.com) and search for jobs (e.g., "Operations Manager" or "Systems Analyst").
2. Once the search results load, click the **Ridge Theory Lead Scanner** icon in your toolbar.
3. Click **Scan Indeed Jobs**.
4. The extension will scrape the visible jobs, score them, and add them to your local list.
5. Review the leads in the popup.
6. Click **Export CSV** to download the list for your outreach workflow.

## Scoring Logic

Leads are scored based on the job title and description snippet:
- **Base Score:** 10
- **High-Value (+15 each):** automation, dashboard, CRM, internal tools, workflow, integrations, API, data systems, reporting, BI, AI, process improvement, web app, UX/UI, etc.
- **Medium-Value (+5 each):** software developer, data analyst, product manager, IT specialist, implementation specialist, etc.
- **Priority:**
  - **High (80-100):** Multiple high-value keywords found.
  - **Medium (50-79):** Some relevant keywords found.
  - **Low (1-49):** General technical or business roles.

## Known Limitations

- **Pagination:** Only scans the current page. You must click through to the next page and scan again.
- **Selectors:** Indeed frequently changes their website structure. If scanning stops working, the selectors in `content.js` may need updating.
- **Dynamic Content:** Some job descriptions are only loaded when a card is clicked. The extension tries to capture what's visible.

## Future Improvements

- Automatic pagination scanning.
- Integration with LinkedIn or other job boards.
- Direct export to CRM (HubSpot, Salesforce) or Notion.
- AI-powered outreach email generation based on job requirements.
- Company website and contact info lookup.
# Ridgetheoryleadscan
