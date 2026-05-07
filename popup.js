let tabsData = [];
let selectedIndex = 0;
let filteredItems = [];
let isSearchingHistory = false;
let historySearchTimer = null;
let currentQuery = '';

const searchInput = document.getElementById('search-input');
const resultsDiv = document.getElementById('results');

function getHostname(url) {
  try {
    return new URL(url).hostname || url;
  } catch {
    return url;
  }
}

// 初始化：加载所有标签页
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
    windowId: tab.windowId,
    type: 'tab'
  }));
  filteredItems = [...tabsData];
  renderResults();
  searchInput.focus();
});

function renderResults() {
  if (filteredItems.length === 0) {
    if (isSearchingHistory) {
      resultsDiv.innerHTML = `
        <div class="loading">
          <div class="spinner"></div>
          <div>正在搜索历史记录...</div>
        </div>
      `;
    } else {
      resultsDiv.innerHTML = '<div class="no-results">未找到匹配结果</div>';
    }
    return;
  }

  const fragment = document.createDocumentFragment();

  filteredItems.forEach((item, index) => {
    const isHistory = item.type === 'history';
    const favicon = item.favIconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(item.hostname)}&sz=16`;

    const el = document.createElement('div');
    el.className = `tab-item ${index === selectedIndex ? 'active' : ''} ${isHistory ? 'history' : ''}`;
    el.dataset.index = index;
    el.innerHTML = `
      <img src="${favicon}" 
           onerror="this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'">
      <span class="title">${escapeHtml(item.title || item.hostname)}</span>
      <span class="url">${isHistory ? '[历史] ' : ''}${escapeHtml(item.hostname)}</span>
    `;
    el.addEventListener('click', () => {
      openItem(filteredItems[index]);
    });
    fragment.appendChild(el);
  });

  resultsDiv.innerHTML = '';
  resultsDiv.appendChild(fragment);

  const activeEl = resultsDiv.querySelector('.tab-item.active');
  if (activeEl) {
    activeEl.scrollIntoView({ block: 'nearest' });
  }
}

function openItem(item) {
  if (item.type === 'tab') {
    chrome.windows.update(item.windowId, { focused: true }, () => {
      if (chrome.runtime.lastError) {
        console.error('Failed to focus window:', chrome.runtime.lastError);
        return;
      }
      chrome.tabs.update(item.id, { active: true }, () => {
        if (chrome.runtime.lastError) {
          console.error('Failed to activate tab:', chrome.runtime.lastError);
          return;
        }
        window.close();
      });
    });
  } else {
    chrome.tabs.create({ url: item.url, active: true }, () => {
      if (chrome.runtime.lastError) {
        console.error('Failed to open history item:', chrome.runtime.lastError);
        return;
      }
      window.close();
    });
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function searchHistory(query) {
  // 只搜索最近 6 个月，最多 50 条，减少资源占用
  const sixMonthsAgo = Date.now() - 180 * 24 * 60 * 60 * 1000;

  chrome.history.search({
    text: query,
    maxResults: 50,
    startTime: sixMonthsAgo
  }, (results) => {
    if (chrome.runtime.lastError) {
      console.error('History search failed:', chrome.runtime.lastError);
      // 只有当前查询仍是该 query 时才更新 UI
      if (currentQuery === query) {
        isSearchingHistory = false;
        renderResults();
      }
      return;
    }

    // 忽略过期的搜索结果（用户已输入新内容）
    if (currentQuery !== query) return;

    // 去重：相同 URL 只保留最近访问的一条
    const seenUrls = new Set();
    const uniqueResults = [];
    for (const h of results) {
      if (!seenUrls.has(h.url)) {
        seenUrls.add(h.url);
        uniqueResults.push(h);
      }
    }

    filteredItems = uniqueResults.map(h => ({
      id: h.id,
      title: h.title,
      url: h.url,
      hostname: getHostname(h.url),
      favIconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(getHostname(h.url))}&sz=16`,
      visitCount: h.visitCount,
      lastVisitTime: h.lastVisitTime,
      type: 'history'
    }));

    isSearchingHistory = false;
    renderResults();
  });
}

searchInput.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase().trim();
  currentQuery = query;

  // 清除之前的历史记录搜索定时器
  if (historySearchTimer) {
    clearTimeout(historySearchTimer);
    historySearchTimer = null;
  }

  if (!query) {
    filteredItems = [...tabsData];
    isSearchingHistory = false;
    selectedIndex = 0;
    renderResults();
    return;
  }

  // 先搜索标签页
  const tabMatches = tabsData.filter(tab =>
    tab.title.toLowerCase().includes(query) ||
    tab.hostname.toLowerCase().includes(query)
  );

  if (tabMatches.length > 0) {
    // 标签页有匹配，只显示标签页结果（不搜索历史记录）
    filteredItems = tabMatches;
    isSearchingHistory = false;
    selectedIndex = 0;
    renderResults();
  } else {
    // 标签页无匹配，开始搜索历史记录
    filteredItems = [];
    isSearchingHistory = true;
    selectedIndex = 0;
    renderResults(); // 先显示加载中

    // 延迟 150ms 再搜索历史记录，避免输入过程中频繁调用 API
    historySearchTimer = setTimeout(() => {
      searchHistory(query);
    }, 150);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedIndex = Math.min(selectedIndex + 1, filteredItems.length - 1);
    renderResults();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedIndex = Math.max(selectedIndex - 1, 0);
    renderResults();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (filteredItems[selectedIndex]) {
      openItem(filteredItems[selectedIndex]);
    }
  } else if (e.key === 'Escape') {
    window.close();
  }
});
