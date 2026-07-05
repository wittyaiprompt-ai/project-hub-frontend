import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import taskReducer from './taskSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      tasks: taskReducer,
    },
  });
