import { create } from 'zustand';

const normalizeId = (task) => ({
  ...task,
  _id: task._id?.toString?.() || task._id,
  project: task.project?.toString?.() || task.project,
});

export const useTaskStore = create((set, get) => ({
  tasks: [],
  loading: false,
  error: null,
  connectionStatus: 'disconnected',

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setTasks: (tasks) => set({ tasks: tasks.map(normalizeId) }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  addTask: (task) =>
    set((state) => {
      const normalized = normalizeId(task);
      if (state.tasks.some((t) => t._id === normalized._id)) {
        return state;
      }
      return { tasks: [...state.tasks, normalized] };
    }),

  updateTask: (updated) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === (updated._id?.toString?.() || updated._id) ? normalizeId(updated) : t
      ),
    })),

  removeTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== taskId),
    })),

  moveTask: (taskId, status, order) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === taskId ? { ...t, status, order: order ?? t.order } : t
      ),
    })),

  getTasksByStatus: (status) => {
    return get()
      .tasks.filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order);
  },
}));
