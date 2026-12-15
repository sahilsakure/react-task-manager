import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { addDays, isOverdue, isDueToday } from "../lib/dates";

const STORAGE_KEY = "sahil-task-manager";
const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

// ---------- Initial state (due dates are relative to today) ----------
function createInitialState() {
  const seed = [
    ["Finish internship weekly report", "Summarise this week's work for the mentor.", "Work", "High", "inprogress", 0],
    ["Read React docs on useReducer", "Go through the reducer and context pages.", "Study", "High", "todo", 0],
    ["Pay electricity bill", "Due on the 11th; pay online.", "Personal", "High", "todo", -1],
    ["Practice 5 DSA problems", "Arrays and sliding window.", "Study", "Medium", "inprogress", 1],
    ["Prepare slides for project demo", "8–10 slides, include screenshots.", "Work", "Medium", "todo", 2],
    ["Plan weekend trip", "Shortlist places and check train timings.", "Other", "Low", "todo", 4],
    ["Evening run", "5 km easy pace.", "Personal", "Low", "done", -1],
    ["Review teammate's pull request", "Check the form validation changes.", "Work", "Low", "done", -2],
  ];
  return {
    tasks: seed.map(([title, description, category, priority, status, offset], i) => ({
      id: i + 1, title, description, category, priority, status,
      due: addDays(offset), createdAt: Date.now() - (seed.length - i) * 60000,
    })),
    filters: { status: "all", category: "all", search: "", sort: "due" },
    nextId: seed.length + 1,
  };
}

// ---------- Reducer: the only place where state changes ----------
function taskReducer(state, action) {
  switch (action.type) {
    case "ADD_TASK":
      return {
        ...state,
        tasks: [...state.tasks, { status: "todo", ...action.task, id: state.nextId, createdAt: Date.now() }],
        nextId: state.nextId + 1,
      };
    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.changes } : t)),
      };
    case "TOGGLE_DONE":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
        ),
      };
    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case "SET_FILTER":
      return { ...state, filters: { ...state.filters, [action.key]: action.value } };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

// Load saved state from the browser, fall back to the starter tasks
function init() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* storage unavailable: start fresh */ }
  return createInitialState();
}

// ---------- Context + Provider ----------
const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, undefined, init);

  // Save after every change
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  // Derived values are computed from state, never stored
  const stats = useMemo(() => {
    const count = (fn) => state.tasks.filter(fn).length;
    const total = state.tasks.length;
    const done = count((t) => t.status === "done");
    return {
      total, done,
      todo: count((t) => t.status === "todo"),
      inprogress: count((t) => t.status === "inprogress"),
      overdue: count(isOverdue),
      dueToday: count((t) => isDueToday(t) && t.status !== "done"),
      percent: total ? Math.round((done / total) * 100) : 0,
    };
  }, [state.tasks]);

  const visibleTasks = useMemo(() => {
    const { status, category, search, sort } = state.filters;
    const q = search.trim().toLowerCase();
    return state.tasks
      .filter((t) => status === "all" || t.status === status)
      .filter((t) => category === "all" || t.category === category)
      .filter((t) => !q || `${t.title} ${t.description}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "priority" ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
        : sort === "newest" ? b.createdAt - a.createdAt
        : a.due.localeCompare(b.due)
      );
  }, [state.tasks, state.filters]);

  // Action helpers: components call these instead of building action objects
  const actions = useMemo(() => ({
    addTask: (task) => dispatch({ type: "ADD_TASK", task }),
    updateTask: (id, changes) => dispatch({ type: "UPDATE_TASK", id, changes }),
    setStatus: (id, status) => dispatch({ type: "UPDATE_TASK", id, changes: { status } }),
    toggleDone: (id) => dispatch({ type: "TOGGLE_DONE", id }),
    deleteTask: (id) => dispatch({ type: "DELETE_TASK", id }),
    setFilter: (key, value) => dispatch({ type: "SET_FILTER", key, value }),
  }), []);

  const value = { ...state, stats, visibleTasks, ...actions };
  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// ---------- Custom hook ----------
export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used inside <TaskProvider>");
  return ctx;
}
