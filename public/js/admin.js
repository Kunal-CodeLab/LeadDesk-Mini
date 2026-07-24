// Admin Dashboard Controller

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn[data-status]');
  const leadsTableBody = document.getElementById('leadsTableBody');
  const logoutBtn = document.getElementById('logoutBtn');
  const exportCsvBtn = document.getElementById('exportCsvBtn');

  // Modal elements
  const leadModalBackdrop = document.getElementById('leadModalBackdrop');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalContent = document.getElementById('modalContent');

  // Stats elements
  const statTotal = document.getElementById('statTotal');
  const statNew = document.getElementById('statNew');
  const statContacted = document.getElementById('statContacted');
  const statClosed = document.getElementById('statClosed');

  let currentStatus = 'All';
  let currentSearch = '';
  let currentLeads = [];
  let searchTimeout = null;

  // Helper for auth headers
  function getAuthHeaders() {
    const token = localStorage.getItem('leaddesk_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // Fetch leads and stats
  async function fetchLeads() {
    try {
      const query = new URLSearchParams();
      if (currentStatus && currentStatus !== 'All') query.append('status', currentStatus);
      if (currentSearch) query.append('search', currentSearch);

      const res = await fetch(`/api/leads?${query.toString()}`, {
        headers: getAuthHeaders()
      });

      if (res.status === 401) {
        window.location.href = '/login';
        return;
      }

      const data = await res.json();

      if (res.ok && data.success) {
        currentLeads = data.leads || [];
        updateStats(data.stats);
        renderTable(currentLeads);
      } else {
        leadsTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--accent-rose);">${data.error || 'Failed to load leads.'}</td></tr>`;
      }
    } catch (err) {
      console.error('Fetch error:', err);
      leadsTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:var(--accent-rose);">Network error loading leads.</td></tr>`;
    }
  }

  function updateStats(stats) {
    if (!stats) return;
    statTotal.textContent = stats.total || 0;
    statNew.textContent = stats.new || 0;
    statContacted.textContent = stats.contacted || 0;
    statClosed.textContent = stats.closed || 0;
  }

  function renderTable(leads) {
    if (!leads || leads.length === 0) {
      leadsTableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; padding:3rem 1rem; color:var(--text-subtle);">
            No leads found matching the selected criteria.
          </td>
        </tr>
      `;
      return;
    }

    leadsTableBody.innerHTML = leads.map(lead => {
      const dateFormatted = new Date(lead.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      return `
        <tr data-lead-id="${lead.id}">
          <td class="lead-cell">
            <div style="font-weight:700; color:var(--text-main); font-size:0.95rem;">${escapeHtml(lead.name)}</div>
            <a href="mailto:${escapeHtml(lead.email)}" style="color:var(--accent-cyan); text-decoration:none; font-size:0.82rem;" onclick="event.stopPropagation();">${escapeHtml(lead.email)}</a>
          </td>
          <td class="lead-cell">
            <span style="font-weight:600; color:var(--text-muted);">${escapeHtml(lead.budget)}</span>
          </td>
          <td class="lead-cell" style="max-width:320px;">
            <div style="color:var(--text-main); font-size:0.85rem; line-height:1.4; background:rgba(0,0,0,0.2); padding:0.5rem 0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border-glass); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
              "${escapeHtml(lead.message)}"
            </div>
          </td>
          <td class="lead-cell" style="color:var(--text-subtle); font-size:0.8rem; white-space:nowrap;">
            ${dateFormatted}
          </td>
          <td class="lead-cell">
            <span class="status-badge ${lead.status}">
              ${lead.status}
            </span>
          </td>
          <td onclick="event.stopPropagation();">
            <select class="status-select" data-id="${lead.id}">
              <option value="New" ${lead.status === 'New' ? 'selected' : ''}>Set: New</option>
              <option value="Contacted" ${lead.status === 'Contacted' ? 'selected' : ''}>Set: Contacted</option>
              <option value="Closed" ${lead.status === 'Closed' ? 'selected' : ''}>Set: Closed</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');

    // Attach row click listeners to open detail modal
    document.querySelectorAll('.leads-table tbody tr').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.getAttribute('data-lead-id');
        const lead = currentLeads.find(l => l.id === id);
        if (lead) openLeadModal(lead);
      });
    });

    // Attach status select listeners
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const leadId = e.target.dataset.id;
        const newStatus = e.target.value;
        await updateStatus(leadId, newStatus);
      });
    });
  }

  // Open Lead Details Modal
  function openLeadModal(lead) {
    const dateFormatted = new Date(lead.created_at).toLocaleString('en-US', {
      dateStyle: 'full',
      timeStyle: 'medium'
    });

    modalContent.innerHTML = `
      <div style="display:flex; justify-space-between; align-items:flex-start; margin-bottom:1.5rem;">
        <div>
          <span class="status-badge ${lead.status}" style="margin-bottom:0.5rem;">${lead.status} Lead</span>
          <h3 style="font-family:var(--font-heading); font-size:1.6rem; font-weight:800;">${escapeHtml(lead.name)}</h3>
          <p style="color:var(--accent-cyan); font-size:0.95rem;">${escapeHtml(lead.email)}</p>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1.5rem; background:rgba(0,0,0,0.25); padding:1rem; border-radius:var(--radius-md); border:1px solid var(--border-glass);">
        <div>
          <div style="font-size:0.75rem; color:var(--text-subtle); text-transform:uppercase; font-weight:700;">Budget Tier</div>
          <div style="font-weight:700; color:var(--text-main); font-size:1rem;">${escapeHtml(lead.budget)}</div>
        </div>
        <div>
          <div style="font-size:0.75rem; color:var(--text-subtle); text-transform:uppercase; font-weight:700;">Submitted Date</div>
          <div style="font-weight:600; color:var(--text-muted); font-size:0.85rem;">${dateFormatted}</div>
        </div>
      </div>

      <div style="margin-bottom:1.5rem;">
        <div style="font-size:0.8rem; color:var(--text-muted); font-weight:700; margin-bottom:0.5rem;">Project Requirements & Message:</div>
        <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-glass); padding:1rem; border-radius:var(--radius-md); font-size:0.95rem; line-height:1.6; color:var(--text-main);">
          ${escapeHtml(lead.message)}
        </div>
      </div>

      <div style="display:flex; gap:1rem; justify-content:flex-end;">
        <a href="mailto:${escapeHtml(lead.email)}?subject=Re:%20Your%20Shopify%20Project%20Inquiry%20-%20Digital%20Heroes" class="btn-nav-primary" style="font-size:0.85rem; display:inline-flex; align-items:center; gap:0.4rem;">
          Reply via Email
        </a>
      </div>
    `;

    leadModalBackdrop.style.display = 'flex';
  }

  // Modal close handlers
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      leadModalBackdrop.style.display = 'none';
    });
  }

  if (leadModalBackdrop) {
    leadModalBackdrop.addEventListener('click', (e) => {
      if (e.target === leadModalBackdrop) {
        leadModalBackdrop.style.display = 'none';
      }
    });
  }

  // CSV Export Handler
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      if (!currentLeads || currentLeads.length === 0) {
        alert('No leads available to export.');
        return;
      }

      const headers = ["Lead ID", "Name", "Email", "Budget Tier", "Message", "Status", "Submitted At"];
      const rows = currentLeads.map(l => [
        `"${l.id}"`,
        `"${l.name.replace(/"/g, '""')}"`,
        `"${l.email.replace(/"/g, '""')}"`,
        `"${l.budget.replace(/"/g, '""')}"`,
        `"${l.message.replace(/"/g, '""')}"`,
        `"${l.status}"`,
        `"${l.created_at}"`
      ]);

      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `LeadDesk_Leads_Report_${currentStatus}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  // Update lead status
  async function updateStatus(id, newStatus) {
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        fetchLeads();
      } else {
        alert(data.error || 'Failed to update status.');
        fetchLeads();
      }
    } catch (err) {
      console.error('Update status error:', err);
      alert('Network error while updating status.');
      fetchLeads();
    }
  }

  // Search input handler with debounce
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    currentSearch = e.target.value.trim();
    searchTimeout = setTimeout(() => {
      fetchLeads();
    }, 300);
  });

  // Status Filter Pills handler
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentStatus = btn.dataset.status;
      fetchLeads();
    });
  });

  // Logout handler
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (err) {}
      localStorage.removeItem('leaddesk_token');
      window.location.href = '/login';
    });
  }

  // Utility to prevent XSS
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Initial load
  fetchLeads();
});
