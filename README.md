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

The main **Timetables** view is read-only, so scrolling never opens an editor. All editing happens in **Quick Add (+)**:

| What | How |
| --- | --- |
| Open the editor | Tap **Quick Add (+)** in the bottom bar. It opens on the day selected in the calendar. Tap **Done** to go back. |
| Pick the day | **Mon–Fri** tabs at the top. |
| Every week, or one date | **Every Tue** edits the weekly schedule; **Only Tue, Dec 1** changes that date only (‹ › change the week). |
| Add a class | Tap any dashed **+ Add Class** slot (Homeroom and Periods 1–8 are all listed). |
| Edit or delete | Tap a class: subject, program, room, teacher, period, time, color, task badge, duplicate, delete. |
| Switch periods | **▲ / ▼** next to a class moves it up or down one period. A class already there swaps places. |
| Bell times | **Times** button (top left of the editor), or **⋮ → Edit Bell Schedule**. Updates every day at once. |
| Undo date changes | In **Only …** mode, **Undo all changes for …** at the bottom restores the weekly schedule for that date. |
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
