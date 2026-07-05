'use client';

import { useMemo } from 'react';
import TaskCard from './TaskCard';
import { useTaskStore } from '@/store/taskStore';

export default function TaskColumn({ status, label, onTaskClick, onDropTask }) {
  const allTasks = useTaskStore((s) => s.tasks);

  const tasks = useMemo(
    () => allTasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order),
    [allTasks, status]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.style.background = 'var(--surface-hover)';
  };

  const handleDragLeave = (e) => {
    e.currentTarget.style.background = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.style.background = '';
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onDropTask(taskId, status, tasks.length);
    }
  };

  return (
    <div className="column">
      <div className="column-header">
        <h3>{label}</h3>
        <span className="column-count">{tasks.length}</span>
      </div>
      <div
        className="column-body"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {tasks.map((task) => (
          <div
            key={task._id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('taskId', task._id)}
          >
            <TaskCard task={task} onClick={onTaskClick} />
          </div>
        ))}
      </div>
    </div>
  );
}
