export default defineContentScript({
  matches: ['https://mathacademy.com/*', 'https://www.mathacademy.com/*'],
  runAt: 'document_idle',

  main() {
    // Detect the hostname the user is on (mathacademy.com vs www.mathacademy.com)
    const hostname = window.location.hostname;
    browser.storage.local.set({ mathacademyHostname: hostname });
    console.log(`MathAcademy Progress Tracker: detected hostname ${hostname}`);
  },
});
