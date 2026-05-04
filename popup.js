document.addEventListener('DOMContentLoaded', () => {
  const scanBtn = document.getElementById('scanBtn');
  const exportBtn = document.getElementById('exportBtn');
  const clearBtn = document.getElementById('clearBtn');
  const leadCountEl = document.getElementById('leadCount');
  const leadListEl = document.getElementById('leadList');
  const statusMessage = document.getElementById('statusMessage');

  // Load leads on startup
  loadLeads();

  scanBtn.addEventListener('click', async () => {
    statusMessage.innerText = "Scanning page...";
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.url.includes('indeed.com')) {
        statusMessage.innerText = "Please open an Indeed job search page to scan.";
        return;
      }

      chrome.tabs.sendMessage(tab.id, { action: "scan" }, (response) => {
        if (chrome.runtime.lastError) {
          statusMessage.innerText = "Error: Could not connect to page. Refresh the Indeed page and try again.";
          console.error(chrome.runtime.lastError);
          return;
        }

        if (response && response.leads) {
          saveLeads(response.leads);
          statusMessage.innerText = `Scanned ${response.leads.length} leads.`;
        } else {
          statusMessage.innerText = "No leads found on this page.";
        }
      });
    } catch (err) {
      statusMessage.innerText = "Error scanning page.";
      console.error(err);
    }
  });

  exportBtn.addEventListener('click', exportToCSV);

  clearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all saved leads?')) {
      chrome.storage.local.set({ leads: [] }, () => {
        loadLeads();
        statusMessage.innerText = "Leads cleared.";
      });
    }
  });

  async function loadLeads() {
    chrome.storage.local.get(['leads'], (result) => {
      const leads = result.leads || [];
      leadCountEl.innerText = leads.length;
      renderLeads(leads);
    });
  }

  function saveLeads(newLeads) {
    chrome.storage.local.get(['leads'], (result) => {
      let existingLeads = result.leads || [];
      const existingUrls = new Set(existingLeads.map(l => l.jobUrl));

      newLeads.forEach(lead => {
        if (!existingUrls.has(lead.jobUrl)) {
          existingLeads.unshift(lead); // Add to beginning
          existingUrls.add(lead.jobUrl);
        } else {
          // Update existing lead if it's found again
          const index = existingLeads.findIndex(l => l.jobUrl === lead.jobUrl);
          if (index !== -1) {
            existingLeads[index] = { ...existingLeads[index], ...lead };
          }
        }
      });

      chrome.storage.local.set({ leads: existingLeads }, () => {
        loadLeads();
      });
    });
  }

  function renderLeads(leads) {
    leadListEl.innerHTML = '';
    
    // Show last 50 leads in UI for performance
    leads.slice(0, 50).forEach(lead => {
      const card = document.createElement('div');
      card.className = 'lead-card';
      
      const priorityClass = `priority-${lead.priority.toLowerCase()}`;
      
      card.innerHTML = `
        <div class="lead-header">
          <span class="company-name">${escapeHTML(lead.company)}</span>
          <span class="priority-badge ${priorityClass}">${lead.priority}</span>
        </div>
        <a href="${lead.jobUrl}" target="_blank" class="job-title">${escapeHTML(lead.jobTitle)}</a>
        <div class="location">${escapeHTML(lead.location)}</div>
        <div class="reason">${escapeHTML(lead.outreachReason)}</div>
        <div class="keywords">Keywords: ${lead.matchedKeywords.join(', ') || 'None'}</div>
      `;
      
      leadListEl.appendChild(card);
    });

    if (leads.length === 0) {
      leadListEl.innerHTML = '<div class="status">No leads saved yet. Start scanning Indeed!</div>';
    }
  }

  function exportToCSV() {
    chrome.storage.local.get(['leads'], (result) => {
      const leads = result.leads || [];
      if (leads.length === 0) {
        alert('No leads to export.');
        return;
      }

      const headers = ['Company', 'Job Title', 'Location', 'Job URL', 'Score', 'Priority', 'Matched Keywords', 'Outreach Reason', 'Date Scanned'];
      const rows = leads.map(l => [
        l.company,
        l.jobTitle,
        l.location,
        l.jobUrl,
        l.score,
        l.priority,
        l.matchedKeywords.join('; '),
        l.outreachReason,
        l.dateScanned
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(r => r.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `ridge-theory-leads-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function(m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m];
    });
  }
});
