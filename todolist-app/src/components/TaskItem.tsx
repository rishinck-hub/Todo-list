import React, { useEffect, useRef, useState } from "react";

type Task = {
  id: string;
  text: string;
  completed: boolean;
};

type Props = {
  task: Task;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (id: string, text: string) => void;
};

export default function TaskItem({ task, onDelete, onToggle, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(task.text);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function save() {
    const t = text.trim();
    if (t.length === 0) return;
    onEdit(task.id, t);
    setEditing(false);
  }

  return (
    <li className={`task ${task.completed ? "completed" : ""}`}>
      <label className="task-main">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark ${task.text} as ${task.completed ? "active" : "completed"}`}
        />

        {!editing ? (
          <span
            className="task-text"
            onDoubleClick={() => setEditing(true)}
            tabIndex={0}
          >
            {task.text}
          </span>
        ) : (
          <input
            ref={inputRef}
            className="task-edit"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") {
                setText(task.text);
                setEditing(false);
              }
            }}
            aria-label={`Edit ${task.text}`}
          />
        )}
      </label>

      <div className="task-actions">
        <button onClick={() => setEditing((s) => !s)} aria-label="Edit task">
          {editing ? "Save" : "Edit"}
        </button>
        <button onClick={() => onDelete(task.id)} aria-label="Delete task">
          Delete
        </button>
      </div>
    </li>
  );
}
