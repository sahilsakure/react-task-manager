import { useEffect } from "react";
import { X } from "lucide-react";
import { useTaskForm } from "../../hooks/useTaskForm";
import { CATEGORIES, PRIORITIES, STATUSES } from "../../lib/constants";

// Slide-over panel used for both creating and editing a task
export default function TaskDrawer({ task, defaultDue, onClose }) {
  const defaults = defaultDue ? { due: defaultDue } : {};
  const { form, setForm, field, submit, error, isEdit } = useTaskForm({ task, defaults, onDone: onClose });
  const pick = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="tw-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="tw-drawer" onSubmit={submit}>
        <div className="tw-drawer-head">
          <p>{isEdit ? "Edit task" : "New task"}</p>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <input autoFocus className="tw-drawer-title" placeholder="What needs doing?" {...field("title")} />
        {error && <em className="tw-error">{error}</em>}
        <textarea rows={3} className="tw-drawer-desc" placeholder="Add notes or a short description" {...field("description")} />

        <div className="tw-fieldset">
          <span>Category</span>
          <div className="tw-pills">
            {CATEGORIES.map((c) => (
              <button type="button" key={c.key} style={{ "--c": c.color }}
                className={form.category === c.key ? "on" : ""} onClick={() => pick("category", c.key)}>
                <i />{c.key}
              </button>
            ))}
          </div>
        </div>

        <div className="tw-fieldset">
          <span>Priority</span>
          <div className="tw-seg wide">
            {PRIORITIES.map((p) => (
              <button type="button" key={p} className={form.priority === p ? "on" : ""} onClick={() => pick("priority", p)}>{p}</button>
            ))}
          </div>
        </div>

        <div className="tw-fieldset">
          <span>Status</span>
          <div className="tw-seg wide">
            {STATUSES.map((s) => (
              <button type="button" key={s.key} className={form.status === s.key ? "on" : ""} onClick={() => pick("status", s.key)}>{s.label}</button>
            ))}
          </div>
        </div>

        <label className="tw-fieldset">
          <span>Due date</span>
          <input type="date" className="tw-date" {...field("due")} />
        </label>

        <div className="tw-drawer-foot">
          <button type="button" className="tw-btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" className="tw-btn-dark">{isEdit ? "Save changes" : "Add to plan"}</button>
        </div>
      </form>
    </div>
  );
}
