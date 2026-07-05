'use client';

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import TaskCard from './TaskCard';
import { selectTasksByStatus } from '@/store/taskSlice';

export default function TaskColumn({ status, label, onTaskClick, onDropTask }) {
  const selectColumnTasks = useMemo(() => selectTasksByStatus(status), [status]);
  const tasks = useSelector(selectColumnTasks);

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
