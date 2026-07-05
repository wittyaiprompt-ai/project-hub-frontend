'use client';

import { useEffect, useCallback, useState } from 'react';
import Link from 'next/link';
import TaskColumn from './TaskColumn';
import TaskModal from './TaskModal';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { STATUSES } from '@/constants/task';
import { useTaskStore } from '@/store/taskStore';
import { useAuthStore } from '@/store/authStore';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';
import {
  connectSocket,
  disconnectSocket,
  joinProject,
  leaveProject,
} from '@/lib/socket';

export default function TaskBoard({ projectId, projectName, members = [] }) {
  const { token } = useAuthStore();
  const {
    tasks,
    loading,
    error,
    connectionStatus,
    setTasks,
    setLoading,
    setError,
    setConnectionStatus,
    addTask,
    updateTask,
    removeTask,
    moveTask,
  } = useTaskStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.tasks.list(projectId);
      setTasks(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [projectId, setTasks, setLoading, setError]);

  useEffect(() => {
    fetchTasks();

    return () => {
      setTasks([]);
    };
  }, [fetchTasks, setTasks]);

  useEffect(() => {
    if (!token) return;

    const socket = connectSocket(token);

    const onConnect = () => {
      setConnectionStatus('connected');
      joinProject(projectId);
    };

    const onDisconnect = () => setConnectionStatus('disconnected');
    const onReconnect = () => setConnectionStatus('reconnecting');

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('reconnect_attempt', onReconnect);

    socket.on('task:created', ({ task }) => addTask(task));
    socket.on('task:updated', ({ task }) => updateTask(task));
    socket.on('task:moved', ({ task }) => updateTask(task));
    socket.on('task:deleted', ({ taskId }) => removeTask(taskId));

    if (socket.connected) {
      onConnect();
    }

    return () => {
      leaveProject(projectId);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('reconnect_attempt', onReconnect);
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:moved');
      socket.off('task:deleted');
      disconnectSocket();
    };
  }, [token, projectId, addTask, updateTask, removeTask, setConnectionStatus]);

  const handleDropTask = async (taskId, status, order) => {
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === status) return;

    moveTask(taskId, status, order);

    try {
      await api.tasks.updateStatus(taskId, { status, order });
    } catch (err) {
      fetchTasks();
      const msg = err instanceof ApiError ? err.message : 'Failed to move task';
      setError(msg);
      notify.error(msg);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  const handleNewTask = () => {
    setSelectedTask(null);
    setModalOpen(true);
  };

  const handleSaved = (task) => {
    const exists = tasks.some((t) => t._id === task._id);
    if (exists) {
      updateTask(task);
    } else {
      addTask(task);
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="loading-screen">
        <Spinner large />
      </div>
    );
  }

  return (
    <>
      <div className="board-toolbar">
        <Link href="/projects" className="back-link">
          ← Projects
        </Link>
        <span style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>{projectName}</span>
        <div style={{ marginLeft: 'auto' }}>
          <Button onClick={handleNewTask}>Add Task</Button>
        </div>
      </div>

      {error && <Alert>{error}</Alert>}

      <div className="board">
        {STATUSES.map(({ key, label }) => (
          <TaskColumn
            key={key}
            status={key}
            label={label}
            onTaskClick={handleTaskClick}
            onDropTask={handleDropTask}
          />
        ))}
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        task={selectedTask}
        members={members}
        onSaved={handleSaved}
        onDeleted={removeTask}
      />
    </>
  );
}
