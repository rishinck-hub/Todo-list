import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import TaskItem from "./components/TaskItem";
import useValidation from "./hooks/useValidation";

type Task = {
  id: string;
  text: string;
  completed: boolean;
};

const TASKS_KEY = "todo.tasks.v1";
const THEME_KEY = "todo.theme.v1";

function App(): JSX.Element {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const raw = localStorage.getItem(TASKS_KEY);
      return raw ? (JSON.parse(raw) as Task[]) : [];
    } catch {
      return [];
    }
  });

  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [message, setMessage] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const t = localStorage.getItem(THEME_KEY);
      return t === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const remaining = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks],
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const { value, setValue, onChange, onBlur, error, touched, isValid } =
    useValidation("", (v) => {
      if (!v || v.trim().length === 0) return "Task cannot be empty";
      if (v.trim().length > 200) return "Task is too long";
      return null;
    });

  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(null), 2500);
      return () => clearTimeout(t);
    }
  }, [message]);

  function addTask(e?: React.FormEvent) {
    e?.preventDefault();
    if (!isValid) return;
    const text = value.trim();
    const newTask: Task = { id: String(Date.now()), text, completed: false };
    setTasks((s) => [newTask, ...s]);
    setValue("");
    setMessage("Task added");
    inputRef.current?.focus();
  }

  function deleteTask(id: string) {
    setTasks((s) => s.filter((t) => t.id !== id));
    setMessage("Task deleted");
  }

  function toggleTask(id: string) {
    setTasks((s) =>
      s.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  }

  function editTask(id: string, text: string) {
    setTasks((s) => s.map((t) => (t.id === id ? { ...t, text } : t)));
    setMessage("Task updated");
  }

  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "active") return !t.completed;
    return t.completed;
  });

  return (
    <div className="app-root">
      <header className="header">
        <h1>Todo</h1>
        <div className="header-controls">
          <p className="summary">
            {remaining} task{remaining !== 1 ? "s" : ""} remaining
          </p>
          <button
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "🌞" : "🌙"}
          </button>
        </div>
      </header>

      <form className="add-form" onSubmit={addTask} noValidate>
        <div className={`field ${error && touched ? "invalid" : ""}`}>
          <input
            ref={inputRef}
            aria-label="Add task"
            placeholder="Add a new task"
            value={value}
            onChange={onChange}
            onBlur={onBlur}
          />
          {error && touched && <div className="error">{error}</div>}
        </div>
        <button type="submit" disabled={!isValid} className="add-btn">
          Add Task
        </button>
      </form>

      <div className="filters" role="tablist" aria-label="Filter tasks">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
        >
          All
        </button>
        <button
          className={filter === "active" ? "active" : ""}
          onClick={() => setFilter("active")}
          aria-pressed={filter === "active"}
        >
          Active
        </button>
        <button
          className={filter === "completed" ? "active" : ""}
          onClick={() => setFilter("completed")}
          aria-pressed={filter === "completed"}
        >
          Completed
        </button>
      </div>

      <ul className="task-list" aria-live="polite">
        {filtered.length === 0 && <li className="empty">No tasks</li>}
        {filtered.map((t) => (
          <TaskItem
            key={t.id}
            task={t}
            onDelete={deleteTask}
            onToggle={toggleTask}
            onEdit={editTask}
          />
        ))}
      </ul>

      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}

export default App;
