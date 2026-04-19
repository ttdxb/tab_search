let tabsData = [];
let selectedIndex = 0;
let filteredTabs = [];

const searchInput = document.getElementById('search-input');
const resultsDiv = document.getElementById('results');

// 获取所有标签页
chrome.tabs.query({}, (tabs) => {
  tabsData = tabs.map(tab => ({
    id: tab.id,
    title: tab.title,
    url: tab.url,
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
      <span class="url">${escapeHtml(new URL(tab.url).hostname)}</span>
    </div>
  `).join('');

  // 点击切换
  document.querySelectorAll('.tab-item').forEach(el => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.dataset.index);
      switchToTab(filteredTabs[idx]);
    });
  });

  // 滚动选中项到可视区域
  const activeEl = document.querySelector('.tab-item.active');
  if (activeEl) {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
}

function switchToTab(tab) {
  chrome.windows.update(tab.windowId, { focused: true }, () => {
    chrome.tabs.update(tab.id, { active: true }, () => {
      window.close();
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 搜索
searchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  if (!query) {
    filteredTabs = [...tabsData];
  } else {
    filteredTabs = tabsData.filter(tab =>
      tab.title.toLowerCase().includes(query)
    );
  }
  selectedIndex = 0;
  renderResults();
});

// 键盘导航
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
