import { io } from 'socket.io-client';
import { ensureBackendReady } from './wakeBackend';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const getSocket = () => socket;

export const connectSocket = async (token) => {
  if (socket?.connected) return socket;

  await ensureBackendReady();

  if (socket) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 15,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 10000,
    timeout: 20000,
    transports: ['polling', 'websocket'],
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinProject = (projectId) => {
  if (socket?.connected) {
    socket.emit('project:join', { projectId });
  }
};

export const leaveProject = (projectId) => {
  if (socket?.connected) {
    socket.emit('project:leave', { projectId });
  }
};

export const moveTaskSocket = (taskId, status, order) => {
  if (socket?.connected) {
    socket.emit('task:move', { taskId, status, order });
  }
};
