// Scoring keywords and logic
const HIGH_VALUE_KEYWORDS = [
  'automation', 'dashboard', 'CRM', 'internal tools', 'workflow', 
  'integrations', 'API', 'data systems', 'reporting', 'business intelligence', 
  'AI', 'machine learning', 'operations software', 'process improvement', 
  'no-code', 'low-code', 'ERP', 'database', 'custom software', 'web app', 
  'UX', 'UI', 'customer portal', 'admin portal'
];

const MEDIUM_VALUE_KEYWORDS = [
  'software developer', 'web developer', 'frontend', 'backend', 'full stack', 
  'data analyst', 'systems analyst', 'product manager', 'operations manager', 
  'IT specialist', 'technical support', 'implementation specialist', 'business analyst'
];

function scoreLead(lead) {
  const text = (lead.jobTitle + ' ' + (lead.snippet || '')).toLowerCase();
  let score = 10;
  let matchedKeywords = [];

  HIGH_VALUE_KEYWORDS.forEach(kw => {
    if (text.includes(kw.toLowerCase())) {
      score += 15;
      matchedKeywords.push(kw);
    }
  });

  MEDIUM_VALUE_KEYWORDS.forEach(kw => {
    if (text.includes(kw.toLowerCase())) {
      score += 5;
      matchedKeywords.push(kw);
    }
  });

  // Bonus for multiple categories
  if (matchedKeywords.length > 3) score += 10;

  score = Math.min(score, 100);

  let priority = 'Low';
  if (score >= 80) priority = 'High';
  else if (score >= 50) priority = 'Medium';

  let outreachReason = "General tech/business role.";
  if (matchedKeywords.length > 0) {
    outreachReason = `This posting mentions ${matchedKeywords.slice(0, 3).join(', ')}${matchedKeywords.length > 3 ? '...' : ''}, suggesting the company may need ${priority === 'High' ? 'specialized internal tools or workflow software' : 'technical improvements'}.`;
  }

  return {
    score,
    priority,
    matchedKeywords,
    outreachReason
  };
}

// Content Script Listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scan") {
    const leads = scrapeIndeed();
    sendResponse({ leads });
  }
});

function scrapeIndeed() {
  const jobCards = document.querySelectorAll('.job_seen_beacon');
  const results = [];

  jobCards.forEach(card => {
    try {
      const titleEl = card.querySelector('h2.jobTitle a, .jcs-JobTitle');
      const companyEl = card.querySelector('[data-testid="company-name"], .companyName');
      const locationEl = card.querySelector('[data-testid="text-location"], .companyLocation');
      const snippetEl = card.querySelector('.job-snippet, .underlying-snippet');

      if (!titleEl) return;

      const jobTitle = titleEl.innerText.trim();
      const company = companyEl ? companyEl.innerText.trim() : 'Unknown Company';
      const location = locationEl ? locationEl.innerText.trim() : 'Remote / Unknown';
      const jobUrl = titleEl.href.split('?')[0]; // Clean URL
      const snippet = snippetEl ? snippetEl.innerText.trim() : '';

      const leadData = {
        jobTitle,
        company,
        location,
        jobUrl,
        snippet,
        source: 'Indeed',
        dateScanned: new Date().toISOString()
      };

      const scoring = scoreLead(leadData);
      results.push({ ...leadData, ...scoring });
    } catch (err) {
      console.error("Error scraping job card:", err);
    }
  });

  // Also check for detail panel if it's visible (split view)
  const detailPanel = document.querySelector('.jobsearch-JobComponent');
  if (detailPanel) {
    try {
      const titleEl = detailPanel.querySelector('.jobsearch-JobInfoHeader-title');
      const companyEl = detailPanel.querySelector('.jobsearch-InlineCompanyRating div');
      const locationEl = detailPanel.querySelector('.jobsearch-JobInfoHeader-subtitle div:last-child');
      const descriptionEl = detailPanel.querySelector('#jobDescriptionText');

      if (titleEl) {
        const jobTitle = titleEl.innerText.trim();
        const company = companyEl ? companyEl.innerText.trim() : 'Unknown Company';
        const location = locationEl ? locationEl.innerText.trim() : 'Remote / Unknown';
        const jobUrl = window.location.href.split('?')[0];
        const snippet = descriptionEl ? descriptionEl.innerText.slice(0, 500).trim() : '';

        const leadData = {
          jobTitle,
          company,
          location,
          jobUrl,
          snippet,
          source: 'Indeed (Detail)',
          dateScanned: new Date().toISOString()
        };

        const scoring = scoreLead(leadData);
        results.push({ ...leadData, ...scoring });
      }
    } catch (err) {
      console.error("Error scraping detail panel:", err);
    }
  }

  return results;
}
