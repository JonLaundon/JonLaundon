export default defineBackground(() => {
  console.log('MathAcademy Progress Tracker background worker started');

  // Listen for messages from popup or content scripts
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'GET_DASHBOARD_URL') {
      sendResponse({ url: browser.runtime.getURL('/dashboard.html') });
    }
    return true;
  });
});
