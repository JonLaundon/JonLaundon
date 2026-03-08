# Installing Siftly via Claude Code — Step-by-Step

[Siftly on GitHub](https://github.com/viperrcrypto/Siftly)

---

## Step 1 — Prerequisites

Before anything else, confirm you have the following installed on your machine:

- **Node.js 18 or higher** — check by running `node -v` in your terminal. If it's missing, download it from [nodejs.org](https://nodejs.org).
- **Claude Code CLI** — if you want zero-config AI (no API key needed). Install it and sign in with your Claude account. You can verify it's active later.
- **Git** — to clone the repo.

---

## Step 2 — Clone the Repository

Open your terminal and run:

```bash
git clone https://github.com/viperrcrypto/Siftly.git
cd Siftly
```

---

## Step 3 — Choose Your Setup Method

### Recommended — One Command (`start.sh`)

This handles everything automatically: installs dependencies, sets up the database, checks your Claude CLI auth, and opens the app in your browser.

```bash
./start.sh
```

If you get a permissions error, make the script executable first:

```bash
chmod +x start.sh
./start.sh
```

### Alternative — Manual Setup

If you prefer to run each step yourself:

```bash
npm install                  # installs all dependencies
npx prisma generate          # generates the Prisma database client
npx prisma db push           # creates the local SQLite database
npx next dev                 # starts the development server
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Claude Code Option

If you're running this directly inside Claude Code, it will read the `CLAUDE.md` file in the project automatically and know how to proceed. From inside Claude Code just point it at the folder:

```bash
claude Siftly/
```

---

## Step 4 — Verify AI Authentication

Once the app is running, visit [http://localhost:3000/settings](http://localhost:3000/settings) and look for one of the following:

- A green **"Claude CLI detected — no API key needed"** badge — this means your existing Claude subscription is being used automatically. Nothing else to configure.
- If no badge appears, you are not signed into Claude Code CLI, or you're on Linux/Windows where keychain auth isn't supported. In that case, paste an Anthropic API key directly into the Settings page.

To get an API key if needed: go to [console.anthropic.com](https://console.anthropic.com), create a key, and paste it into Settings. New accounts get $5 free credit — enough for thousands of bookmarks.

You can also verify CLI auth directly by running this in your terminal:

```bash
curl http://localhost:3000/api/settings/cli-status
```

A healthy response looks like: `{"available": true, "subscriptionType": "max", "expired": false}`

---

## Step 5 — Import Your Twitter/X Bookmarks

Navigate to the **Import** page in the sidebar. You have two options:

### Bookmarklet (easier)

1. Drag the **"Export X Bookmarks"** button from the Import page to your browser's bookmark bar
2. Go to `x.com/i/bookmarks` while logged into X
3. Click the bookmarklet — a purple control panel appears on the page
4. Click **"▶ Auto-scroll"** and wait for it to capture all your bookmarks
5. Click **"Export N bookmarks"** — a `bookmarks.json` file downloads
6. Back in Siftly, upload that file on the Import page

### Browser Console (alternative)

1. Go to `x.com/i/bookmarks`
2. Open DevTools with `F12` (Windows/Linux) or `⌘⌥J` (Mac), go to the **Console** tab
3. Copy the script shown on the Siftly Import page, paste it into the console, and press Enter
4. Follow the same auto-scroll and export steps as above

---

## Step 6 — Run the AI Pipeline

Categorization starts automatically after import. If you want to trigger it manually, you can do so from the **Import** page, the **Mindmap** page, or the **Categorize** page in the sidebar.

The pipeline runs four stages in sequence — entity extraction (free, no API calls), vision analysis, semantic tagging, and categorization. It's incremental, so if it's interrupted it picks up where it left off.

---

## Common Issues

| Problem | Solution |
|---|---|
| `./start.sh` does nothing or throws a permission error | Run `chmod +x start.sh` first |
| Port 3000 already in use | Stop whatever is running on that port, or start manually with `npx next dev -p 3001` |
| "Claude CLI detected" badge not showing on macOS | Open a new terminal, run `claude --version` to confirm Claude Code CLI is installed, then restart the dev server |
| On Linux or Windows with no CLI auth | Add your API key in Settings. The CLI keychain method only works on macOS |
| Database errors after schema changes | Run `npx prisma db push` again to sync |
| Prisma client not found | Run `npx prisma generate` before starting the server |

---

Once you're past Step 6 and the pipeline has finished, the app is fully operational — you can browse, search with natural language, and explore your bookmarks in the mindmap view.
