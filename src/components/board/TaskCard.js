'use client';

export default function TaskCard({ task, onClick }) {
  return (
    <div className="task-card" onClick={() => onClick(task)}>
      <div className="task-card-title">{task.title}</div>
      <div className="task-card-meta">
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {task.assignee && <span>{task.assignee.name}</span>}
      </div>
    </div>
  );
}
