import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'MathAcademy Progress Tracker',
    description: 'Track and analyse your MathAcademy progress with detailed analytics',
    version: '1.0.0',
    permissions: ['storage', 'tabs', 'activeTab'],
    host_permissions: [
      'https://mathacademy.com/*',
      'https://www.mathacademy.com/*',
    ],
  },
  vite: () => ({
    base: './',
  }),
});
