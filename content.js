// Clocktower Lobby Viewer Content Script
// Runs on clocktower game pages for potential future enhancements

// Listen for messages from the popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPageInfo') {
    // Return page information
    sendResponse({
      title: document.title,
      url: window.location.href,
      textContent: document.body.innerText
    });
  }
  return true; // Keep the message channel open for async response
});

// You can add additional functionality here that needs to run automatically
// For example: monitoring page changes, highlighting content, etc.

console.log('Clocktower Lobby Viewer extension loaded');
