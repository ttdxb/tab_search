chrome.commands.onCommand.addListener((command) => {
  if (command === 'open-search') {
    chrome.windows.getCurrent((win) => {
      chrome.windows.create({
        url: chrome.runtime.getURL('popup.html'),
        type: 'popup',
        width: 600,
        height: 400,
        left: Math.round(win.left + win.width / 2 - 300),
        top: Math.round(win.top + win.height / 2 - 200)
      });
    });
  }
});
