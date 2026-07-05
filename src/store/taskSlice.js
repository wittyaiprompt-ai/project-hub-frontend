import { createSlice } from '@reduxjs/toolkit';

const normalizeId = (task) => ({
  ...task,
  _id: task._id?.toString?.() || task._id,
  project: task.project?.toString?.() || task.project,
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    loading: false,
    error: null,
    connectionStatus: 'disconnected',
  },
  reducers: {
    setConnectionStatus(state, action) {
      state.connectionStatus = action.payload;
    },
    setTasks(state, action) {
      state.tasks = action.payload.map(normalizeId);
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    addTask(state, action) {
      const normalized = normalizeId(action.payload);
      if (state.tasks.some((t) => t._id === normalized._id)) return;
      state.tasks.push(normalized);
    },
    updateTask(state, action) {
      const normalized = normalizeId(action.payload);
      const idx = state.tasks.findIndex((t) => t._id === normalized._id);
      if (idx !== -1) state.tasks[idx] = normalized;
    },
    removeTask(state, action) {
      state.tasks = state.tasks.filter((t) => t._id !== action.payload);
    },
    moveTask(state, action) {
      const { taskId, status, order } = action.payload;
      const task = state.tasks.find((t) => t._id === taskId);
      if (task) {
        task.status = status;
        if (order !== undefined) task.order = order;
      }
    },
    resetTasks(state) {
      state.tasks = [];
      state.error = null;
    },
  },
});

export const {
  setConnectionStatus,
  setTasks,
  setLoading,
  setError,
  addTask,
  updateTask,
  removeTask,
  moveTask,
  resetTasks,
} = taskSlice.actions;

export const selectTasks = (state) => state.tasks.tasks;
export const selectTasksByStatus = (status) => (state) =>
  state.tasks.tasks
    .filter((t) => t.status === status)
    .sort((a, b) => a.order - b.order);

export default taskSlice.reducer;
