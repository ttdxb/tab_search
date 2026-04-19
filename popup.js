let tabsData = [];
let selectedIndex = 0;
let filteredTabs = [];

const searchInput = document.getElementById('search-input');
const resultsDiv = document.getElementById('results');

function getHostname(url) {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

chrome.tabs.query({}, (tabs) => {
  if (chrome.runtime.lastError) {
    console.error('Failed to query tabs:', chrome.runtime.lastError);
    return;
  }
  tabsData = tabs.map(tab => ({
    id: tab.id,
    title: tab.title,
    url: tab.url,
    hostname: getHostname(tab.url),
    favIconUrl: tab.favIconUrl,
    windowId: tab.windowId
  }));
  filteredTabs = [...tabsData];
  renderResults();
  searchInput.focus();
});

function renderResults() {
  if (filteredTabs.length === 0) {
    resultsDiv.innerHTML = '<div class="no-results">未找到匹配的标签页</div>';
    return;
  }

  resultsDiv.innerHTML = filteredTabs.map((tab, index) => `
    <div class="tab-item ${index === selectedIndex ? 'active' : ''}" data-index="${index}">
      <img src="${tab.favIconUrl || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}" 
           onerror="this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'">
      <span class="title">${escapeHtml(tab.title)}</span>
      <span class="url">${escapeHtml(tab.hostname)}</span>
    </div>
  `).join('');

  document.querySelectorAll('.tab-item').forEach(el => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.dataset.index);
      switchToTab(filteredTabs[idx]);
    });
  });

  const activeEl = document.querySelector('.tab-item.active');
  if (activeEl) {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
}

function switchToTab(tab) {
  chrome.windows.update(tab.windowId, { focused: true }, () => {
    if (chrome.runtime.lastError) {
      console.error('Failed to focus window:', chrome.runtime.lastError);
      return;
    }
    chrome.tabs.update(tab.id, { active: true }, () => {
      if (chrome.runtime.lastError) {
        console.error('Failed to activate tab:', chrome.runtime.lastError);
        return;
      }
      window.close();
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

searchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  if (!query) {
    filteredTabs = [...tabsData];
  } else {
    filteredTabs = tabsData.filter(tab =>
      tab.title.toLowerCase().includes(query) ||
      tab.url.toLowerCase().includes(query) ||
      tab.hostname.toLowerCase().includes(query)
    );
  }
  selectedIndex = 0;
  renderResults();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedIndex = Math.min(selectedIndex + 1, filteredTabs.length - 1);
    renderResults();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedIndex = Math.max(selectedIndex - 1, 0);
    renderResults();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (filteredTabs[selectedIndex]) {
      switchToTab(filteredTabs[selectedIndex]);
    }
  } else if (e.key === 'Escape') {
    window.close();
  }
});
