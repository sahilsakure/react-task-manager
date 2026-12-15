import { useMemo, useState } from "react";
import { Sun, House, Plus, Search, Pencil, Trash2, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useTasks } from "../../store/TaskContext";
import { CATEGORIES, STATUSES, categoryColor, statusLabel } from "../../lib/constants";
import { toISO, todayISO, parseISO, relativeLabel, isOverdue } from "../../lib/dates";
import TaskDrawer from "./TaskDrawer";
import "./Tidewell.css";

// Design 3 — day planner: week strip, grouped agenda, calendar and a slide-over form
export default function Tidewell() {
  const { tasks, visibleTasks, stats, filters, setFilter, toggleDone, deleteTask } = useTasks();
  const [drawer, setDrawer] = useState(null); // null | { task }
  const [selectedDay, setSelectedDay] = useState(null); // ISO date or null for all
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const today = todayISO();

  // Monday-to-Sunday of the current week
  const week = useMemo(() => {
    const d = new Date(); const monday = new Date(d);
    monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(monday); x.setDate(monday.getDate() + i); return toISO(x); });
  }, []);

  const dueCount = (iso) => tasks.filter((t) => t.due === iso && t.status !== "done").length;

  const shown = selectedDay ? visibleTasks.filter((t) => t.due === selectedDay) : visibleTasks;
  const groups = [
    { key: "overdue", label: "Overdue", items: shown.filter(isOverdue) },
    { key: "today", label: "Today", items: shown.filter((t) => t.due === today && t.status !== "done") },
    { key: "upcoming", label: "Upcoming", items: shown.filter((t) => t.due > today && t.status !== "done") },
    { key: "done", label: "Completed", items: shown.filter((t) => t.status === "done") },
  ].filter((g) => g.items.length);

  // Month grid for the mini calendar (weeks start on Monday)
  const monthCells = useMemo(() => {
    const first = (month.getDay() + 6) % 7;
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null),
      ...Array.from({ length: days }, (_, i) => toISO(new Date(month.getFullYear(), month.getMonth(), i + 1)))];
  }, [month]);
  const shiftMonth = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  const pickDay = (iso) => setSelectedDay((d) => (d === iso ? null : iso));

  return (
    <div className="tw">
      <nav className="tw-rail">
        <span className="tw-logo"><Sun size={18} /></span>
        <button className="on" aria-label="Home"><House size={19} /></button>
        <button onClick={() => setDrawer({ task: null })} aria-label="New task"><Plus size={19} /></button>
        <span className="tw-rail-avatar">S</span>
      </nav>

      <div className="tw-main">
        <header className="tw-head">
          <div>
            <p className="tw-eyebrow">
              {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <h1>Plan your day, Sahil</h1>
          </div>
          <div className="tw-head-actions">
            <label className="tw-search">
              <Search size={16} />
              <input placeholder="Search your tasks" value={filters.search}
                onChange={(e) => setFilter("search", e.target.value)} />
            </label>
            <button className="tw-btn-dark" onClick={() => setDrawer({ task: null })}><Plus size={16} /> Add task</button>
          </div>
        </header>

        <section className="tw-week">
          {week.map((iso) => {
            const d = parseISO(iso); const n = dueCount(iso);
            return (
              <button key={iso} onClick={() => pickDay(iso)}
                className={`${iso === today ? "today" : ""} ${selectedDay === iso ? "on" : ""}`}>
                <small>{d.toLocaleDateString("en-US", { weekday: "short" })}</small>
                <strong>{d.getDate()}</strong>
                <span className="tw-dots">{Array.from({ length: Math.min(n, 3) }).map((_, i) => <i key={i} />)}</span>
              </button>
            );
          })}
        </section>

        <div className="tw-grid">
          <section className="tw-agenda">
            <div className="tw-agenda-head">
              <h2>{selectedDay ? relativeLabel(selectedDay) : "Agenda"}
                {selectedDay && <button onClick={() => setSelectedDay(null)}>Show all</button>}
              </h2>
              <div className="tw-seg">
                {[{ key: "all", label: "All" }, ...STATUSES].map((s) => (
                  <button key={s.key} className={filters.status === s.key ? "on" : ""}
                    onClick={() => setFilter("status", s.key)}>{s.label}</button>
                ))}
              </div>
            </div>

            {groups.length === 0 && <p className="tw-empty">Nothing here. Enjoy the free time, or add a task.</p>}
            {groups.map((g) => (
              <div key={g.key} className={`tw-group g-${g.key}`}>
                <h3>{g.label}<span>{g.items.length}</span></h3>
                {g.items.map((t) => (
                  <div key={t.id} className={`tw-row ${t.status === "done" ? "done" : ""}`}>
                    <button className="tw-check" onClick={() => toggleDone(t.id)} aria-label="Mark done">
                      {t.status === "done" && <Check size={13} strokeWidth={3} />}
                    </button>
                    <div className="tw-row-body">
                      <strong>{t.title}</strong>
                      <div className="tw-row-meta">
                        <span className="tw-chip" style={{ "--c": categoryColor(t.category) }}>{t.category}</span>
                        <span className={`tw-pri p-${t.priority.toLowerCase()}`}>{t.priority}</span>
                        <span className={isOverdue(t) ? "late" : ""}>{relativeLabel(t.due)}</span>
                        {t.description && <span className="tw-desc">{t.description}</span>}
                      </div>
                    </div>
                    <span className={`tw-status s-${t.status}`}>{statusLabel(t.status)}</span>
                    <div className="tw-row-actions">
                      <button onClick={() => setDrawer({ task: t })} aria-label="Edit"><Pencil size={15} /></button>
                      <button onClick={() => deleteTask(t.id)} aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>

          <aside className="tw-aside">
            <div className="tw-score">
              <p>Overall progress</p>
              <div className="tw-score-num"><strong>{stats.percent}</strong><span>%</span></div>
              <div className="tw-score-bar"><i style={{ width: `${stats.percent}%` }} /></div>
              <small>{stats.done} of {stats.total} tasks done · {stats.dueToday} due today</small>
            </div>

            <div className="tw-card">
              <div className="tw-cal-head">
                <b>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</b>
                <div>
                  <button onClick={() => shiftMonth(-1)} aria-label="Previous month"><ChevronLeft size={16} /></button>
                  <button onClick={() => shiftMonth(1)} aria-label="Next month"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="tw-cal">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <small key={i}>{d}</small>)}
                {monthCells.map((iso, i) => iso ? (
                  <button key={iso} onClick={() => pickDay(iso)}
                    className={`${iso === today ? "today" : ""} ${selectedDay === iso ? "on" : ""}`}>
                    {parseISO(iso).getDate()}
                    {dueCount(iso) > 0 && <i />}
                  </button>
                ) : <span key={`e${i}`} />)}
              </div>
            </div>

            <div className="tw-card">
              <p className="tw-card-title">By category</p>
              {CATEGORIES.map((c) => {
                const all = tasks.filter((t) => t.category === c.key);
                const done = all.filter((t) => t.status === "done").length;
                return (
                  <button key={c.key} className={`tw-cat ${filters.category === c.key ? "on" : ""}`}
                    onClick={() => setFilter("category", filters.category === c.key ? "all" : c.key)}>
                    <span>{c.key}</span><small>{done}/{all.length}</small>
                    <i><em style={{ width: all.length ? `${(done / all.length) * 100}%` : 0, background: c.color }} /></i>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {drawer && <TaskDrawer task={drawer.task} defaultDue={selectedDay} onClose={() => setDrawer(null)} />}
    </div>
  );
}
