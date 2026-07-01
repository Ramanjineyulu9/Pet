import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();
const API = 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [businessType, setBusinessType] = useState(localStorage.getItem('businessType') || 'restaurant');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Axios interceptor for appending token globally
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Initial silent login
    if (token) {
      axios.get(`${API}/auth/me`)
        .then(res => {
          setUser(res.data.user);
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
    };
  }, [token]);

  const login = async (username, password, selectedType = 'restaurant') => {
    try {
      const res = await axios.post(`${API}/auth/login`, { username, password });
      setToken(res.data.token);
      setUser(res.data.user);
      setBusinessType(selectedType);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('businessType', selectedType);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || 'Login failed' 
      };
    }
  };

  const register = async (name, username, password, role, selectedType = 'restaurant', restaurantName = 'My Restaurant') => {
    try {
      const res = await axios.post(`${API}/auth/register`, { name, username, password, role, businessType: selectedType, restaurantName });
      // Do not automatically log in. Just return success so the frontend can redirect to login.
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('businessType');
  };

  return (
    <AuthContext.Provider value={{ user, token, businessType, isAuthenticated: !!user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
