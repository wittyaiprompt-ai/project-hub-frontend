import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/lib/api';

export const loginUser = createAsyncThunk('auth/login', async (credentials) => {
  const res = await api.auth.login(credentials);
  const { user, token } = res.data;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  return { user, token };
});

export const registerUser = createAsyncThunk('auth/register', async (data) => {
  const res = await api.auth.register(data);
  const { user, token } = res.data;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  return { user, token };
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    loading: true,
    error: null,
  },
  reducers: {
    initFromStorage(state) {
      try {
        const token = localStorage.getItem('token');
        const userRaw = localStorage.getItem('user');

        if (token && userRaw) {
          state.token = token;
          state.user = JSON.parse(userRaw);
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      state.loading = false;
    },
    logout(state) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      state.user = null;
      state.token = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.error = action.error.message;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export const { initFromStorage, logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
