import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Tipos basados en tu API
interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  data: User;
  errors: string[];
}

// Estado inicial
const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isLoading: false,
  error: null,
  isAuthenticated: !!localStorage.getItem('token'),
};

// Configurar axios para tu API
const API_BASE_URL = 'https://localhost:7142';

// Configurar axios globalmente
axios.defaults.timeout = 15000; // 15 segundos
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Interceptor para agregar token automáticamente
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Thunk para login real
export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      console.log('🔐 Intentando login con API...');
      console.log('URL:', `${API_BASE_URL}/api/Auth/login`);
      console.log('Credenciales:', { username: credentials.username, password: '***' });
      
      const response = await axios.post(`${API_BASE_URL}/api/Auth/login`, credentials, {
        headers: {
          'Content-Type': 'application/json',
        },
        // Ignorar certificados SSL en desarrollo
        httpsAgent: false,
      });
      
      console.log('✅ Respuesta del servidor:', response.data);
      
      if (response.data.success) {
        // Guardar token si viene en la respuesta
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        } else {
          // Token temporal para desarrollo
          localStorage.setItem('token', `api-token-${credentials.username}-${Date.now()}`);
        }
        return response.data;
      } else {
        return rejectWithValue(response.data.message || 'Credenciales incorrectas');
      }
    } catch (error: any) {
      console.error('❌ Error en login:', error);
      
      // Manejar diferentes tipos de errores
      if (error.code === 'ECONNREFUSED') {
        return rejectWithValue('🚫 No se puede conectar al servidor. ¿Está ejecutándose la API en https://localhost:7142?');
      }
      
      if (error.code === 'ENOTFOUND' || error.code === 'ECONNRESET') {
        return rejectWithValue('🌐 Error de red. Verifica la conexión.');
      }
      
      if (error.response?.status === 401) {
        return rejectWithValue('🔑 Usuario o contraseña incorrectos');
      }
      
      if (error.response?.status === 500) {
        return rejectWithValue('⚠️ Error interno del servidor (500). Revisa los logs del backend.');
      }
      
      if (error.response?.status === 404) {
        return rejectWithValue('🔍 Endpoint no encontrado. Verifica que /api/Auth/login existe.');
      }
      
      // Error genérico con más información
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.title ||
                          error.message || 
                          'Error desconocido';
      
      return rejectWithValue(`❌ Error: ${errorMessage}`);
    }
  }
);

// Thunk para verificar token
export const verifyUser = createAsyncThunk<
  LoginResponse,
  void,
  { rejectValue: string }
>(
  'auth/verify',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('No hay token');
      }

      console.log('🔍 Verificando token...');
      
      const response = await axios.get(`${API_BASE_URL}/api/Auth/verify`);
      
      console.log('✅ Token verificado:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error verificando token:', error);
      localStorage.removeItem('token');
      return rejectWithValue('Token inválido');
    }
  }
);

// Slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      console.log('👋 Cerrando sesión...');
      localStorage.removeItem('token');
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        console.log('⏳ Login en progreso...');
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.data;
        state.token = localStorage.getItem('token');
        state.isAuthenticated = true;
        state.error = null;
        console.log('✅ Login exitoso:', action.payload.data);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error en login';
        state.isAuthenticated = false;
        console.log('❌ Login falló:', action.payload);
      })
      // Verify cases
      .addCase(verifyUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(verifyUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.data;
        state.isAuthenticated = true;
      })
      .addCase(verifyUser.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;