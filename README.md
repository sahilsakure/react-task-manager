# Tidewell – Task Manager (React State Management)

A day-planner style task manager built with **React** and **Vite**.
All app state is handled with React's built-in **Context API + `useReducer`**, with no external state library.

![Planner view](docs/screenshots/planner.png)

![Add task panel](docs/screenshots/add-task.png)

## Features

- Add, edit, delete and complete tasks
- Change a task's status: To do → In progress → Done
- Agenda grouped into **Overdue**, **Today**, **Upcoming** and **Completed**
- Week strip and mini calendar: click a day to see only that day's tasks
- Filter by status and category, and search by title or notes
- Progress card and per-category progress bars
- Form validation (a task needs a name)
- Tasks are saved in the browser (`localStorage`), so they stay after a refresh

## Tech stack

| Part | Used |
|---|---|
| UI library | React 19 |
| Build tool | Vite |
| State management | Context API + `useReducer` |
| Icons | lucide-react |
| Font | Plus Jakarta Sans (via Fontsource) |

## How the state management works

```
Component  ──calls──▶  action helper (e.g. addTask)
                           │
                           ▼
                     dispatch({ type, ... })
                           │
                           ▼
              taskReducer(state, action) ──▶ new state
                           │
                           ▼
        TaskContext.Provider shares the new state
                           │
                           ▼
       every component using useTasks() re-renders
```

1. **One store.** `src/store/TaskContext.jsx` creates the state with `useReducer` and shares it through a Context provider that wraps the whole app in `App.jsx`.
2. **Reducer.** `taskReducer` is the only place where state changes. It takes the current state and an action and returns a new state object without mutating the old one.
3. **Actions.**

   | Action | What it does |
   |---|---|
   | `ADD_TASK` | Adds a new task with the next id |
   | `UPDATE_TASK` | Changes any fields of a task (edit, status) |
   | `TOGGLE_DONE` | Switches a task between done and to do |
   | `DELETE_TASK` | Removes a task |
   | `SET_FILTER` | Changes status / category / search / sort filters |

4. **Derived values.** Counts, the progress percentage, overdue tasks and the filtered list are calculated from the state with `useMemo`. They are not stored separately, so they can never go out of sync.
5. **Custom hook.** Components read the store with `useTasks()` and never touch `dispatch` directly. They call helpers such as `addTask`, `setStatus` and `deleteTask`.
6. **Local vs global state.** Form fields live in local state (`useState` inside `useTaskForm`). Only the finished task is sent to the global store. UI-only state, like the selected day or whether the drawer is open, stays inside the component.
7. **Saving.** A `useEffect` writes the state to `localStorage` after every change, and the reducer's initializer loads it back on start.

## Project structure

```
src/
├── main.jsx                 # Entry point, loads fonts and global CSS
├── App.jsx                  # Wraps the app in <TaskProvider>
├── index.css                # Global reset
├── store/
│   └── TaskContext.jsx      # Context + useReducer store, actions, derived stats
├── hooks/
│   └── useTaskForm.js       # Local form state + validation, sends tasks to the store
├── lib/
│   ├── constants.js         # Categories, priorities, statuses
│   └── dates.js             # Date helpers (today, overdue, labels)
└── designs/tidewell/
    ├── Tidewell.jsx         # Main planner page
    ├── TaskDrawer.jsx       # Slide-in form for adding / editing tasks
    └── Tidewell.css         # Styles
```

## Run it locally

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

To make a production build:

```bash
npm run build
npm run preview
```

## Deployment

The site is deployed to **GitHub Pages** by the workflow in `.github/workflows/deploy.yml` on every push to `main`.
To turn it on: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

Made by **Sahil**
