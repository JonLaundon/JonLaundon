# MathAcademy Progress Tracker

A web dashboard and browser extension for tracking and visualising your [MathAcademy](https://mathacademy.com) learning progress.

## Features

- **Browser Extension**: Syncs activity data from MathAcademy using your authenticated session
- **Overview Dashboard**: XP trends, activity heatmap, course progress, streak tracking
- **Performance Analytics**: XP/minute distribution, performance by activity type and time of day
- **Topic Analysis**: Identify strengths and struggling areas, sortable topic table
- **Course Progress**: Per-course breakdown with XP and topic counts
- **Session Analysis**: Study session detection, weekly heatmap, fatigue detection
- **Insights Engine**: Automated pattern detection with actionable recommendations

## Architecture

```
mathacademy-tracker/
├── extension/          # Browser extension (WXT + React)
│   ├── entrypoints/    # Background worker, content script, popup UI
│   ├── utils/          # API client, IndexedDB storage
│   └── types/          # TypeScript definitions
├── dashboard/          # Web dashboard (Vite + React + Recharts)
│   └── src/
│       ├── components/ # Charts, layout, UI components
│       ├── pages/      # Overview, Performance, Topics, Courses, Sessions
│       ├── hooks/      # Data loading and filtering
│       └── utils/      # Analytics calculations, pattern detection
└── README.md
```

## Tech Stack

- **Extension**: [WXT](https://wxt.dev), React, TypeScript, Dexie.js (IndexedDB)
- **Dashboard**: Vite, React, TypeScript, [Recharts](https://recharts.org), Tailwind CSS
- **Storage**: IndexedDB for local-only persistence (no external servers)

## Getting Started

### Extension

```bash
cd extension
npm install
npm run dev          # Development mode (Chrome)
npm run dev:firefox  # Development mode (Firefox)
npm run build        # Production build
```

### Dashboard

```bash
cd dashboard
npm install
npm run dev      # Start dev server
npm run build    # Production build
```

## Usage

1. Install the browser extension
2. Navigate to [mathacademy.com](https://mathacademy.com) and log in
3. Click the extension icon and press **Sync Activities**
4. Click **Open Dashboard** to view your analytics
5. Use the time range and filter controls to explore your data

## Data & Privacy

All data is stored locally in your browser via IndexedDB. No data is sent to any external server. The extension only reads your MathAcademy activity data using your existing session cookies.
