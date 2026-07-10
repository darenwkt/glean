// Interactive Demo for Glean Website
document.addEventListener('DOMContentLoaded', () => {
  // Mock Data mimicking real clips
  const mockClips = [
    {
      id: '1',
      text: 'git commit -m "feat(clipboard): implement 6-month full text search with SQLite index"',
      app: 'Terminal',
      type: 'code',
      lang: 'shell',
      time: 'Just now',
      chars: 88,
      isPinned: true
    },
    {
      id: '2',
      text: '#3b82f6',
      app: 'Figma',
      type: 'color',
      time: '12 minutes ago',
      chars: 7,
      isPinned: false
    },
    {
      id: '3',
      text: 'https://github.com/darenwkt/glean',
      app: 'Safari',
      type: 'url',
      time: '1 hour ago',
      chars: 33,
      isPinned: false
    },
    {
      id: '4',
      text: 'const handleCopy = async (text: string) => {\n  await navigator.clipboard.writeText(text);\n  showToast("Copied to clipboard!");\n};',
      app: 'VS Code',
      type: 'code',
      lang: 'typescript',
      time: '2 hours ago',
      chars: 122,
      isPinned: true
    },
    {
      id: '5',
      text: 'darenwkt@google.com',
      app: 'Slack',
      type: 'text',
      time: 'Yesterday',
      chars: 19,
      isPinned: false
    },
    {
      id: '6',
      text: 'rgba(124, 58, 237, 0.4)',
      app: 'Figma',
      type: 'color',
      time: '2 days ago',
      chars: 23,
      isPinned: false
    },
    {
      id: '7',
      text: '{\n  "name": "glean-clipboard-history",\n  "version": "1.0.0",\n  "private": true\n}',
      app: 'VS Code',
      type: 'code',
      lang: 'json',
      time: '3 days ago',
      chars: 82,
      isPinned: false
    }
  ];

  let activeCategory = 'all';
  let searchQuery = '';
  let selectedClipId = '1'; // Select first by default

  const searchInput = document.getElementById('sim-search');
  const clipListContainer = document.getElementById('sim-clip-list');
  const detailPane = document.getElementById('sim-detail-pane');
  const statsLabel = document.getElementById('sim-stats');
  const categoryButtons = document.querySelectorAll('.filter-chip');

  // Initialize
  renderClips();
  renderDetail(selectedClipId);

  // Search Input Listener
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderClips();
  });

  // Category Filter Listener
  categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      categoryButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-category');
      renderClips();
    });
  });

  // Filter clips based on category and query
  function getFilteredClips() {
    return mockClips.filter(clip => {
      const matchesCategory = activeCategory === 'all' || clip.type === activeCategory;
      const matchesQuery = clip.text.toLowerCase().includes(searchQuery) || 
                           clip.app.toLowerCase().includes(searchQuery) ||
                           (clip.lang && clip.lang.toLowerCase().includes(searchQuery));
      return matchesCategory && matchesQuery;
    });
  }

  // Render Left Hand List
  function renderClips() {
    const filtered = getFilteredClips();
    clipListContainer.innerHTML = '';
    
    statsLabel.textContent = `${filtered.length} clip${filtered.length === 1 ? '' : 's'}`;

    if (filtered.length === 0) {
      clipListContainer.innerHTML = `
        <div style="padding: 20px; text-align: center; color: var(--text-tertiary); font-size: 0.85rem;">
          No clips found matching filters
        </div>
      `;
      return;
    }

    filtered.forEach(clip => {
      const item = document.createElement('div');
      item.className = `sim-item ${clip.id === selectedClipId ? 'selected' : ''}`;
      
      // Determine badge class
      let badgeClass = 'badge-text';
      if (clip.type === 'code') badgeClass = 'badge-code';
      if (clip.type === 'color') badgeClass = 'badge-color';
      if (clip.type === 'url') badgeClass = 'badge-url';

      item.innerHTML = `
        <div class="sim-item-header">
          <div class="item-app-meta">
            <span>${clip.app}</span>
            <span>•</span>
            <span>${clip.time}</span>
          </div>
          <span class="item-badge ${badgeClass}">${clip.type}</span>
        </div>
        <div class="sim-item-preview">${escapeHtml(clip.text.trim())}</div>
      `;

      item.addEventListener('click', () => {
        selectedClipId = clip.id;
        // Update selection styling
        document.querySelectorAll('.sim-item').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
        renderDetail(clip.id);
      });

      clipListContainer.appendChild(item);
    });
  }

  // Render Right Hand Detail Pane
  function renderDetail(id) {
    const clip = mockClips.find(c => c.id === id);
    if (!clip) {
      detailPane.innerHTML = `
        <div class="detail-empty">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 17v-5M12 7h.01"/>
          </svg>
          <p>Select a clip to view full details</p>
        </div>
      `;
      return;
    }

    let customContentHTML = '';
    
    if (clip.type === 'color') {
      customContentHTML = `
        <div class="color-preview-block" style="background-color: ${clip.text};">
          <span class="color-val-tag">${clip.text}</span>
        </div>
      `;
    }

    let actionBtnHTML = '';
    if (clip.type === 'url') {
      actionBtnHTML = `
        <a href="${clip.text}" target="_blank" rel="noopener" class="btn-icon">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          Open Link
        </a>
      `;
    }

    detailPane.innerHTML = `
      <div class="detail-header">
        <div class="detail-title">
          <div class="detail-app-icon">${clip.app[0]}</div>
          <div class="detail-app-name">${clip.app}</div>
        </div>
        <span class="detail-time">${clip.time}</span>
      </div>

      <div class="detail-content-scroll">
        <div class="detail-actions">
          <button class="btn-icon btn-copy-action">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            <span>Copy to Clipboard</span>
          </button>
          ${actionBtnHTML}
          <button class="btn-icon">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            <span>${clip.isPinned ? 'Unpin' : 'Pin'}</span>
          </button>
        </div>

        <div class="detail-body">
          ${customContentHTML}
          <div class="detail-text-box">${escapeHtml(clip.text)}</div>

          <table class="meta-table">
            <tr>
              <td class="meta-label">App Origin</td>
              <td class="meta-value">${clip.app}</td>
            </tr>
            <tr>
              <td class="meta-label">Type</td>
              <td class="meta-value" style="text-transform: capitalize;">${clip.type}</td>
            </tr>
            ${clip.lang ? `
            <tr>
              <td class="meta-label">Language</td>
              <td class="meta-value" style="text-transform: uppercase;">${clip.lang}</td>
            </tr>
            ` : ''}
            <tr>
              <td class="meta-label">Character Count</td>
              <td class="meta-value">${clip.chars} characters</td>
            </tr>
          </table>
        </div>
      </div>
    `;

    // Dynamic copy button simulation logic
    const copyBtn = detailPane.querySelector('.btn-copy-action');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const textSpan = copyBtn.querySelector('span');
        const originalText = textSpan.textContent;
        navigator.clipboard.writeText(clip.text).then(() => {
          textSpan.textContent = 'Copied!';
          copyBtn.style.borderColor = 'var(--accent-green)';
          copyBtn.style.color = 'var(--accent-green)';
          setTimeout(() => {
            textSpan.textContent = originalText;
            copyBtn.style.borderColor = '';
            copyBtn.style.color = '';
          }, 1500);
        }).catch(err => {
          console.error('Failed to copy text: ', err);
        });
      });
    }
  }

  // Helper function to escape HTML special characters
  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
