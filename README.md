# Timetables

A mobile-first timetable PWA built with React, Vite, Tailwind CSS and Lucide icons.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (also on your LAN IP for testing on a phone)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build (service worker on)
```

## Editing your timetable

| What | How |
| --- | --- |
| Edit a class | Tap any card to open the editor: subject, program, room, teacher, period, times, color, task badge. |
| This week only, or every week | In the editor, choose **All Mondays** (the weekly template) or **Only Mon, Dec 7** (a change for that date only). |
| Add a class | Tap **Quick Add (+)** or a dashed "Free" slot. |
| Duplicate | In the editor, open **Duplicate to another day…** and pick a weekday (repeats every week) or a single date. |
| Bell times | **⋮ → Edit Bell Schedule**. Every class that uses its period's bell time updates on every day. |
| Search | **Search** tab: filter by subject, teacher or room. Tap a result to jump to that class. |
| Week overview | **Calendar** tab: the whole week as a grid. |
| Backup / restore | **⋮ → Export JSON / Import JSON / Reset to Default**. |
| Change days | Tap a date, swipe the calendar (by month, or by week when collapsed), or swipe the class list (by day). |

Edits save to `localStorage` automatically.

## Bulk-editing in code

All default data lives in **`src/data/defaultSchedule.ts`**: the bell schedule and the weekly classes, one line per class.
After editing it, use **⋮ → Reset to Default** in the app to load it. Saved browser edits take priority until you reset.

## Install on iPhone

Deploy `dist/` to any HTTPS static host (Netlify, Vercel, GitHub Pages…), open it in Safari,
tap **Share → Add to Home Screen**. It opens full-screen with its own icon and works offline.
Icons are in `public/icons/` (`icon.svg` is the source).
