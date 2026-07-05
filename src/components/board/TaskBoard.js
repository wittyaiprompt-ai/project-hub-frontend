'use client';

import { useEffect, useCallback, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import TaskColumn from './TaskColumn';
import TaskModal from './TaskModal';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Alert from '@/components/ui/Alert';
import { STATUSES } from '@/constants/task';
import {
  setTasks,
  setLoading,
  setError,
  setConnectionStatus,
  addTask,
  updateTask,
  removeTask,
  moveTask,
  resetTasks,
} from '@/store/taskSlice';
import { api, ApiError } from '@/lib/api';
import { notify } from '@/lib/notify';
import {
  connectSocket,
  disconnectSocket,
  joinProject,
  leaveProject,
} from '@/lib/socket';

export default function TaskBoard({ projectId, projectName, members = [], projectOwnerId }) {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const currentUserId = useSelector((state) => state.auth.user?._id);
  const { tasks, loading, error, connectionStatus } = useSelector((state) => state.tasks);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    dispatch(setLoading(true));
    dispatch(setError(null));
    try {
      const res = await api.tasks.list(projectId);
      dispatch(setTasks(res.data));
    } catch (err) {
      dispatch(setError(err instanceof ApiError ? err.message : 'Failed to load tasks'));
    } finally {
      dispatch(setLoading(false));
    }
  }, [projectId, dispatch]);

  useEffect(() => {
    fetchTasks();
    return () => {
      dispatch(resetTasks());
    };
  }, [fetchTasks, dispatch]);

  useEffect(() => {
    if (!token) return;

    let active = true;
    let socket;

    const onConnect = () => {
      dispatch(setConnectionStatus('connected'));
      joinProject(projectId);
    };

    const onDisconnect = () => dispatch(setConnectionStatus('disconnected'));
    const onReconnect = () => dispatch(setConnectionStatus('reconnecting'));
    const onConnectError = () => dispatch(setConnectionStatus('reconnecting'));

    (async () => {
      dispatch(setConnectionStatus('reconnecting'));
      socket = await connectSocket(token);
      if (!active) return;

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);
      socket.on('reconnect_attempt', onReconnect);
      socket.on('connect_error', onConnectError);

      socket.on('task:created', ({ task }) => dispatch(addTask(task)));
      socket.on('task:updated', ({ task }) => dispatch(updateTask(task)));
      socket.on('task:moved', ({ task }) => dispatch(updateTask(task)));
      socket.on('task:deleted', ({ taskId }) => dispatch(removeTask(taskId)));

      if (socket.connected) {
        onConnect();
      }
    })();

    return () => {
      active = false;
      leaveProject(projectId);
      if (socket) {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('reconnect_attempt', onReconnect);
        socket.off('connect_error', onConnectError);
        socket.off('task:created');
        socket.off('task:updated');
        socket.off('task:moved');
        socket.off('task:deleted');
      }
      disconnectSocket();
    };
  }, [token, projectId, dispatch]);

  const handleDropTask = async (taskId, status, order) => {
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === status) return;

    dispatch(moveTask({ taskId, status, order }));

    try {
      await api.tasks.updateStatus(taskId, { status, order });
    } catch (err) {
      fetchTasks();
      const msg = err instanceof ApiError ? err.message : 'Failed to move task';
      dispatch(setError(msg));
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
      dispatch(updateTask(task));
    } else {
      dispatch(addTask(task));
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
        currentUserId={currentUserId}
        projectOwnerId={projectOwnerId}
        onSaved={handleSaved}
        onDeleted={(id) => dispatch(removeTask(id))}
      />
    </>
  );
}
